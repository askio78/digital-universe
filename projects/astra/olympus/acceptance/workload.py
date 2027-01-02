"""Expand the planner exactly once, order independent jobs, and retain per-command evidence."""
from dataclasses import dataclass
import os
from pathlib import Path
import re
import shlex
import signal
import subprocess as sp
import tempfile
import time

import candidate
import dispatch
import plan


@dataclass(frozen=True)
class Job:
    name: str
    argv: tuple
    web: bool = False


def expand(selection):
    """No eval or shell. Refuse a new command format rather than dropping it."""
    if selection['preview'] or selection['commands'] != plan.commands(selection):
        raise ValueError('预演或选测命令不一致，禁止执行')
    if selection['scope'] == 'full':
        available = {p.name[:-8] for p in plan.SHIP.glob('*.test.js')}
        if set(selection['node']) != available or tuple(selection['browser']) != tuple(plan.CASES):
            raise ValueError('全检范围有缺项')
    commands = iter(selection['commands'])
    jobs = {}
    if selection['node']:
        names = selection['node']
        files = shlex.join(['./' + name + '.test.js' for name in names])
        if next(commands) != f'(set -e; cd {plan.REL}; for f in {files}; do node "$f"; done)':
            raise ValueError('选测循环格式已变更，请先核对')
        for name in names:
            jobs['test-' + name] = Job('test-' + name, ('node', plan.REL + name + '.test.js'))
        if len(jobs) != len(names):
            raise ValueError('重复的源码测试')
    for line in commands:
        argv = tuple(shlex.split(line))
        scripts = [Path(item) for item in argv if item.endswith(('.mjs', '.py'))]
        if len(scripts) != 1 or argv[0] not in ('python3', 'node'):
            raise ValueError('无法安全展开 ' + line)
        path = scripts[0]
        if path.is_absolute() or '..' in path.parts or not path.is_relative_to('projects/astra'):
            raise ValueError('验收命令越界')
        key = path.stem
        if key == 'portSurvey':
            if argv[3:] not in (('hades-043',), ('hades-043', '--live'), ('poseidon-044',)):
                raise ValueError('未知母港比对项')
            key = argv[3] + ('-live' if '--live' in argv else '')
        if key in jobs:
            raise ValueError('重复任务 ' + key)
        web = key in ('flagWalk', 'walk') or key.endswith('Release')
        jobs[key] = Job(key, argv, web)
    return jobs


def stages(selection, focus):
    jobs = expand(selection)
    # Additional checks never displace a planned job. Preserve the original plan separately.
    for key in ['test_plan', 'test_workspace', 'test_run']:
        jobs.setdefault(key, Job(key, ('python3', '-B', plan.REL + 'acceptance/' + key + '.py')))
    for family in ('shaft', 'bypass'):
        if family + 'Mesh' in jobs:
            key = family + 'Failure'
            jobs[key] = Job(key, ('node', plan.REL + 'acceptance/' + key + '.mjs'))
    hot = set(focus)
    if hot - jobs.keys():
        raise ValueError('专项未选中，请用 --include 补充或核对名称 ' + str(sorted(hot - jobs.keys())))
    groups, _ = plan.read_table()
    for code in selection['direct']:
        hot.update('test-' + k for k in groups[code]['tests'])
    changed = {Path(k).name.split('.')[0] for k in selection['changed']}
    hot.update('test-' + k for k in changed)
    # A module can have several release scripts. Use the edited family, not every neighbour.
    for key in jobs:
        for suffix in ('Release', 'Mesh', 'Failure'):
            if key.endswith(suffix) and any(s.startswith(key[:-len(suffix)]) for s in changed):
                hot.add(key)
    for code, family in [('G01', 'bypass'), ('MED', 'shaft')]:
        if code in selection['direct'] or any(k.startswith(family) for k in focus):
            hot.update(k for k in jobs if k.startswith(family))
    if selection['scope'] == 'no-runtime-change':
        hot.update(jobs)
    if not hot.intersection(jobs):
        hot.update('test-' + k for k in plan.CORE)
    batches = {'local': [], 'feature': [], 'regression': []}
    for job in jobs.values():
        stage = ('feature' if job.web else 'local') if job.name in hot else 'regression'
        batches[stage].append(job)
    return batches


def schedule(selection, args):
    batches = stages(selection, args.focus)
    records = plan.history()
    costs = dispatch.weights(records)
    jobs = [j for group in batches.values() for j in group]
    names = {j.name for j in jobs}
    scripts = {(plan.ROOT / arg).resolve() for j in jobs for arg in j.argv
               if arg.endswith(('.py', '.mjs', '.js'))}
    companions = {}
    for web, items in ((True, args.also_web), (False, args.also_cpu)):
        for spec in items:
            # Supplied explicitly on the command line, never read commands from a plan.
            fields = shlex.split(spec)
            if len(fields) < 2 or not re.fullmatch('[a-zA-Z0-9_-]{1,48}', fields[0]):
                raise ValueError('附加任务须给唯一短名和脚本路径')
            name = 'extra-' + fields[0]
            script = (plan.ROOT / fields[1]).resolve(strict=True)
            if name in names or script in scripts or args.early_only:
                raise ValueError('附加任务重复或指定了仅前置模式 ' + name)
            if not script.is_file() or script.suffix not in ('.py', '.js', '.mjs'):
                raise ValueError('附加任务须为 Python 或 Node 脚本')
            prefix = ('python3', '-B') if script.suffix == '.py' else ('node',)
            argv = (*prefix, str(script), *fields[2:])
            names.add(name)
            scripts.add(script)
            companions[name] = dict(script=str(script), sha256=candidate.sha(script), web=web)
            batches['regression'].append(Job(name, argv, web))
    ordered = {k: dispatch.order(group, k, args.focus, costs) for k, group in batches.items()}
    limits = quota(args.jobs)
    forecast = dispatch.forecast(ordered, limits, costs, args.early_only, args.prior_timing)
    prep = records[-1]['evidence'].get('execution', {}).get('seconds', {}).get('prepare')
    forecast['previousPrepareSeconds'] = prep
    if 'reference' in forecast and prep is not None and forecast['commandSeconds'] is not None:
        forecast['ifSimilarTotalSeconds'] = round(
            forecast['reference']['otherSeconds'] + prep + forecast['commandSeconds'], 2)
    return dict(batches=ordered, limits=limits, companions=companions, forecast=forecast)


