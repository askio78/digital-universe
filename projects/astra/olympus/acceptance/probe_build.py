"""One ephemeral build of the deterministic harness. No browser, page or storage sharing."""
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time


def browser_temp(folder):
    """Leave room for Chromium's per-job POSIX SingletonSocket (a byte limit)."""
    if os.name != 'posix' or len(os.fsencode(folder)) <= 40:
        return None
    # Keep the log directory in place. Only ephemeral browser data goes here.
    for base in dict.fromkeys((tempfile.gettempdir(), '/tmp')):
        if len(os.fsencode(base)) <= 24:
            try:
                return tempfile.TemporaryDirectory(prefix='oly-', dir=base)
            except OSError:
                continue
    raise ValueError('浏览器临时路径过长，请指定短且可写的 TMPDIR 或 --out')


def walk_flags():
    """Only for the deterministic walk. Production pages keep the stock compositor."""
    flags = ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
    if (sys.platform == 'linux' and not os.environ.get('OLYMPUS_KEEP_COMPOSITOR')
            and not os.environ.get('DISPLAY') and not os.environ.get('WAYLAND_DISPLAY')
            and not Path('/dev/dri').exists() and not Path('/dev/nvidiactl').exists()):
        # On a CPU-only host the compositor competes with the simulator. Keep WebGL 2.
        flags.append('--disable-gpu-compositing')
    return flags


def build():
    return subprocess.check_output(['node', 'probe.mjs'], cwd=Path(__file__).resolve().parent)


def prepare(folder, report):
    start = time.monotonic()
    data = build()
    file = folder / f'probe-{os.getpid()}.html'
    with file.open('xb') as out:
        out.write(data)
    digest = hashlib.sha256(data).hexdigest()
    report['probe'] = dict(sha256=digest, size=len(data), seconds=round(time.monotonic() - start, 3))
    return {'OLYMPUS_PROBE': str(file), 'OLYMPUS_PROBE_SHA': digest}


def read():
    name = os.environ.pop('OLYMPUS_PROBE', None)
    digest = os.environ.pop('OLYMPUS_PROBE_SHA', None)
    if name is None and digest is None:
        return build()
    file = Path(os.environ['TMPDIR']).parent / f'probe-{os.getppid()}.html'
    if not name or Path(name) != file or file.is_symlink():
        raise ValueError('不是本轮验收的临时页面')
    data = file.read_bytes()
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError('本轮验收页面已改变')
    return data
