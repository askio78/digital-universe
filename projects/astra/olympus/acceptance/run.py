"""Run the original selection in order. No publishing, automatic sign-off or test cache."""
import argparse
import collections
from datetime import datetime, timezone
import json
import math
from pathlib import Path
import shlex
import signal
import subprocess as sp
import sys
import tempfile
import time

import candidate
import dispatch
import plan
import probe_build
import workload

MARKS = ('start', 'candidate', 'backup-start', 'backup-end', 'finish')


def write(file, data):
    with file.open('x', encoding='utf8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')


def mark(out, name):
    """An elapsed-time journal only. A marker does not certify a backup."""
    expected = list(MARKS[:MARKS.index(name)])
    found = [k for k in MARKS if (out / k).exists()]
    if expected != found:
        raise ValueError('按顺序记录一次 ' + ', '.join(MARKS))
    times = [datetime.fromisoformat((out / k).read_text()) for k in found]
    now = stamp()
    times.append(datetime.fromisoformat(now))
    if times != sorted(times):
        raise ValueError('时钟不单调，请核实时区和计时点')
    with (out / name).open('x') as f:
        f.write(now)
    print(name, now)
    if name == 'finish':
        rows = [json.loads(f.read_text(encoding='utf8')) for f in sorted(out.glob('run-*/report.json'))]
        total = dict(total=(times[4] - times[0]).total_seconds(),
                     construction=(times[1] - times[0]).total_seconds(),
                     backupAndRecovery=(times[3] - times[2]).total_seconds(),
                     runs=[{k: r[k] for k in ('started', 'ended', 'wallSeconds', 'status')} for r in rows])
        write(out / 'timing.json', total)
        print('施工至候选 %.1f s，验收各轮见 timing.json，备份及恢复 %.1f s，总计 %.1f s。区间可能重叠。' %
              (total['construction'], total['backupAndRecovery'], total['total']))


def select(args):
    flags = []
    for opt, val in [('release', args.release), ('since', args.since)]:
        if val:
            flags += ['--' + opt, val]
    for opt in ('risk', 'include'):
        for val in getattr(args, opt):
            flags += ['--' + opt, val]
    flags.append('--draft' if args.release else '--json')
    output = sp.check_output([sys.executable, '-B', str(plan.HERE / 'plan.py'), *flags], cwd=plan.ROOT)
    record = json.loads(output)
    return (record['plan'], record) if args.release else (record, None)


def verify(results, jobs, folder):
    """Check the exact multiset, exit codes and actual logs before reporting coverage."""
    expected = collections.Counter(j.name for j in jobs)
    if expected != collections.Counter(r['case'] for r in results):
        raise ValueError('执行清单与任务不一致')
    commands = {j.name: shlex.join(j.argv) for j in jobs}
    for r in results:
        if (r['rc'] != 0 or r['cancelled'] or commands[r['case']] != r['command'] or
                candidate.sha(folder / (r['case'] + '.log')) != r['sha256']):
            raise ValueError('未完成或日志不一致 ' + r['case'])


def verify_scenes(folder, selection):
    times = json.loads((folder / 'walk-times.json').read_text())
    if [r['case'] for r in times] != selection['browser'] or not all(
            r.get('webgl2') is True and r.get('compositor') in ('cpu', 'default') and
            0 <= r['loadSeconds'] <= r['wallSeconds'] and math.isfinite(r['wallSeconds']) for r in times):
        raise ValueError('实走场景、顺序或计时不一致')
    return times


def check_plan(folder, selection, draft):
    if (selection != json.loads((folder / 'plan.json').read_text()) or
            (draft is not None and draft != json.loads((folder / 'pending.json').read_text()))):
        raise ValueError('选测计划或正式验收草案已改变')


def inspect_run(args):
    """Recheck evidence in place. No scheduling, state change or new result."""
    folder = candidate.outside(args.check_run)
    selection, draft = select(args)
    candidate.check_copy(selection, False)
    check_plan(folder, selection, draft)
    report = json.loads((folder / 'report.json').read_text())
    schedule = workload.schedule(selection, args)
    batches = schedule['batches']
    jobs = [job for group in batches.values() for job in group]
    status = 'tools-only' if selection['scope'] == 'no-runtime-change' else 'commands-complete'
    if (report['status'] != status or report['earlyOnly'] or report['notRun'] or
            report['review'] or report['releaseApproved'] or 'error' in report or
            any(report[k] != selection[k] for k in ('reference', 'release', 'scope', 'review')) or
            report['inputs'] != candidate.signature(candidate.snapshot()) or
            report['companions'] != schedule['companions'] or
            report['groups'] != {k: [j.name for j in v] for k, v in batches.items()}):
        raise ValueError('记录未完成、待判定或输入已变化')
    if any(j.web or j.argv[0] == 'node' for j in jobs):
        if (report['tools']['tree'] != candidate.tree(candidate.MODULES) or
                report['tools']['key'] != candidate.tool_key() or
                (any(j.web for j in jobs) and report['tools']['page'] != candidate.sha(candidate.PAGE))):
            raise ValueError('工具或依赖与记录不一致')
    verify(report['results'], jobs, folder)
    if selection['browser'] and report['scenes'] != verify_scenes(folder, selection):
        raise ValueError('实走计时记录不一致')
    print('本轮证据一致', len(jobs), '项。未执行测试，不代替新一轮验收或签发。')