def quota(requested=None):
    """Allow less concurrency on a small machine. Do not split walk --operations."""
    cpus = len(os.sched_getaffinity(0)) if hasattr(os, 'sched_getaffinity') else os.cpu_count() or 1
    try:
        value, period = Path('/sys/fs/cgroup/cpu.max').read_text().split()
        if value != 'max':
            cpus = min(cpus, max(1, int(value) // int(period)))
    except (OSError, ValueError):
        pass
    try:
        gib = int(Path('/sys/fs/cgroup/memory.max').read_text()) / 2**30
    except (OSError, ValueError):
        gib = 8
    try:
        used = int(Path('/sys/fs/cgroup/memory.current').read_text())
        stats = dict(row.split() for row in Path('/sys/fs/cgroup/memory.stat').read_text().splitlines())
        gib -= max(0, used - int(stats['inactive_file'])) / 2**30
    except (OSError, ValueError, KeyError):
        pass
    workers = min(requested or 4, cpus, max(1, int(gib / 3)))
    return workers, 2 if workers >= 3 else 1


def cancel(process):
    if process.poll() is not None:
        return
    try:
        if os.name == 'posix':
            os.killpg(process.pid, signal.SIGTERM)
        else:
            process.terminate()
        process.wait(5)
    except sp.TimeoutExpired:
        if os.name == 'posix':
            os.killpg(process.pid, signal.SIGKILL)
        else:
            process.kill()
        process.wait()
    except ProcessLookupError:
        process.wait()


def background(pid):
    # Software WebGL and its compositor also need CPU. Never raise priority.
    try:
        current = os.getpriority(os.PRIO_PROCESS, pid)
        if current < 5:
            os.setpriority(os.PRIO_PROCESS, pid, 5)
        return os.getpriority(os.PRIO_PROCESS, pid)
    except (AttributeError, OSError):
        return None


def execute(jobs, limits, browser_env, folder, results, *, web_root=None):
    """Use the previewed queue, enforce both caps and stop on the first failure."""
    pending = list(jobs)
    running, priorities = {}, {}
    workers, web_limit = limits
    stage_start = time.monotonic()

    def finish(job, cancelled=False):
        proc, tmp, start = running[job]
        if cancelled:
            cancel(proc)
        log = folder / (job.name + '.log')
        finished = time.monotonic()
        result = dict(case=job.name, command=shlex.join(job.argv), rc=proc.returncode,
                      startOffset=round(start - stage_start, 3), web=job.web,
                      cancelled=cancelled, sha256=candidate.sha(log), s=round(finished - start, 3))
        results.append(result)
        if job in priorities:
            result['nice'] = priorities[job]
        running.pop(job)
        tmp.cleanup()
        if not job.name.startswith('test-') or result['rc']:
            print(job.name, result['rc'], result['s'], flush=True)

    try:
        while pending or running:
            for job, (proc, _, _) in list(running.items()):
                if proc.poll() is not None:
                    finish(job)
                    if proc.returncode:
                        raise RuntimeError(f'{job.name} 失败，已停止，查看 {job.name}.log')
            while len(running) < workers and pending:
                job = dispatch.available(pending, running, web_limit)
                if job is None:
                    break
                pending.remove(job)
                tmp = tempfile.TemporaryDirectory(dir=web_root if job.web and web_root else folder)
                env = dict(os.environ, TMPDIR=tmp.name, TEMP=tmp.name, TMP=tmp.name,
                           PYTHONUNBUFFERED='1', PYTHONDONTWRITEBYTECODE='1')
                env.pop('PYTHONOPTIMIZE', None)
                for key in ('OLYMPUS_PROBE', 'OLYMPUS_PROBE_SHA', 'OLYMPUS_SCENES'):
                    env.pop(key, None)
                if job.web and not job.name.startswith('extra-'):
                    env.update(browser_env)
                if job.name == 'walk':
                    env['OLYMPUS_SCENES'] = str(folder / 'walk-times.json')
                start = time.monotonic()
                try:
                    with (folder / (job.name + '.log')).open('xb') as log:
                        process = sp.Popen(job.argv, cwd=plan.ROOT, env=env, stdout=log,
                                           stderr=sp.STDOUT, start_new_session=os.name == 'posix')
                except BaseException:
                    tmp.cleanup()
                    raise
                running[job] = process, tmp, start
                if workers >= 3 and not job.web and any(j.web for j in running):
                    priorities[job] = background(process.pid)
            if running:
                time.sleep(0.04)
    finally:
        for job in list(running):
            finish(job, cancelled=True)
