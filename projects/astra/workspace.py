"""Preview or create a separate sparse Git worktree. Never prune, reset or touch the caller's files."""
import argparse
from pathlib import Path, PurePosixPath
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
# Directory entries include future additions. Historic reviews used by audit.py stay available.
DAILY = (
    'projects/astra/olympus/', 'projects/astra/workbench/', 'projects/astra/workspace.py',
    'projects/astra/build-olympus.mjs', 'projects/astra/package.json', 'projects/astra/package-lock.json',
    'projects/astra/reviews/hades-043/', 'projects/astra/reviews/poseidon-044/',
    'projects/astra/reviews/transit-219/', 'projects/astra/reviews/holo-214/extract.mjs',
    'projects/astra/reviews/space-206/survey.mjs', 'projects/astra/reviews/crew-048/design.js',
    'projects/astra/reviews/gaia-048/design.js', 'projects/astra/reviews/panorama-210/protection.js',
    'assets/olympus/index.html', 'docs/library/',
    'docs/olympus/acceptance/', 'docs/olympus/plan-218/README.md',
    'docs/olympus/transit-219/README.md', 'docs/olympus/transit-219/network.json',
    'docs/olympus/transit-219/checks.json',
)


def git(*args, cwd=ROOT, stdin=None):
    return subprocess.run(['git', *args], cwd=cwd, input=stdin, capture_output=True,
                          text=True, check=True).stdout


def patterns(files, additions):
    selected = set(DAILY)
    selected.update(p for p in files if p.endswith('.md') and
                    PurePosixPath(p).parent.as_posix() in ('.', 'docs/olympus'))
    selected.update(['LICENSE', 'SHA256SUMS'])
    for item in additions:
        name = item.rstrip('/')
        if (not re.fullmatch(r'[\w./-]+', name) or name.startswith('/') or
                set(name.split('/')) & {'.', '..', '.git', ''}):
            raise ValueError(f'须填仓库内的确切路径，不能使用通配符或上级路径：{item}')
        selected.add(name if name in files else name + '/')
    for name in selected:
        if not re.fullmatch(r'[\w./-]+', name):
            raise ValueError(f'路径含有模式字符：{name}')
        if name not in files and not (name.endswith('/') and any(p.startswith(name) for p in files)):
            raise ValueError(f'该提交缺少文件或目录：{name}')
    return sorted(selected)


def preview(commit, additions):
    files = {}
    for row in git('ls-tree', '-rlz', commit).split('\0'):
        if row:
            meta, path = row.split('\t', 1)
            files[path] = int(meta.split()[-1])
    rules = patterns(files, additions)
    dirs = tuple(name for name in rules if name.endswith('/'))
    chosen = {p for p in files if p in rules or p.startswith(dirs)}
    total = sum(files[p] for p in chosen)
    print(f'{commit[:12]} · {len(chosen)} 个受控文件 · {total / 2**20:.2f} MiB')
    print('按提交的文件净字节估算，另计共享 Git 对象、依赖和新生成文件。')
    return rules, chosen


def new_tree(path, ref, rules, chosen):
    # Worktrees share objects and refs, but have their own index and sparse patterns.
    path = path.expanduser()
    if path.is_symlink() or path.exists():
        raise ValueError('目标路径必须尚不存在')
    path = path.resolve()
    for record in git('worktree', 'list', '--porcelain', '-z').split('\0'):
        if record.startswith('worktree ') and path.is_relative_to(Path(record[9:]).resolve()):
            raise ValueError('目标必须在所有现有工作树之外')
    if path.is_relative_to(Path(git('rev-parse', '--path-format=absolute', '--git-common-dir').strip()).resolve()):
        raise ValueError('目标必须在 Git 元数据目录之外')
    if not path.parent.is_dir():
        raise ValueError('请指定已有的父目录')
    # Claim a new, empty destination atomically. A failure leaves it for inspection.
    path.mkdir(mode=0o700)
    git('worktree', 'add', '--detach', '--no-checkout', str(path), ref)
    git('sparse-checkout', 'set', '--no-cone', '--stdin', cwd=path,
        stdin=''.join('/' + name + '\n' for name in rules))
    git('checkout', '--detach', ref, cwd=path)
    present = {p.relative_to(path).as_posix() for p in path.rglob('*') if p.is_file()} - {'.git'}
    if present != chosen or git('status', '--porcelain', cwd=path):
        raise RuntimeError(f'工作树内容与预估不符，请保留现场核对 {sorted(present ^ chosen)[:8]}')
    print(f'已在 {path} 建立独立工作树。先用 git switch -c 创建自己的分支。')
    print('在新工作树执行 git sparse-checkout disable 可展开全部受控文件。')


def main():
    parser = argparse.ArgumentParser(description='奥林匹斯号日常开发工作区，默认仅预览 HEAD')
    parser.add_argument('--create', type=Path, help='创建目录，须在原工作区之外')
    parser.add_argument('--include', action='append', default=[], help='额外文件或目录，可重复')
    args = parser.parse_args()
    try:
        commit = git('rev-parse', '--verify', 'HEAD').strip()
        if git('status', '--porcelain'):
            print('注意：只读取已提交的 HEAD。当前未提交内容留在原工作区。')
        rules, chosen = preview(commit, args.include)
        if args.create:
            new_tree(args.create, commit, rules, chosen)
    except subprocess.CalledProcessError as e:
        parser.error(e.stderr.strip() or str(e))
    except (OSError, RuntimeError, ValueError) as e:
        parser.error(str(e))


if __name__ == '__main__':
    main()
