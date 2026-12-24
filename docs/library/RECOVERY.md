# 版本保留与恢复

[资产目录](README.md) · [开发记录](LOG.md)

## 分工

| 位置 | 保存内容 | 更新方式 |
|---|---|---|
| 开发工作区 | 正在开发的源码、依赖、最近两个已核验的可恢复工程包 | 完成发布校验后按需轮换 |
| GitHub | 源码、锁文件、许可、在线体验、发布资源、工程记录 | 每次发布提交并核对远端 main |
| Google Drive | 版本工程包、离线网页、模型、工程档案、高清母版 | 每版新增，核对文件夹与 SHA-256，保留旧版 |

这些是维护约定。没有后台同步、定时任务或自动删除。网页库存、K1 个人方案和母港弧底按各自存档机制保留。请导出库存与 K1 配置 JSON，另记 C 的弧底档位，不随代码或 GLB 自动归档。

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
- **完整复原**　从 GitHub 克隆到新目录，切到指定提交，例如 `git switch --detach v0.42.0`。旧版本的项目说明随该提交恢复，最新资产目录在 main。用 `sha256sum -c SHA256SUMS` 校验发布文件。
- **离线快照**　在云盘 08 找到相同版本和提交号的 ZIP，比对 SHA-256 后解压到新目录。先用 `unzip -tq` 检查内部文件。此包不含 Git 历史、依赖目录或全库校验表。
- **重建网页**　使用 Node.js 24，在 `projects/astra` 执行 `npm ci` 和 `node build-olympus.mjs`。然后运行上方测试循环。核对 #aboard、#crewRoutes、#walk/ship0、#walk/P01-out、#hangars、#hangarFront、#hangarCargo、#hangarWalk、#dock、#portC、#portWalk、#supply 与 #surface。导出 GLB 需要在网页中操作。
- **重绘游鳞**　依照[游鳞构建指南](../../projects/youlin/README.md)使用 movie.mjs、score.py 和 encode.sh。完整重绘需预留约 2 GB 临时空间。不同渲染环境可能产生像素差异。

## 档案 1.77 · 船员计划

