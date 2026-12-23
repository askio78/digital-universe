# 版本保留与恢复

[资产目录](README.md) · [开发记录](LOG.md)

## 分工

| 位置 | 保存内容 | 更新方式 |
|---|---|---|
| 开发工作区 | 正在开发的源码、依赖、最近两个已核验的可恢复工程包 | 完成发布校验后按需轮换 |
| GitHub | 源码、锁文件、许可、在线体验、发布资源、工程记录 | 每次发布提交并核对远端 main |
| Google Drive | 版本工程包、离线网页、模型、工程档案、高清母版 | 每版新增，核对文件夹与 SHA-256，保留旧版 |

这些是维护约定。没有后台同步、定时任务或自动删除。网页本地库存与 K1 个人方案保存在浏览器，需使用网页导出 JSON 单独保管，不随代码或 GLB 自动归档。

## 发布和清理

1. 从仓库根目录执行下方检查。记录发布代码提交号，用它生成工程包。新增素材登记来源、依赖和许可。大型原始渲染帧、缓存和重复 ZIP 不提交 Git。
2. 奥林匹斯工程包沿用以下范围。命令从当前提交导出，使用新文件名。全库历史另由 Git 保存。游鳞的 Blender、正片和工程不在这个包中。
3. 云盘采用「日期_作品_内容_版本_提交短号.扩展名」。记录大小、目录与 SHA-256。若校验失败、备份缺失或来源不清，保留本地副本。仅在验证后轮换历史压缩包的本机副本。
4. 清理仅针对已确认的中间产物和重复副本。保留原始素材、手工工程、依赖、存档、授权与独有文件。渲染前检查磁盘，建议有 4 GiB 以上余量。不得用压缩视频替代独有的原始图片。
5. 目录、日志和恢复规则单独同步至 00，私有校验报告放在 08。不要将私人存档或云盘访问链接提交到公开仓库。

```bash
set -e
git status --short
git fsck --full --no-dangling
sha256sum -c SHA256SUMS --quiet
for testfile in projects/astra/olympus/*.test.js; do node "$testfile"; done
```

```bash
set -e
zipfile="../Olympus-$(git rev-parse --short HEAD).zip"
test ! -e "$zipfile"
git archive -o "$zipfile" HEAD projects/astra assets/astra assets/olympus docs/olympus docs/library LICENSE LICENSE-ASSETS.md README.md HANDOFF.md projects/youlin/licenses
unzip -tq "$zipfile"
sha256sum "$zipfile"
```

## 从空环境恢复

- **体验**　打开对应版本的 HTML。GLB 是静态导出，不包含飞行、操作与库存逻辑。
- **完整复原**　从 GitHub 克隆到新目录，切到指定提交，例如 `git switch --detach bfb8a3b`。旧版本的项目说明随该提交恢复，最新资产目录在 main。用 `sha256sum -c SHA256SUMS` 校验发布文件。
- **离线快照**　在云盘 08 找到相同版本和提交号的 ZIP，比对 SHA-256 后解压到新目录。先用 `unzip -tq` 检查内部文件。此包不含 Git 历史、依赖目录或全库校验表。
- **重建网页**　使用 Node.js 24，在 `projects/astra` 执行 `npm ci` 和 `node build-olympus.mjs`。然后运行上方测试循环。核对 #supply、#dock、#surface 三个入口。导出 GLB 需要在网页中操作。
- **重绘游鳞**　依照[游鳞构建指南](../../projects/youlin/README.md)使用 movie.mjs、score.py 和 encode.sh。完整重绘需预留约 2 GB 临时空间。不同渲染环境可能产生像素差异。
