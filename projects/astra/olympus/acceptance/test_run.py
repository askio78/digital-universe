"""Scheduler contracts. All subprocess fixtures are isolated and do not start the ship."""
import contextlib
import hashlib
import io
import json
import lzma
import os
from pathlib import Path
import shlex
import sys
import tempfile
from types import SimpleNamespace
import unittest
import zipfile
from unittest.mock import patch

import candidate
import dispatch
import plan
import probe_build
import run
import volumes
import workload as queue


class Selection(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.groups, cls.owners = plan.read_table()
        files = plan.paths()
        cls.graph = plan.dependency_graph(files)
        cls.tests = {p.name[:-8] for p in files.values() if p.name.endswith('.test.js')}

    def pick(self, changed=(), **kwargs):
        data = plan.choose({plan.REL + k for k in changed}, self.groups, self.owners,
                           self.graph, self.tests, **kwargs)
        return dict(data, preview=False, commands=plan.commands(data))

    def test_full_and_incremental_preserve_every_command(self):
        for choice in [self.pick(['analysisRoom.js']), self.pick(include=['G01']),
                       self.pick(release='v0.54.0'), self.pick(release='v0.52.2', count=4),
                       *(self.pick(risks=[risk]) for risk in plan.RISKS)]:
            jobs = queue.expand(choice)
            batches = queue.stages(choice, [])
            ids = [j.name for group in batches.values() for j in group]
            self.assertEqual(len(ids), len(set(ids)))
            self.assertTrue(jobs.keys() <= set(ids))
            self.assertCountEqual([j.name[5:] for j in jobs.values() if j.name.startswith('test-')],
                                  choice['node'])
            self.assertCountEqual([shlex.join(j.argv) for j in jobs.values()
                                   if not j.name.startswith('test-')],
                                  [s for s in choice['commands'] if not s.startswith('(')])
            if choice['scope'] == 'full':
                self.assertEqual(jobs['walk'].argv[-1], '--operations')
                self.assertTrue({'shaftFailure', 'bypassFailure', 'test_plan', 'test_run'} <= set(ids))
                self.assertTrue(all('test-' + name in ids for name in self.tests))

    def test_both_archived_surveys_and_live_fits(self):
        import portSurvey as port
        jobs = queue.expand(self.pick(risks=['structure']))
        self.assertTrue({'hades-043', 'hades-043-live', 'poseidon-044', 'pilotClearance'} <= jobs.keys())
        self.assertEqual(jobs['hades-043-live'].argv[-1], '--live')
        data = port.reference(port.POS)
        with self.assertRaises(AssertionError):
            port.check(data, port.POS)
        data['rows']['branchRoot']['port24'] = 15.4441
        port.check(data, port.POS)
        data['rows']['branchRoot']['B1'] += 0.0001
        with self.assertRaises(AssertionError):
            port.check(data, port.POS)
        for live in (True, False):
            data = port.reference(port.HAD, live)
            if not live:
                data['routes']['hull']['L03'] = 35.28
            for row in data['arch'].values():
                row['people'] = 11.9245
            port.check(data, port.HAD, live)
            data['arch']['30']['people'] = 11.9244
            with self.assertRaises(AssertionError):
                port.check(data, port.HAD, live)

    def test_priority_is_additive_and_unknowns_stop(self):
        choice = self.pick(['bypassPlant.js'])
        a = queue.stages(choice, [])
        b = queue.stages(choice, ['test-bypassPlant', 'test-bypassPlant'])
        self.assertEqual(a, b)
        self.assertTrue({'test-bypassPlant', 'bypassMesh', 'bypassFailure'} <= {j.name for j in a['local']})
        self.assertIn('bypassRelease', [j.name for j in a['feature']])
        self.assertIn('walk', [j.name for j in a['regression']])
        with self.assertRaises(ValueError):
            queue.stages(choice, ['not-a-job'])
        for broken in [dict(choice, preview=True), dict(choice, commands=[])]:
            with self.assertRaises(ValueError):
                queue.expand(broken)
        full = self.pick(risks=['shared'])
        full['node'].pop()
        full['commands'] = plan.commands(full)
        with self.assertRaises(ValueError):
            queue.expand(full)

    def test_no_preview_or_checkpoint_can_shorten_a_release(self):
        for flags in [['--paths', 'view.js'], ['--since', 'HEAD'], ['--early-only'], ['--mark', 'start']]:
            with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
                run.main(['--release', 'v0.54.0', *flags])


class Execution(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.results = []

    def job(self, name, code, web=False):
        return queue.Job(name, (sys.executable, '-B', '-c', code), web)

    def test_new_first_preserves_evidence_and_limits(self):
        group = [self.job(k, 'pass', True) for k in ('old', 'link', 'new')]
        costs = dispatch.weights([dict(evidence=dict(checks=[
            dict(case='old', s=12), dict(case='link', s=6)])),
            dict(evidence=dict(checks=[dict(case='old', s=10)]))])
        self.assertEqual(costs, {'old': 10, 'link': 6})
        ordered = dispatch.order(group, 'feature', ['test-local', 'new', 'link'], costs)
        self.assertEqual([j.name for j in ordered], ['new', 'old', 'link'])
        self.assertEqual(ordered, dispatch.order(group, 'feature', [], costs))
        self.assertEqual(dispatch.order(group, 'feature', ['link'], costs)[0], group[1])
        self.assertCountEqual(ordered, group)
        batches = dict(feature=ordered, regression=[self.job('extra-web', 'pass', True)])
        prediction = dispatch.forecast(batches, (4, 2), costs, True)
        self.assertEqual(prediction['commandSeconds'], 14)
        self.assertEqual(prediction['unmeasured'], ['new'])
        self.assertIsNone(dispatch.forecast(batches, (4, 2), costs, False)['commandSeconds'])
        self.assertEqual(dispatch.forecast(batches, (1, 1), costs, True)['commandSeconds'], 24)

    def test_companions_are_additive_and_last(self):
        script = self.root / 'audit page.py'
        script.write_text('print(1)')
        task = queue.Job('original', ('node', 'example.mjs'), True)
        def jobs(*_):
            return dict(local=[], feature=[], regression=[task])
        spec = 'page ' + shlex.quote(str(script))
        args = SimpleNamespace(also_web=[spec], also_cpu=[], jobs=2, focus=[], early_only=False, prior_timing=None)
        with patch('workload.stages', side_effect=jobs), patch('plan.history', return_value=[dict(evidence={})]):
            setup = queue.schedule({}, args)
            group = setup['batches']['regression']
            self.assertEqual(group[0], task)
            self.assertEqual(group[1].name, 'extra-page')
            self.assertTrue(group[1].web)
            self.assertEqual(setup['companions']['extra-page']['sha256'], candidate.sha(script))
            self.assertIsNone(dispatch.available(group[1:], [task], 1))
            args.also_cpu = [spec.replace('page ', 'another ', 1)]
            with self.assertRaises(ValueError):
                queue.schedule({}, args)
            args.also_cpu = []
            args.early_only = True
            with self.assertRaises(ValueError):
                queue.schedule({}, args)
            args.early_only = False
            args.also_web = ['../path x']
            with self.assertRaises(ValueError):
                queue.schedule({}, args)

    def test_one_runner_and_nonoverlapping_reference(self):
        with dispatch.exclusive(self.root):
            with self.assertRaises(ValueError), dispatch.exclusive(self.root):
                self.fail('concurrent foreground run')
        with dispatch.exclusive(self.root):
            prior = self.root/'timing.json'
            runs = [dict(status='commands-complete', wallSeconds=100)]
            prior.write_text(json.dumps(dict(total=180, construction=60, backupAndRecovery=50, runs=runs)))
            report = dispatch.forecast({}, (4, 2), {}, False, prior)
            self.assertEqual(report['reference']['otherSeconds'], 80)
            runs[0]['status'] = 'incomplete'
            prior.write_text(json.dumps(dict(total=180, runs=runs)))
            with self.assertRaises(ValueError):
                dispatch.forecast({}, (4, 2), {}, False, prior)

    def test_ephemeral_probe_checks_parent_and_bytes(self):
        meta = {}
        with patch('probe_build.build', return_value=b'shell'):
            env = probe_build.prepare(self.root, meta)
        with patch.dict(os.environ, dict(env, TMPDIR=str(self.root/'child'))), \
                patch('os.getppid', return_value=os.getpid()):
            self.assertEqual(probe_build.read(), b'shell')
            Path(env['OLYMPUS_PROBE']).write_bytes(b'other')
            os.environ.update(env)
            with self.assertRaises(ValueError):
                probe_build.read()
            os.environ.update(env, OLYMPUS_PROBE='elsewhere')
            with self.assertRaises(ValueError):
                probe_build.read()

    @unittest.skipUnless(os.name == 'posix', 'POSIX socket length')
    def test_long_log_path_keeps_browser_sockets_short(self):
        self.assertIsNone(probe_build.browser_temp(Path('/tmp/short')))
        folder = self.root / ('验收' * 24)
        folder.mkdir()
        job = self.job('web', 'import os; print(os.environ["TMPDIR"])', True)
        with probe_build.browser_temp(folder) as temp:
            root = Path(temp)
            self.assertEqual(root.stat().st_mode & 0o077, 0)
            queue.execute([job], (1, 1), {}, folder, self.results, web_root=root)
            path = (folder / 'web.log').read_text().strip()
            self.assertEqual(Path(path).parent, root)
            self.assertLess(len(os.fsencode(path + '/org.chromium.Chromium.abcdef/SingletonSocket')), 104)
            self.assertFalse(Path(path).exists())
        self.assertFalse(root.exists())
        run.verify(self.results, [job], folder)

    def test_only_headless_cpu_walk_uses_software_composition(self):
        with patch.dict(os.environ, {}, clear=True), patch.object(sys, 'platform', 'linux'), \
                patch.object(Path, 'exists', return_value=False) as device:
            flag = '--disable-gpu-compositing'
            self.assertIn(flag, probe_build.walk_flags())
            for variable in ('DISPLAY', 'WAYLAND_DISPLAY', 'OLYMPUS_KEEP_COMPOSITOR'):
                with patch.dict(os.environ, {variable: '1'}):
                    self.assertNotIn(flag, probe_build.walk_flags())
            device.return_value = True
            self.assertNotIn(flag, probe_build.walk_flags())

    def test_scene_accounting(self):
        row = dict(case='water', loadSeconds=.2, wallSeconds=4, webgl2=True, compositor='cpu')
        expected = dict(browser=['water'])
        file = self.root/'walk-times.json'
        file.write_text(json.dumps([row]))
        self.assertEqual(run.verify_scenes(self.root, expected), [row])
        for rows in ([], [row, row], [dict(row, case='pilot')], [dict(row, loadSeconds=12)],
                     [dict(row, webgl2=False)], [dict(row, wallSeconds=float('inf'))]):
            file.write_text(json.dumps(rows))
            with self.assertRaises(ValueError):
                run.verify_scenes(self.root, expected)

    def test_reject_draft_or_plan_drift(self):
        planfile, draftfile = self.root/'plan.json', self.root/'pending.json'
        selection = {'scope': 'full'}
        draft = {'plan': selection, 'status': 'pending'}
        planfile.write_text(json.dumps(selection))
        draftfile.write_text(json.dumps(draft))
        run.check_plan(self.root, selection, draft)
        draftfile.write_text(json.dumps(dict(draft, status='passed')))
        with self.assertRaises(ValueError):
            run.check_plan(self.root, selection, draft)
        planfile.write_text('{}')
        with self.assertRaises(ValueError):
            run.check_plan(self.root, selection, None)

    def test_readback_pipeline(self):
        def sha(buf):
            return hashlib.sha256(buf).hexdigest()
        root = self.root / 'parts'
        root.mkdir()
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, 'w') as z:
            z.writestr('archive/file', b'unit')
            z.comment = b'commit'
        raw = lzma.compress(buf.getvalue())
        rows = []
        for i, data in enumerate((raw[:13], raw[13:55], raw[55:]), 1):
            file = root / f'archive.xz.{i:03d}'
            file.write_bytes(data)
            rows.append(dict(name=file.name, size=len(data), sha=sha(data)))
        pack = self.root / 'pack.json'
        info = dict(release='commit', parts=rows, files=1, xz=sha(raw), zip=sha(buf.getvalue()))
        pack.write_text(json.dumps(info))
        names = [r['name'] for r in rows]
        dest = io.BytesIO()
        volumes.assemble(pack, candidate.sha(pack), dest, reversed(names))
        self.assertEqual(dest.read(), buf.getvalue())
        for bad in (names[:-1], names + names[:1], ['unknown']):
            with self.assertRaises(ValueError):
                volumes.assemble(pack, candidate.sha(pack), io.BytesIO(), bad)
        with self.assertRaises(ValueError):
            volumes.assemble(pack, 'stale', io.BytesIO())
        for key in ('release', 'xz', 'zip'):
            pack.write_text(json.dumps({**info, key: 'wrong'}))
            with self.assertRaises(ValueError):
                volumes.assemble(pack, candidate.sha(pack), io.BytesIO())
        pack.write_text(json.dumps(info))
        (root/names[0]).write_bytes(b'x' * 13)
        with self.assertRaises(ValueError):
            volumes.assemble(pack, candidate.sha(pack), io.BytesIO())

    def test_lanes_and_evidence(self):
        # The two lanes rendezvous by file. A second browser cannot start until the first finishes.
        def peer(name, other, web):
            return self.job(name, f"""
from pathlib import Path
import os,time
root=Path({str(self.root)!r})
(root/{name!r}).write_text(os.environ['TMPDIR'])
for _ in range(500):
    if (root/{other!r}).is_file(): break
    time.sleep(.01)
else: raise RuntimeError('independent lanes did not overlap')
print('ready')
""", web)
        jobs = [peer('web', 'node', True),
                self.job('next', "from pathlib import Path;assert Path(%r).is_file()" %
                         str(self.root/'node'), True), peer('node', 'web', False)]
        queue.execute(jobs, (2, 1), {}, self.root, self.results)
        self.assertNotEqual((self.root/'web').read_text(), (self.root/'node').read_text())
        run.verify(self.results, jobs, self.root)
        with self.assertRaises(ValueError):
            run.verify(self.results[:-1], jobs, self.root)
        (self.root/'web.log').write_text('edited')
        with self.assertRaises(ValueError):
            run.verify(self.results, jobs, self.root)

    def test_failure_stops_other_lanes(self):
        jobs = [self.job('bad', 'raise SystemExit(17)'), self.job('active', 'import time;time.sleep(15)'),
                self.job('never', "print('must stay queued')")]
        with self.assertRaises(RuntimeError):
            queue.execute(jobs, (2, 1), {}, self.root, self.results)
        self.assertTrue(any(r['cancelled'] for r in self.results))
        self.assertFalse((self.root/'never.log').exists())

    def test_input_change_failure_and_early_exit(self):
        selection = dict(reference='fixture', scope='incremental', release=None, review=[])
        for mode, rc in [('failure', 2), ('drift', 0), ('early', 0), ('ok', 0)]:
            out = self.root/mode
            batches = {'local': [self.job('test-first', f'raise SystemExit({rc})')],
                       'feature': [], 'regression': [self.job('test-late', 'print(1)')]}
            snapshots = [{'a': 'base'}]*2 + [{'a': 'new' if mode == 'drift' else 'base'}]*2
            with patch('run.select', return_value=(selection, None)), patch('workload.stages', return_value=batches), \
                    patch('candidate.snapshot', side_effect=snapshots), patch('candidate.check_copy'):
                args = ['--out', str(out)]
                if mode in ('failure', 'drift'):
                    with self.assertRaises((ValueError, RuntimeError)):
                        run.main(args)
                else:
                    run.main(args + (['--early-only'] if mode == 'early' else []))
            report = json.loads(next(out.glob('run-*/report.json')).read_text())
            self.assertEqual(report['status'], {'ok': 'commands-complete', 'early': 'early-only'}.get(mode, 'incomplete'))
            self.assertEqual(report['notRun'], [] if mode == 'ok' else ['test-late'])
            self.assertFalse(report['releaseApproved'])

    def test_time_markers_are_ordered_and_do_not_overwrite(self):
        with self.assertRaises(ValueError):
            run.mark(self.root, 'finish')
        for name in run.MARKS:
            run.mark(self.root, name)
        with self.assertRaises(ValueError):
            run.mark(self.root, 'start')
        self.assertTrue((self.root/'timing.json').is_file())

    def test_cache_and_isolation(self):
        with self.assertRaises(ValueError):
            candidate.outside(plan.ROOT / 'logs')
        f = self.root/'tool'
        f.write_text('old')
        original = candidate.tree(self.root)
        f.write_text('new')
        self.assertNotEqual(candidate.tree(self.root), original)
        if os.name == 'posix':
            (self.root/'escape').symlink_to(plan.HERE)
            with self.assertRaises(ValueError):
                candidate.tree(self.root)
        self.assertEqual(queue.quota(1), (1, 1))

    def test_cache_hit_cold_and_mismatch(self):
        astra = self.root/'src'
        cache = self.root/'cache'
        astra.mkdir()
        for name in ('package.json', 'package-lock.json'):
            (astra/name).write_text('{}')
        def install(args, cwd, **kwargs):
            self.assertIn('--ignore-scripts', args)
            self.assertIn('--offline', args)
            (cwd/'node_modules').mkdir()
            (cwd/'node_modules/tool').write_text('locked')
        with patch.object(plan, 'ASTRA', astra), patch.object(candidate, 'MODULES', astra/'node_modules'), \
                patch('candidate.tool_key', return_value={'version': 'one'}) as key, \
                patch('candidate.sp.run', side_effect=install) as calls:
            self.assertFalse(candidate.prepare(cache, True, False, None)['warm'])
            self.assertTrue(candidate.prepare(cache, True, False, None)['warm'])
            self.assertEqual(calls.call_count, 1)
            key.return_value = {'version': 'two'}
            self.assertFalse(candidate.prepare(cache, True, False, None)['warm'])
            (astra/'node_modules/tool').write_text('local change')
            with self.assertRaises(ValueError):
                candidate.prepare(cache, True, False, None)
            self.assertEqual((astra/'node_modules/tool').read_text(), 'local change')
            self.assertEqual(calls.call_count, 3)

    def test_read_only_home(self):
        with patch.dict(os.environ, {'npm_config_cache': '', 'NPM_CONFIG_CACHE': ''}), \
                patch.object(plan, 'ROOT', self.root/'checkout'), patch('os.access', return_value=False):
            self.assertEqual(candidate.default_cache(), self.root/'.olympus-npm')
            with patch.dict(os.environ, {'NPM_CONFIG_CACHE': str(self.root/'explicit')}):
                self.assertEqual(candidate.default_cache(), self.root/'explicit')

    def test_formal_copy_and_actual_page(self):
        page = self.root/'index.html'
        fixed = self.root/'versions/v0.52.1/index.html'
        fixed.parent.mkdir(parents=True)
        selection = dict(core=True, release='v0.52.1')
        with patch.object(plan, 'ROOT', self.root), patch.object(plan, 'ASTRA', self.root), \
                patch.object(candidate, 'PAGE', page), patch.object(candidate, 'MODEL', self.root/'model'):
            (self.root/'package.json').write_text('{"olympus":{"version":"0.52.1"}}')
            page.write_text('live')
            fixed.write_text('old')
            with self.assertRaises(ValueError):
                candidate.check_copy(selection, False)
            (self.root/'model').touch()
            with self.assertRaises(ValueError):
                candidate.check_copy(selection, False)
            fixed.write_text('live')
            candidate.check_copy(selection, False)
            (self.root/'.git').mkdir()
            with patch('candidate.sp.check_output', return_value=b'S missing\x00'), self.assertRaises(ValueError):
                candidate.check_copy(selection, False)


if __name__ == '__main__':
    unittest.main()