本次更新仅涉及工程档案和规划。恢复原始发布版用 v0.42.0（c89c7a1）和七页签原表。恢复含船员规划的版本用档案 1.77 对应的提交或 08 中同提交号的工程包。核对 00 的交接单、[船员设定](../olympus/README.md#船员入驻与空间预留)、[建造计划](../olympus/roadmap.html#crew)及[八页签工作簿](../olympus/Olympus-Plan-1.77.xlsx)。第八页签的预留复核初始为 0 / 8，A02 为拟建床位。03 的网页与模型沿用原 V0.42.0。无船员存档或 V0.48.0 发布包。

## V0.42.0 舱压、隔离与应急通道复验

- 基线 v0.41.0（fd4fec9），运行源码 2edddef。保留 v0.36.0 至 v0.41.0 的标签、固定页和历史备份。工程包在 08，另有六阶段源码、独立校验记录。使用发布标签或 ZIP 交付版恢复，先核对 ZIP 注释提交号、大小和 SHA-256。
- 空目录按上文重建。校验 85 个源码测试文件，执行 `python3 -B projects/astra/olympus/acceptance/walk.py --operations`。共 11 组浏览器测试。可单独用 --pressure 或 --pads 复核[分区](../olympus/pressure.md)和[导航](../olympus/continuous-access.md)。正式浏览器检查 #pressure、#stations、#walk/HR-08、#crewRoutes 与原有入口。固定版本与主入口网页字节应一致。
- 对照[现场手册](../../assets/olympus/Olympus-V042-Guide.pdf)验全舰 102 ＋ 2 项、HR 上层主梯和主电故障下的撤离、G01 两端绕行、舱压复通、三档母港、B1 签收和分区外作业。整舰 GLB 核验 104 个目的地、19 区状态和 24 组闸组件，母港独立模型单查四组。
- 00 保存手册、[计划、试算和复验表](../olympus/Olympus-V042-Plan.xlsx)、工程档案、规范、交接、日志与目录，03 保存网页、模型和实景图。舱压、应急瓶、主梯故障与传送开关不进个人存档。值班 JSON 供核查，无法载入。切换版本前另存个人库存、K1 与弧高，关闭其他写入页。

## V0.41.0 普罗米修斯复验

- 基线 v0.40.0（bbc4c47），运行源码 ca6b5f7。保留 v0.36.0 至 v0.40.0 的旧标签、固定页和备份。08 另存六阶段源码档与独立校验。先核对 ZIP 注释中的提交号、大小和 SHA-256，解压到空目录，重建后比对当前网页与固定页。
- 运行 80 个测试文件和带 `--operations` 的[浏览器脚本](../../projects/astra/olympus/acceptance/walk.py)。按[现场手册](../../assets/olympus/Olympus-V041-Guide.pdf)核对 `#prometheus`、`#walk/grid`、`#walk/emergency` 与 `#crewRoutes`。核查 98 ＋ 2 处、双站通行、单泵接替、热保护、双舷失电返舱、黑启动、三档母港、01 人工恢复及 B1 唯一签收。
- 核对[六页签工作簿](../olympus/Olympus-V041-Plan.xlsx)、双机值守、应急保供与 6 ＋ 3 MW 试载。静态整舰 GLB 有 100 个目的地、12 条支路、两块现场屏与两处预留。两份 GLB 均为 0.41.0，保留中央 01 回接和 24 m 档。详见[热控和应急说明](../olympus/prometheus.md)。
- 三种个人存档格式不变。先撤销演练、停妥设备，导出个人库存与 K1 方案，记录弧高，再关闭其他写入页。燃料、温度、储能、动作和事件仅在本次会话有效。需要回退时恢复整份旧工程及相应的个人存档。

## V0.40.0 中央 01 复验

- 基线 v0.39.0（fb04bde），运行源码 f8cd30c。保留 0.36、0.37、0.38、0.39 的旧标签、固定网页和既有工程包。按上文从正式工程包在空目录恢复。六阶段源码归档另存于 08，均带独立校验。
- 复核 75 个测试文件，执行带 `--operations` 的[浏览器脚本](../../projects/astra/olympus/acceptance/walk.py)。检查 96＋2 处、三档弧高、中央 01 停机回稳与回接登舰。B1 必须在 01 暂停时继续，回接中只签收一箱 2 kg，重载库存一致。看[试验说明](../olympus/berth-01.md)。
- 以 `#berth01` 复查三种视角和操作，以 `#walk/safety01` 从 L01 实走。两份 GLB 的版本为 0.40.0，均带 central01 冷态快照。默认 24 m 下弧，01 锁定、101 kPa、终点预测净距 18.02 m。整舰有 98 个通行点。核对[五页图解](../../assets/olympus/Olympus-V040-Guide.pdf)及[五页签工作簿](../olympus/Olympus-V040-Plan.xlsx)的链接、试载、净距与复测栏。
- 沿用库存、K1 和弧高三种格式。01 试载、异常、联锁、动作和人员位置只在本次会话有效。个人库存由本人导出。切版前停妥设备并关闭其他写入页，勿并用新旧版本。

## 从 V0.39.0 开始的一体化验收

- v0.39.0 的回退基线是 v0.38.0（98bf9cb）。保留 v0.36.0、v0.37.0 与 v0.38.0 的原标签、网页版和云盘包。旧页面本身不会升级，跨版本前先关闭其他写入页。
- 独立恢复时记录 Node.js 与浏览器环境，确认锁文件可安装。按[复测说明](../olympus/continuous-access.md)在仓库根目录执行 `python3 -B projects/astra/olympus/acceptance/walk.py --operations`。脚本使用 Python Playwright 和 Chromium，需要时用环境变量 `CHROMIUM` 指定系统浏览器。核对无直达的 95 处、另配 2 处、三档弧高、跨舷改降、现场机务与一批 20 kg 的交接。
- 正式页面另测 N、K、E、WASD、F2、三维人员路线、剖视引路和模型导出。检查 [Excel 计划表](../olympus/Olympus-V039-Plan.xlsx) 各版本任务、待复验栏与路线入口。整舰 GLB 应含 97 条人员位置记录。仅加载生产网页时不能带有浏览器测试探针。
- 阶段包解开后检查 `stages/PHASES.md`、`stages/CHECKPOINTS.sha256` 与每个源码 ZIP 的注释提交号。阶段 ZIP 不含发布素材或依赖。恢复完整体验使用 08 的正式工程 ZIP。云盘中的手册可直接查阅，独立网页与工程档案的相对路径请在工程包中打开。
- 本版新增路网、巡检计数、快捷开关、人员和机务状态均不写入个人库存。库存仍用 `olympus.water.v1`，配装与弧高仍用 `astra-680/k1` 和 `olympus.harbour.c.v1`。备份代码和 GLB 不会备份本机进度。

## V0.38.0 及后续施工

- 改动前先核对工作区、标签与已核验的基线包。保留未发布改动。分项提交，记录接口变化、用户决定、验证范围、已知限制与回退点。六阶段源码归档含六个独立 ZIP 与校验表。中间源码只能用于排查，恢复体验请用正式发布包。
- 先构建主入口，再复制到新的 assets/olympus/versions/v版本号/index.html。旧版目录只读。核对根交接单、工程档案、建造计划、命名册、资产目录、日志和本页。比较固定版本、主入口、云盘离线网页及空目录重建后的 SHA-256。
- 每一版在 00 增补文档，在 03 追加网页与 GLB，在 08 追加工程包、阶段归档及发布校验记录。校验大小、哈希和目标目录。公开仓库不含个人数据。
- v0.38.0 的单库回退点是 v0.37.0，母港施工前回退点是 v0.36.0。跨版本切换先导出个人库存并关掉其他写入页。在独立浏览器配置中恢复同一时期的一份数据，严禁把两版库存叠加。网页固定路径不隔离同源存储。