def run(args, out):
    if (out / 'finish').exists():
        raise ValueError('计时目录已结束，另建目录')
    if not (out / 'start').exists():
        mark(out, 'start')
    folder = Path(tempfile.mkdtemp(prefix='run-', dir=out))
    print('本轮记录', folder, flush=True)
    started = time.monotonic()
    results = []
    tasks = []
    browser_env = {}
    browser_temp = None
    web_root = folder
    report = dict(status='incomplete', started=stamp(), results=results, seconds={}, counters={},
                  releaseApproved=False, earlyOnly=args.early_only)
    try:
        baseline = candidate.snapshot()
        selection, draft = select(args)
        schedule = workload.schedule(selection, args)
        batches = schedule['batches']
        write(folder / 'plan.json', selection)
        if draft:
            write(folder / 'pending.json', draft)
        report.update(reference=selection['reference'], scope=selection['scope'],
                      release=selection['release'], review=selection['review'],
                      inputs=candidate.signature(baseline), limits=schedule['limits'], forecast=schedule['forecast'],
                      companions=schedule['companions'],
                      groups={k: [j.name for j in group] for k, group in batches.items()})
        tasks = [j for group in batches.values() for j in group]
        candidate.check_copy(selection, args.early_only)
        chosen = [j for k, group in batches.items() for j in group
                  if k != 'regression' or not args.early_only]
        if len(chosen) != len(set(j.name for j in chosen)) or not chosen:
            raise ValueError('任务重复或未选中，请核对优先专项')
        share_probe = sum(j.web and not j.name.startswith('extra-') and j.name != 'pilotRelease'
                          for j in chosen) >= 3
        if any(j.web for j in chosen):
            browser_temp = probe_build.browser_temp(folder)
            if browser_temp is not None:
                web_root = Path(browser_temp.name)
            report['shortBrowserTemp'] = browser_temp is not None
        if any(j.web or j.argv[0] == 'node' for j in chosen):
            with (folder / 'prepare.log').open('xb') as log:
                report['tools'] = candidate.prepare(args.cache, args.offline, any(j.web for j in chosen), log)
        report['seconds']['prepare'] = round(time.monotonic() - started, 3)
        print('范围', selection['scope'], '并发上限 / 浏览器上限', report['limits'], flush=True)

        def unchanged():
            for name, entry in report['companions'].items():
                if candidate.sha(Path(entry['script'])) != entry['sha256']:
                    raise ValueError('附加脚本已改变 ' + name)
            diff = plan.changes(baseline, candidate.snapshot())
            if diff:
                raise ValueError('候选已改变，重新选测 ' + str(sorted(diff)[:5]))
            candidate.check_copy(selection, args.early_only)

        for stage, group in batches.items():
            if not group or stage == 'regression' and args.early_only:
                continue
            unchanged()
            if share_probe and not browser_env and any(j.web for j in group):
                browser_env = probe_build.prepare(web_root, report)
            print(stage, len(group), stamp(), flush=True)
            before = dispatch.counters()
            t = time.monotonic()
            try:
                workload.execute(group, report['limits'], browser_env, folder, results, web_root=web_root)
            finally:
                report['seconds'][stage] = round(time.monotonic() - t, 3)
                report['counters'][stage] = {k: v - before[k] for k, v in dispatch.counters().items() if k in before}
        if any(j.name == 'walk' for j in chosen):
            report['scenes'] = verify_scenes(folder, selection)
        if browser_env:
            shell = Path(browser_env['OLYMPUS_PROBE'])
            if candidate.sha(shell) != report['probe']['sha256'] or shell.read_bytes() != probe_build.build():
                raise ValueError('验收临时页面与当前重建不一致')
        unchanged()
        if 'tools' in report:
            if (candidate.tree(candidate.MODULES) != report['tools']['tree'] or
                    candidate.tool_key() != report['tools']['key']):
                raise ValueError('依赖或工具已变化，重新选测')
        if (selection, draft) != select(args):
            raise ValueError('实际选测范围已改变')
        check_plan(folder, selection, draft)
        verify(results, chosen, folder)
        report['status'] = ('early-only' if args.early_only else 'tools-only'
                            if selection['scope'] == 'no-runtime-change' else 'commands-complete')
        print(report['status'], len(results), '项。仅记本轮实测，复用判定、现场核验、备份与签发另核。')
        if selection['review']:
            print('待逐项判定', ' '.join(selection['review']))
            if args.release:
                report['status'] = 'needs-review'
                raise SystemExit('命令已执行，正式版间接关联未判定，禁止直接签发')
    except BaseException as exc:
        report['error'] = str(exc) or type(exc).__name__
        raise
    finally:
        if browser_env:
            Path(browser_env['OLYMPUS_PROBE']).unlink(missing_ok=True)
        if browser_temp is not None:
            browser_temp.cleanup()
        done = {r['case'] for r in results}
        report.update(notRun=[j.name for j in tasks if j.name not in done], ended=stamp(),
                      wallSeconds=round(time.monotonic() - started, 3))
        write(folder / 'report.json', report)
        print('用时（秒）', report['seconds'], '合计', report['wallSeconds'], flush=True)


