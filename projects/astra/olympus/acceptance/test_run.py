"""Scheduler contracts. All subprocess fixtures are isolated and do not start the ship."""
import contextlib
import io
import json
import os
from pathlib import Path
import shlex
import sys
import tempfile
import unittest
from unittest.mock import patch

import candidate
import plan
import run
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
