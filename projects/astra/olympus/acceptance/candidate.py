"""Bind a run to the real inputs. Only dependency downloads and verified tools are reusable."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess as sp
import tempfile

import plan

PAGE = plan.ROOT / 'assets/olympus/index.html'
MODEL = PAGE.with_name('Olympus-01.glb')
MODULES = plan.ASTRA / 'node_modules'


def sha(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def signature(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def outside(path):
    path = path.expanduser().resolve()
    if path.is_relative_to(plan.ROOT) or any(
            (p / '.git').is_file() or (p / '.git/HEAD').is_file() for p in [path, *path.parents]):
        raise ValueError('计时、日志与缓存须在工作树外')
    return path


def default_cache():
    configured = os.getenv('npm_config_cache') or os.getenv('NPM_CONFIG_CACHE')
    if configured:
        return Path(configured)
    standard = Path.home() / '.npm'
    if os.access(standard if standard.exists() else standard.parent, os.W_OK):
        return standard
    # Cloud worktrees can share verified tarballs without writing to a read-only home.
    sibling = plan.ROOT.parent / '.olympus-npm'
    if sibling.is_symlink() or (sibling.exists() and hasattr(os, 'getuid') and
                                sibling.stat().st_uid != os.getuid()):
        raise ValueError('自动缓存目录的归属异常，请用 --cache 指定自己的可写目录')
    return sibling


def check_copy(selection, early):
    if early:
        if selection['release']:
            raise ValueError('正式版不能只跑前置专项')
        return
    if selection['core']:
        # An unpacked engineering archive has no Git metadata.
        if (plan.ROOT / '.git').exists():
            rows = sp.check_output(['git', 'ls-files', '-t', '-z'], cwd=plan.ROOT)
            if any(row.startswith(b'S ') for row in rows.split(b'\0')):
                raise ValueError('正式版及全检须用完整副本，轻量工作区可先 --early-only')
        if not MODEL.is_file():
            raise ValueError('缺少现役整舰模型，请核对完整副本')
    if selection['release']:
        tag = 'v' + json.loads((plan.ASTRA / 'package.json').read_text())['olympus']['version']
        fixed = PAGE.parent / 'versions' / tag / PAGE.name
        if tag != selection['release'] or sha(PAGE) != sha(fixed):
            raise ValueError('正式版版本号、主入口和固定页须对应同一候选')


def snapshot():
    """Include the harness and fixtures that intentionally do not affect release counting."""
    files = plan.paths()
    for folder in [plan.HERE, plan.DOCS, plan.ASTRA / 'reviews/hades-043',
                   plan.ASTRA / 'reviews/poseidon-044']:
        for file in folder.rglob('*'):
            if file.is_file() and file.suffix in {'.md', '.json', '.mjs', '.py', '.js'}:
                files[file.relative_to(plan.ROOT).as_posix()] = file
    for file in [plan.ASTRA / 'workspace.py', PAGE, MODEL]:
        if file.is_file():
            files[file.relative_to(plan.ROOT).as_posix()] = file
    return {name: sha(file) for name, file in files.items()}


def tree(folder):
    """A matching version label alone does not establish an intact installation."""
    if folder.is_symlink() or not folder.is_dir():
        raise ValueError('请在独立工程副本内按锁文件安装依赖')
    files = {}
    for file in folder.rglob('*'):
        key = file.relative_to(folder).as_posix()
        if file.is_symlink():
            if not file.resolve(strict=True).is_relative_to(folder):
                raise ValueError('依赖链接越过安装目录')
            files[key] = ['link', os.readlink(file)]
        elif file.is_file():
            files[key] = [sha(file), file.stat().st_mode & 0o111]
    return signature(files)


def tool_key():
    config = {name: sha(plan.ASTRA / name) for name in ['package.json', 'package-lock.json']}
    config['node'] = sp.check_output(
        ['node', '-p', '[process.version,process.platform,process.arch,process.versions.modules].join("/")'],
        cwd=plan.ASTRA, text=True).strip()
    config['npm'] = sp.check_output(['npm', '--version'], cwd=plan.ASTRA, text=True).strip()
    return config


def prepare(cache, offline, check_page, log):
    """Cold runs compare against npm ci in an empty directory. Never clean a user's installation."""
    cache = outside(cache)
    key = tool_key()
    stamp = cache / 'olympus-verified-v1' / (signature(key) + '.json')
    current = tree(MODULES) if MODULES.exists() else None
    try:
        warm = bool(current and json.loads(stamp.read_text()) == {'key': key, 'tree': current})
    except (FileNotFoundError, ValueError):
        warm = False
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        astra = root / 'projects/astra'
        astra.mkdir(parents=True)
        for name in ('package.json', 'package-lock.json'):
            shutil.copyfile(plan.ASTRA / name, astra / name)
        if not warm:
            flag = '--offline' if offline else '--prefer-offline'
            sp.run(['npm', 'ci', '--ignore-scripts', '--no-audit', '--no-fund', '--include=dev',
                    '--include=optional', '--cache', str(cache), flag], cwd=astra,
                   stdout=log, stderr=sp.STDOUT, check=True)
            fresh = astra / 'node_modules'
            expected = tree(fresh)
            if current is None:
                shutil.copytree(fresh, MODULES, symlinks=True)
                current = tree(MODULES)
            if current != expected:
                raise ValueError('现有依赖与锁定安装不符，保留原目录，请在干净副本重装后复验')
            stamp.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile('w', dir=stamp.parent, delete=False) as handle:
                json.dump({'key': key, 'tree': current}, handle)
            os.replace(handle.name, stamp)
        if check_page:
            if warm:
                shutil.copytree(MODULES, astra / 'node_modules', symlinks=True)
            for path in plan.paths().values():
                dst = root / path.relative_to(plan.ROOT)
                dst.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, dst)
            target = root / PAGE.relative_to(plan.ROOT)
            target.parent.mkdir(parents=True)
            sp.run(['node', 'build-olympus.mjs'], cwd=astra, stdout=log, stderr=sp.STDOUT, check=True)
            if sha(target) != sha(PAGE):
                raise ValueError('实页与当前源码重建不一致，先核对并重建候选，再实测')
    return dict(key=key, tree=current, warm=warm, page=sha(PAGE) if check_page else None)