def main(argv=None):
    parser = argparse.ArgumentParser(description='不传 --out 时仅预览，不执行测试或写入文件。', allow_abbrev=False)
    parser.add_argument('--out', type=Path, help='仓库外本次施工计时目录。每轮产生独立 run-* 子目录')
    parser.add_argument('--mark', choices=MARKS, help='仅登记时间点')
    parser.add_argument('--cache', type=Path, help='npm 下载缓存，默认 npm_config_cache 或 ~/.npm')
    parser.add_argument('--offline', action='store_true', help='禁止 npm 联网')
    parser.add_argument('--jobs', type=int, choices=range(1, 5), help='进一步限制并发')
    parser.add_argument('--focus', action='append', default=[], help='把已选任务前置，可重复。无权删减')
    parser.add_argument('--also-web', action='append', default=[], help='附加浏览器任务「短名 脚本路径 参数」，与回归共用额度')
    parser.add_argument('--also-cpu', action='append', default=[], help='附加非浏览器任务「短名 脚本路径 参数」，与回归共用额度')
    parser.add_argument('--check-run', type=Path, help='核对指定 run-* 目录的已验日志。原参数重放选测，无新验收')
    parser.add_argument('--prior-timing', type=Path, help='同类工程的一轮完整 timing.json，仅用于估算工期')
    parser.add_argument('--early-only', action='store_true', help='施工期只验前置组，不得用于签发')
    parser.add_argument('--include', action='append', default=[], help='原选测器追加模块')
    parser.add_argument('--risk', action='append', choices=plan.RISKS, default=[])
    source = parser.add_mutually_exclusive_group()
    source.add_argument('--since', help='仅施工阶段已复验的检查点')
    source.add_argument('--release', help='从最近通过的正式版汇总，要求完整副本')
    args = parser.parse_args(argv)
    if not __debug__:
        parser.error('禁止关闭验收断言')
    if args.release and args.early_only:
        parser.error('正式版不得截断验收')
    if args.mark and (not args.out or any(v for k, v in vars(args).items() if k not in ('mark', 'out'))):
        parser.error('--mark 仅搭配 --out')
    if args.check_run:
        if args.out or args.early_only:
            parser.error('--check-run 仅核对记录，不能指定 --out 或 --early-only')
        return inspect_run(args)
    if not args.out:
        selection, _ = select(args)
        schedule = workload.schedule(selection, args)
        groups = schedule['batches']
        print(json.dumps(dict(plan=selection, groups={k: [j.name for j in v] for k, v in groups.items()},
                              forecast=schedule['forecast'], companions=schedule['companions'], preview=True,
                              earlyOnly=args.early_only, limits=schedule['limits']),
                         ensure_ascii=False, indent=2))
        return
    out = candidate.outside(args.out)
    out.mkdir(parents=True, exist_ok=True)
    if args.mark in ('backup-start', 'backup-end'):
        return mark(out, args.mark)
    with dispatch.exclusive(out):
        if args.mark:
            return mark(out, args.mark)
        args.cache = args.cache or candidate.default_cache()
        run(args, out)


if __name__ == '__main__':
    def interrupted(*_):
        raise KeyboardInterrupt
    signal.signal(signal.SIGTERM, interrupted)
    try:
        main()
    except KeyboardInterrupt:
        raise SystemExit('验收中断。未完成本轮，请保留日志并核对未验项。')
    except (ValueError, OSError, RuntimeError, KeyError, sp.CalledProcessError) as error:
        raise SystemExit(f'未完成验收。{error}') from error
