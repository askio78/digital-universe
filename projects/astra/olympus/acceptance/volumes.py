"""Reassemble verified Olympus Drive readbacks without storing a second XZ copy."""
import argparse
import hashlib
import json
import lzma
import os
from pathlib import Path
import sys
import tempfile
import zipfile

import candidate


def ordered(parts, incoming):
    """A receipt is a completed local filename, never a URL or a command."""
    names = [row['name'] for row in parts]
    if not names or any(Path(name).name != name or '\\' in name or
                        name != names[0][:-3] + f'{i:03d}' for i, name in enumerate(names, 1)):
        raise ValueError('分卷名称或三位序号有误')
    seen, pos = set(), 0
    for line in names if incoming is None else incoming:
        name = line.rstrip('\r\n')
        if name not in names or name in seen:
            raise ValueError('收到重复或未知分卷')
        seen.add(name)
        while pos < len(names) and names[pos] in seen:
            yield parts[pos]
            pos += 1
    if pos != len(parts):
        raise ValueError('回读分卷未收齐')


def assemble(pack, trusted_sha, sink, incoming=None):
    """Accept only an independently pinned pack.json and its fixed parts directory."""
    manifest = pack.read_bytes()
    if hashlib.sha256(manifest).hexdigest() != trusted_sha:
        raise ValueError('完整包信息与已核摘要不一致')
    info = json.loads(manifest)
    folder = pack.parent / 'parts'
    if folder.is_symlink() or sink.tell() or sink.seek(0, 2):
        raise ValueError('须用原分卷目录及空的独立临时文件')
    decoder = lzma.LZMADecompressor(format=lzma.FORMAT_XZ)
    xz, bundle = hashlib.sha256(), hashlib.sha256()
    for row in ordered(info['parts'], incoming):
        part = folder / row['name']
        if part.is_symlink() or not part.is_file() or part.stat().st_size != row['size']:
            raise ValueError('分卷类型或大小有误 ' + part.name)
        data = part.read_bytes()
        if len(data) != row['size'] or hashlib.sha256(data).hexdigest() != row['sha']:
            raise ValueError('分卷校验失败 ' + part.name)
        xz.update(data)
        if decoder.eof:
            raise ValueError('XZ 尾部多余分卷')
        while True:
            block = decoder.decompress(data, max_length=1024 * 1024)
            data = b''
            bundle.update(block)
            sink.write(block)
            if decoder.needs_input or decoder.eof:
                break
    if (not decoder.eof or decoder.unused_data or decoder.check == lzma.CHECK_NONE or
            xz.hexdigest() != info['xz'] or bundle.hexdigest() != info['zip']):
        raise ValueError('合卷、XZ 完整性或 ZIP 摘要不一致')
    sink.seek(0)
    with zipfile.ZipFile(sink) as z:
        paths = [f.filename for f in z.infolist() if not f.is_dir()]
        if (z.comment.decode() != info['release'] or z.testzip() is not None or
                len(paths) != len(set(paths)) or len(paths) != info['files']):
            raise ValueError('运行提交、ZIP 文件数或 CRC 不一致')
    sink.seek(0)
    return info


def main():
    parser = argparse.ArgumentParser(description='只做分卷合并与校验。仍须独立空目录恢复、重建、复测。')
    parser.add_argument('--pack', type=Path, required=True)
    parser.add_argument('--sha256', required=True, help='已独立核验的原始 pack.json SHA-256')
    parser.add_argument('--out', required=True, type=Path, help='仓库外尚不存在的 ZIP 路径')
    parser.add_argument('--incoming', action='store_true', help='标准输入逐行给已回读文件名，收齐后结束输入')
    args = parser.parse_args()
    if args.out.exists() or args.out.is_symlink():
        raise FileExistsError(args.out)
    dest = candidate.outside(args.out)
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        path = Path(tmp) / 'partial.zip'
        with path.open('x+b') as sink:
            info = assemble(args.pack, args.sha256, sink, sys.stdin if args.incoming else None)
        if candidate.sha(path) != info['zip']:
            raise ValueError('落盘回读不一致')
        os.link(path, dest)  # Atomic publication, never overwrite a previous backup.
    print(info['release'], len(info['parts']), info['zip'], dest)


if __name__ == '__main__':
    main()
