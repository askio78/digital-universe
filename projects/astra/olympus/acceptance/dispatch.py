"""Order already selected jobs. Nothing here selects, skips or certifies a test."""
from pathlib import Path
from contextlib import contextmanager
import json
import math
import os
import statistics


def weights(records):
    # A module absent from the last incremental release may still have real timings.
    result = {}
    for row in records:
        for check in row['evidence'].get('checks', []):
            seconds = check.get('s')
            if isinstance(seconds, (float, int)) and math.isfinite(seconds) and seconds > 0:
                result[check['case']] = seconds
    return result


def order(group, stage, focus, costs):
    """Reserve the first available slot per early stage, then balance by duration."""
    here = {j.name for j in group}
    first = next((name for name in focus if name in here), None)

    def priority(job):
        name = job.name
        if name.startswith('extra-'):
            return 3, 0
        if stage != 'regression' and first == name:
            return 0, 0
        if stage != 'regression' and name not in costs:
            return 1, 0
        return 2, -costs.get(name, 0)

    return sorted(group, key=priority)


def available(pending, active, web_limit):
    busy = sum(j.web for j in active) >= web_limit
    return next((j for j in pending if not j.web or not busy), None)


def simulate(group, limits, costs):
    pending = list(group)
    active = {}
    clock = 0
    while pending or active:
        while len(active) < limits[0] and pending:
            job = available(pending, active, limits[1])
            if not job:
                break
            pending.remove(job)
            active[job] = clock + costs[job.name]
        clock = min(active.values())
        active = {job: end for job, end in active.items() if end > clock}
    return round(clock, 2)


def forecast(batches, limits, costs, early, previous=None):
    """Include waiting behind gates. Unknowns are explicit estimates, never timings."""
    durations = dict(costs)
    estimates = {}
    groups = {k: v for k, v in batches.items() if k != 'regression' or not early}
    for stage, jobs in groups.items():
        for job in jobs:
            if job.name in costs:
                continue
            peers = [costs[j.name] for j in jobs if j.web == job.web and j.name in costs]
            if peers and not job.name.startswith('extra-'):
                durations[job.name] = statistics.median(peers)
        estimates[stage] = (simulate(jobs, limits, durations)
                            if all(j.name in durations for j in jobs) else None)
    total = round(sum(estimates.values()), 2) if None not in estimates.values() else None
    result = dict(stageSeconds=estimates, commandSeconds=total,
                  unmeasured=[j.name for jobs in groups.values() for j in jobs if j.name not in costs],
                  excludes=['preparation', 'construction', 'publication', 'backup', 'recovery'])
    if previous is not None:
        data = json.loads(previous.read_text(encoding='utf8'))
        runs = data['runs']
        if (early or len(runs) != 1 or runs[0]['status'] != 'commands-complete' or
                not 0 < runs[0]['wallSeconds'] <= data['total'] or not math.isfinite(data['total'])):
            raise ValueError('仅用一次完整成功的同类计时记录估算总工期')
        other = data['total'] - runs[0]['wallSeconds']
        # Preserve the previous non-command wall time without double-counting overlap.
        result['reference'] = dict(otherSeconds=round(other, 2), priorRunSeconds=runs[0]['wallSeconds'],
                                   priorTotalSeconds=data['total'])
    return result


@contextmanager
def exclusive(out):
    """A second foreground run must not silently double this session's quota."""
    with (out / '.run-lock').open('a+b') as lock:
        try:
            if os.name == 'nt':
                import msvcrt
                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as error:
            raise ValueError('无法独占本轮计时目录，请核对正在执行的验收') from error
        yield


def counters():
    """Host-wide cgroup deltas, not CPU time attributable to a particular child."""
    result = {}
    for name in ('cpu.stat', 'memory.events'):
        try:
            data = Path('/sys/fs/cgroup', name).read_text().splitlines()
            result.update({key: int(value) for key, value in map(str.split, data)
                           if key in {'usage_usec', 'nr_throttled', 'throttled_usec', 'oom_kill'}})
        except (ValueError, OSError):
            pass
    return result
