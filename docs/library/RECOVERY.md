# 版本保留与恢复

## 档案 2.30 · V0.53.0 · 六批和一次统一签发

[操作、实测与各批前置](../olympus/passage-530.md) · [运行标签](https://github.com/askio78/digital-universe/tree/v0.53.0) · [上一正式版](https://github.com/askio78/digital-universe/tree/v0.52.3)。全检、存档代际、独享归档、回读和空目录恢复沿用本文件原规则。阶段目录与正式交付的区分如下。

1. 00 取说明、量测、计划表、交接、决定、规则和目录。03 取成品、实拍、离线复验包和整舰导出。08 取 B01 至 B06 独立检查点、六批源码合卷与清单、正式版工程分卷、文件清单、验收及恢复校验、登记增量。按标签指向的同一运行提交配套。勿将 2.29 评审、其他版本资料或其他轮次的卷拼入。
2. 每批独立包先查 README.md、前置号和 SHA256SUMS，再在空目录恢复 source.zip。按 accepted.json 核文件。只在副本做反向检查和应用 delta.patch，核 input.json 后再正向重放并重建。B06 入口等同正式成品，职责仅是运行检查点。按 B06 到 B01 逆序撤出，禁止单换入口、控制器或某一层几何。
3. 整版按同版清单重新合卷，核每卷、XZ、原 ZIP、Git 注释、路径和 CRC，再核 inventory.sha256 及包内全库校验表的对应项。六批源码分别核定和重建。Node 24 在 projects/astra 安装锁定依赖，执行 npm run build:olympus，核主入口和 versions/v0.53.0/index.html 一致。正式证据按[第二轮流程](../olympus/acceptance/execution.md)从 v0.52.3 比对，用 shared、structure、milestone 风险全检。原包和云端原始回读件都要在空目录重建、复验。
4. 标签固定在运行提交。签发记录另以五文件增量登记。按前置号、摘要、注释和清单叠加后核对选测器显示 v0.53.0 且零输入变化。保留旧航次、原仓、在途锁和全部水务代际。V7 首次实物接管后，旧版读取的旧账不能用于冲销新账。整版回退至 V0.52.3 另开隔离副本，不在原目录撤销。

## 档案 2.29 · 第三阶段全舰实体通行综合评审

00 保留[评审说明](../olympus/passage-229/README.md)、专项数据、交接、目录及日志，03 保存独立三维页、短片和图集，08 保存同短号的增量、摘要、全库清单与私有回读报告。单独查看只需 HTML。现役 2.28 和个人航次不变。

按下节先在空目录恢复至 [7ad60ca](https://github.com/askio78/digital-universe/commit/7ad60caab488999aaf82b364d17a9d82a741146e)。保留原副本。核增量 ZIP 摘要、提交注释、路径、CRC 和逐件校验后再叠加。核 SHA256SUMS，取 03 中 2.28 的 749219e 现役整舰模型，按[重建说明](../../projects/astra/reviews/passage-229/README.md)复算并逐字节比对。失败回到未叠加副本。此处不批准三级施工。

## 档案 2.28 · V0.52.3 · 06 号双舷机库医疗转运

[复验步骤](../olympus/lift-523.md) · [上版固定页](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.2/) · [开工前 2809229](https://github.com/askio78/digital-universe/tree/28092291de6f16ab84049d8ada78afc7639e6d8f)。先另存个人航次和配置。所有解包都用新空目录，保留原件与待援现场。

1. 取 08 同短号的包信息、全套分卷、工程清单、分卷校验、源码包与报告。按[第二轮规则](../olympus/acceptance/execution.md)先核包信息摘要。用 volumes.py 合卷，逐件核大小及 SHA-256、XZ 完整性、ZIP 提交号与 CRC，按工程清单比对解出文件。根 SHA256SUMS 需整仓核验。
2. 在 projects/astra 用 Node 24 执行 `npm ci --ignore-scripts`、`npm run build:olympus` 和 `npm run check:olympus`。核主入口与 versions/v0.52.3/index.html 逐字节相同。源码包另核 CHECKPOINTS.sha256 和提交注释，六批分别独立安装并重建。第 01 与 03 批各有一个待接入模块，仅用于追溯。第 06 批以复验修正提交为准。运行提交补齐网页及档案。
3. 先验登记增量的前置号、原摘要、ZIP 注释及逐件清单，再在独立副本内叠加。核选测器显示 v0.52.3 且零差异，复验 05、07、08、06 与实舰页面。回退使用 v0.52.2 及下两节补充。个人航次和历史原档均不得覆盖。

## 档案 2.27 · 06 号双舷机库评审

00 保存[评审说明](../olympus/lift-227/README.md)、专项数据、交接、目录及日志，03 保存离线三维页、短片和图集，08 保存同短号的增量、校验清单和私有报告。单独查看只需 HTML。

按下节恢复到 [3ba1886](https://github.com/askio78/digital-universe/commit/3ba188609fb0b9e50835c6a74170fbb41432957b)。另留未叠加副本供回退。核对增量 ZIP 摘要、提交注释、路径和 CRC 后，在空目录还原的上述基线叠加，核增量清单、SHA256SUMS 及[复算重建](../../projects/astra/reviews/lift-227/README.md)。原 v0.52.2 和个人航次保持不变。

## 第二轮验收流程补充

档案 2.26 的[工具和交接](../olympus/acceptance/execution.md)接续 [70c76b6](https://github.com/askio78/digital-universe/commit/70c76b6dc79def48422585c6f2f5b9096b5a19d2)。00 追加本轮交接、规则、目录和日志，08 追加增量包、增量清单、全库校验表、前后实测证据和校验报告。03 展示资源无变动。v0.52.2、原工程包及六阶段源码全部保留。正式运行版继续执行原 00／03／08 和双端独立恢复要求。

1. 按下节从空目录还原 V0.52.2 运行提交 `866bc2b`，叠加原验收登记至 `70c76b6`。另保留一份未应用本次补充的副本作为回退点。
2. 核本轮同一短号的增量清单。`base` 必须为上一步提交，`old` 中的原文件摘要须全部相符，新增路径不能已存在。检查 ZIP 大小、SHA-256、注释提交号、CRC、路径及文件清单，在另一份已验证副本按原路径叠加。按 `entries` 逐件复核。全库副本另核 `SHA256SUMS`。
3. 在工程根执行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`，应为 `v0.52.2` 且无运行输入差异。按下节独立安装和重建，复验工具、通路、05／07 故障、08 实舰与实页。证据包供核对，不代替恢复实测。回退使用第 1 步保留的副本，保留个人航次及旧档。

## 档案 2.26 · V0.52.2 · 08 号下层避难

[操作与复验](../olympus/refuge-522.md) · [回退至 v0.52.1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.1/) · [施工前 220949e](https://github.com/askio78/digital-universe/tree/220949e1a73fc7def3e221785fd3cb97ad18a901)。先另存航次和配置，所有恢复均使用独立空目录。保留 2.25、历版固定页、原档与待援现场。

1. 从 08 取同一运行提交的完整工程分卷、分卷校验、工程清单、六批源码及报告。逐卷验证大小与 SHA-256，依三位序号拼接。核拼接摘要、XZ 完整性、解压后 ZIP 摘要、提交注释和 CRC。解至空目录，按工程清单逐件核对。根 SHA256SUMS 还包含其他作品，整仓副本才能全验。
2. 在 projects/astra 用 Node 24 执行 `npm ci --ignore-scripts`、`npm run build:olympus` 和 `npm run check:olympus`。主入口和 versions/v0.52.2/index.html 须逐字节相同。核六批源码包的 CHECKPOINTS.sha256 和提交注释。每批单独解压，建立 assets/olympus 再按锁文件重建，核 PHASES.md。第六批为交付源码，运行提交随后补齐网页和档案。
3. 核验收增量的前置提交、摘要、注释和清单，叠至已验证副本。根目录执行 `python3 -B projects/astra/olympus/acceptance/plan.py --json` 确认运行输入无差异。按 [08 说明](../olympus/refuge-522.md)复验四席、井中失电、实走与 05 互锁。最终回读情况以同版验收登记和私有报告为准。

## 档案 2.25 · 08 号下层避难二级评审

03 保留独立三维页、演示和图集。00 追加[评审说明](../olympus/refuge-225/README.md)、复算、交接、目录及日志。08 追加同短号可恢复增量、摘要和私有回读报告。独立查看只需 HTML。

完整恢复先在空目录按下节还原 2.24 及验收流程补充至 [2fe2eac](https://github.com/askio78/digital-universe/commit/2fe2eac865f6abe5472a8994f6b6fffe47bc6db1)。核对 2.25 增量 ZIP 摘要、提交注释和 CRC，向另一副本按原路径叠加。核对增量清单与仓库 SHA256SUMS，按[专项步骤](../../projects/astra/reviews/refuge-225/README.md)重建复算。回退用未叠加副本。保留现役 v0.52.1、旧件和个人航次。

## 验收流程补充

2.24 的[验收工具与规则](../olympus/acceptance/execution.md)接续 [f19b61b](https://github.com/askio78/digital-universe/commit/f19b61b778d6007bf23a5c016b1b86535b0d7e26)。现役标签仍为 v0.52.1。00 追加交接、规则、目录和日志，08 追加可恢复增量、清单与私有校验报告。03 展示资源无变更。正式施工的完整工程包、六阶段源码包、00／03／08 归档与双端独立恢复照旧。

在空目录按下节恢复 2.24 工程包及验收登记至 f19b61b。核对流程增量的基线、前像、ZIP 摘要、提交注释与 CRC，在另一副本按清单原路径叠加。逐项比对结果，在仓库根运行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`，应仍为 v0.52.1、无运行输入差异。再按[执行说明](../olympus/acceptance/execution.md)执行工具自检。全库副本另核 SHA256SUMS。回退用未叠加的副本，保留现役与个人存档。

## 档案 2.24 · V0.52.1 · 05 号主轴绕行

[操作与复验](../olympus/bypass-521.md) · [上一版固定页](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/) · [施工前 7685e74](https://github.com/askio78/digital-universe/tree/7685e74d70a687086223bd8614978e2d9c07264f)。回退时先保留个人数据，另建副本。历史评审、固定页和私有旧档继续留存。

1. 在 08 选择同一运行提交的完整工程分卷、工程清单、六批源码、分卷校验与报告。在空目录按三位序号拼接 .zip.xz 各卷。先核每卷长度、SHA-256、拼接后摘要和 XZ 完整性。解压出 ZIP，核 SHA-256、提交注释和 CRC。解到空目录逐件核工程清单。仓库根校验还含其他作品，仅在整仓执行。
2. 用 Node 24 在 projects/astra 执行 `npm ci --ignore-scripts`、`npm run build:olympus` 和 `npm run check:olympus`。主入口与 versions/v0.52.1/index.html 必须逐字节一致。六批源码分别解到空目录，先建 assets/olympus 再按同一流程重建并核 PHASES.md。第六批为交付源码。
3. 验收登记另有增量，匹配运行提交后再将清单内文件叠至已核验的工程副本，检查增量注释、摘要及各文件。在工程根运行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`，应无运行输入差异。用 `node projects/astra/olympus/acceptance/bypassMesh.mjs` 核净距，再查实走、反放、失联、前站接应和 07 回转。云端状态以回读与空目录复验记录为准。

## 档案 2.23 · 05 号主轴绕行二级评审

03 保留独立评审 HTML、演示和实景图集。00 为说明、复算、交接、目录和日志，08 为同短号增量、摘要及私有校验报告。独立查看无需导入运行工程。

完整恢复时在新目录先按下一节还原 V0.52.0 及验收增量至 3df2894。核验本次增量 ZIP 的 SHA-256、注释和 CRC，按原路径叠至该副本并核对增量清单，完整仓库另验 SHA256SUMS。按[重建步骤](../../projects/astra/reviews/bypass-223/README.md)复验。回退可直接用未叠加的独立副本。保留运行标签、旧件与个人航次。

## 档案 2.22 · V0.52.0 · 07 号短井出口

保留航次、个人配置和导出。回退时可使用[上一版固定页](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.5/)或在独立目录取施工前 86c2567。保留 2.21 评审原样和历版说明。故障待援期间不要回档或用切镜代替复通。

1. 从 08 取同一提交的完整工程分卷、六批源码、全包清单和报告。核每卷长度和 SHA-256，按三位序号拼接，先验证 XZ 再解压 ZIP，核 ZIP 摘要、注释中的运行提交和 CRC。解至空目录，按工程清单逐件核对。整仓校验表还包括其他作品，只能在完整仓库全验。
2. 使用 Node 24，在 projects/astra 执行 `npm ci --ignore-scripts`、`npm run build:olympus`、`npm run check:olympus`。主入口和 versions/v0.52.0/index.html 应逐字节一致。六批源码各解至独立空目录，先建 assets/olympus 后按各自锁文件构建，核对 PHASES.md。第六批为发布源码，历版资源取完整工程包。
3. 运行提交后另有验收增量。先查前置提交、增量包清单和 ZIP 注释，再将增量叠至已验证的工程副本，执行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`，应无运行输入差异。按[07 复验说明](../olympus/shaft-520.md)检查双向、故障与无传送往返。未完成回读时以本地经验证的副本为准。

## 档案 2.21 · 07 号短井出口评审增量

独立查看可直接在 03 取三维 HTML。00 保留交接、目录、日志、评审说明和复算结果。08 保留增量、清单和私有校验报告。按相同档案及提交短号匹配，不覆盖旧件。

完整恢复时先在空目录按下一节恢复 V0.51.5、验收增量及交接补充至 5069929。核对 2.21 ZIP 的 SHA-256、CRC 和注释提交，再按原路径叠加，复核增量清单。在完整仓库另验 SHA256SUMS，按[专项说明](../../projects/astra/reviews/shaft-221/README.md)重建复算。回退只需改用 5069929 独立副本。运行版、存档和标签均保持不变。

## 档案 2.20 · V0.51.5 工程整理

先保留个人存档、配装与检修导出。需要对照时使用[上一固定页](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#flagship/capt)或以 2.19 的 e34c121 建立新工作树。禁止在当前航次目录上解包。旧档 2.17、2.18、2.19 的恢复顺序维持原记录。

1. 在 08 内以版本和提交短号配套读取校验报告。取齐同一运行提交的完整工程分卷，逐卷验 SHA-256，按三位卷号升序合并。先验合卷与 XZ，再解出 ZIP，核 CRC、完整提交注释和文件校验表。在独立空目录解包。
2. 先确认原始工程包，再单独叠加同版的验收记录增量。工程包与增量的提交号不同。增量只更新验收和交接资料。整仓库历史和其他作品另由 Git 保存。工程包按同版清单校验，不能拿缺件的日常工作树代替。
3. 用 Node 24 在 projects/astra 下执行 `npm ci --ignore-scripts`、`npm run build:olympus` 与 `npm run check:olympus`。核对主入口和 versions/v0.51.5 的 index.html，须与原版字节一致。根目录运行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`，叠加后应无运行输入差异。再用隔离浏览器复验[现场步骤](../olympus/maintenance-220.md)。
4. 六批源码包另核 CHECKPOINTS.sha256、ZIP 注释和批次顺序。每批用不同空目录，先建 assets/olympus，按各自锁文件重建。01 至 05 只供复算。06 与正式版同源，完整模型、说明与固定页仍从工程包恢复。不要单独回退入口、路网或设备文件。

**2.20 交接补充（2026-12-31）**　仅需恢复新版交接规则时，在完成上述验收增量的独立副本上叠加同版「轻量优先交接增量」。先按 08 的同批报告核对前置提交、ZIP 注释、路径与 SHA-256，叠加后按随附的文件清单核对。运行入口和标签不变。

## 档案 2.19 · 第三阶段评审增量

先按下节恢复至 2.18 的 6f433f4 独立副本。核 08 同版 ZIP 的摘要、CRC 与提交注释，再按原路径叠加，只更新交接、索引和评审文件。按增量表逐件核对，完整仓库另验 SHA256SUMS。单独查看可直接打开 03 的独立 HTML。00 存说明、交接、目录与日志，08 保留私有报告。保留旧工程与个人存档。

## 档案 2.18 · 规划增量，现役仍为 V0.51.4

1. 只读计划从 [2.18 总纲](../olympus/plan-218/README.md)开始。00 存交接、决定、目录、日志、总纲与 95 页签工程表。03 存可筛选网页、打印版与历版路线图。08 存增量包、逐文件校验表、全库校验清单、恢复说明和私有报告。按相同版本及提交短号取件，旧版独立保留。
2. 恢复完整项目时先按下节在空目录恢复 2.17 九个分卷的 V0.51.4 基础包（706c01a），再叠加验收档案的五文件增量（25a3c4c）。核对两包注释与 SHA-256。只在副本内操作，不改个人存档。
3. 对照本次私有恢复说明，核验 2.18 增量 ZIP 的字节数、SHA-256、CRC 和注释中的规划提交。按相对路径解入上述副本，逐件核验增量表，再核验 SHA256SUMS。工程包只含奥林匹斯号范围，须确认包含范围和计数。完整 Git 仓库检查全部清单项。
4. 先查根目录 HANDOFF、CURRENT，再核计划第 90–95 页签和网页。现役源码、体验页和正式标签不变。回看 2.17 可重新取 25a3c4c 对应副本，保留规划增量。

## V0.51.4 · 2.17 · 整板与单机告警

1. 从 08 取同版恢复说明，核验全套分卷，按三位序号拼接。校验 XZ、解出的 ZIP 及注释中的运行提交，解入空目录。验收档案五文件增量只叠加到该版副本。对照 SHA256SUMS。退回使用 v0.51.3 及其 2.16 增量，保留个人数据。
2. 按[施工与复验](../olympus/flagship-514.md)重建，核对主入口与固定页相同，复测三台主推、逐板告警、通行及失电。六阶段包另核 CHECKPOINTS.sha256 和各 ZIP 提交注释，使用第六阶段重建。模型和图册取完整工程包。
3. 03 提供独立页、参考图和实体模型，00 提供工程计划、日志、档案与复测记录。单机试车记录只属于本次运行。保管好个人测绘导出文件，重建工程不代替存档恢复。

## V0.51.3 · 2.16 · 逐板装甲破损测绘

1. 运行版取 [v0.51.3](https://github.com/askio78/digital-universe/tree/v0.51.3)，上版回退点为 v0.51.2 的 835f4c3。旧版和用户档案独立保留。按 08 同版说明核对每卷名称、顺序、大小及 SHA-256，按序合并，检查 XZ、ZIP、CRC、注释和完整文件清单。解压到独立空目录，在副本叠加同版五文件验收增量。
2. 按 [专项验收](../olympus/flagship-513.md) 从锁文件重建，核对主入口和固定页，复测出入口、三档配型及板内轮廓。六阶段源码另核 CHECKPOINTS.sha256 和各 ZIP 提交注释。第六阶段可独立重建 HTML，GLB 和档案取完整工程包。
3. 03 单页内含渲染依赖。离页前导出测绘 JSON，回到对应配装和模式的空白记录中恢复。不要覆盖原库存或交班记录。00 有[板面目录与测量约定](../olympus/armour-513/README.md)。全库 SHA256SUMS 用于完整仓库，工程副本按同版包内文件验。

## 档案 2.15 · V0.51.2

1. 回退使用 v0.51.1 的 ccac30e，方案对照使用 2.14 的 3b9d05c。旧档独立保留。完整恢复请取 08 同版说明，核对分卷文件名、顺序、大小与 SHA-256。按序拼接后验证 XZ，解压为 ZIP，再核 ZIP 哈希、CRC 和提交注释。标签应为 v0.51.2。按同版报告将验收增量只叠加到新副本。
2. 在独立目录解压。进入 projects/astra，按锁文件运行 npm ci --ignore-scripts 与 node build-olympus.mjs。核对 assets/olympus/index.html 与 versions/v0.51.2/index.html 字节相同。按 [专项验收](../olympus/flagship-512.md) 复测。六阶段源码包中的阶段 ZIP 分别验证 CHECKPOINTS.sha256 和提交注释，过程快照不替代正式工程。
3. 03 的单页可离线运行。用 Shift+B 选择全息台，或走到圆台按 E。GLB 为原实装几何，运行时的光学投影、损管读数和告警需在网页内查看。恢复时不要覆盖个人库存与交班记录。全库 SHA256SUMS 在完整仓库校验，工程包按同版独立清单校验。

## 档案 2.13 · V0.51.1

在独立目录按 08 的同版恢复说明校验并拼接分卷，校验 XZ、解压 ZIP，核对 ZIP 内提交号和 v0.51.1。还原后在副本叠加同版五文件验收增量，核对 SHA256SUMS。六阶段源码包保留独立检查点。
在 projects/astra 按锁文件安装依赖。用 node build-olympus.mjs 重建，逐字节对比 assets/olympus/versions/v0.51.1/index.html。运行 node olympus/acceptance/flagSkin.mjs 和 node olympus/acceptance/flagClearance.mjs，与同版 Skin、Balance 记录比较。用独立浏览器复测 #flagship/stairs 的实走。旧版取 v0.51.0 及 f9cab9b，禁止覆盖旧档。

## 档案 2.12 · V0.51.0

从 08 取同版恢复说明、完整工程包各分卷、验收档案增量和校验报告。核文件 SHA-256，按三位序号二进制拼接为 ZIP.XZ，先校验 XZ，解压为 ZIP 再校验。解入空目录，核 ZIP 注释与 v0.51.0 标签提交。再叠加五文件验收档案。原始阶段包仅供追溯，阶段四旧端点已由阶段六取代。

在 projects/astra 安装锁定依赖，运行 node build-olympus.mjs，比对 assets/olympus/index.html 与 versions/v0.51.0/index.html。运行 node olympus/acceptance/flagClearance.mjs 并比对 docs/olympus/Olympus-V0510-Balance.json。用全新浏览器数据打开 #flagship/hall 与 #flagship/gate。旧版用独立目录和旧标签 v0.50.2 恢复。保留 2.11 ea892fd 与所有原始包。

## 档案 2.11 · 舰首安全专项

按下文从空目录先还原至 2.10 的 693807a（该增量 SHA-256 为 `5a36886efd98283764735a8d7177be195783bcabf049a163aa35235517f2f9b7`）。从 08 取 2.11 同一短号的增量 ZIP、恢复清单、仓库校验表和校验报告，核注释与 CRC 后叠加，逐项验摘要并[离线重建](../../projects/astra/reviews/safety-211/README.md)。00 追加工程档案、工作簿与复算，03 追加独立三维页、总图、图册。回退停在 693807a，旧版和运行标签保留。

## 档案 2.10 · D++ 全景式旗舰指挥中心

从空目录按下文先还原至 2.09 的 1f18645（该增量 SHA-256 为 `7d86815f15b94a8dc93566a0d0fea36039c64b842f86cc6085c9f12c98dbc6db`）。从 08 取 2.10 同一短号的增量 ZIP、恢复清单、仓库校验表和校验报告，先核注释与 CRC，叠加后逐项验摘要并[离线重建](../../projects/astra/reviews/panorama-210/README.md)。00 追加工程文档、工作簿和复算，03 追加独立三维页、总图及图册。回退停在 1f18645。运行标签、存档与旧件均保留。

## 档案 2.09 · D+ 舷壁式旗舰指挥中心

从空目录按下文先还原至 2.08 的 07a9be7，再叠加勘误 d8bf8ea（勘误增量 SHA-256 为 `084d299372a6d00fcabab6a032b70997c3984e4fb1f1740ac9d1c9d187a351ef`）。从 08 取 2.09 同一短号的增量 ZIP、恢复清单、仓库校验表和独享报告，核注释与 CRC 后叠加，逐项验摘要并[离线重建](../../projects/astra/reviews/bulkhead-209/README.md)。00 追加工程文档、工作簿和复算数据，03 追加独立三维页、总图及图册。回退停在 d8bf8ea，旧件、运行标签与存档均保留。

## 档案 2.08 · 旗舰指挥中心

按下文在空目录还原至 2.07（2f8bd3d，增量 SHA-256 为 `2404184b5a5f523fe22c8a530470cd2fc8c36b673ca7e193ff65c66f9792db76`）。按 07a9be7 取 08 的增量 ZIP、恢复清单、仓库校验表和独享报告。核注释和 CRC 再叠加，逐项验摘要，[离线重建](../../projects/astra/reviews/flagship-208/README.md)。00 追加档案、工作表和证据，03 追加网页、总图与图册。回退停止在 2.07，保留全部旧版与个人存档。

说明勘误　保留 2.07 的 command-207 模型和复算数据。核对 07a9be7 增量 SHA-256 为 `3cbce4077ae3bca3aa6e1323ce5b42cb85274756487c17c923f6b2e12261a0d3`。再从 08 取本轮「重建说明勘误」同一短号的 ZIP、清单与校验表，核验后叠加 4 个文件。按上方链接离线重建。仅撤回勘误时，恢复至 07a9be7。

## 档案 2.07 · 舰首指挥中心

依下文在空目录还原至 2.06（3f20d0d，增量 SHA-256 为 `fbce763c9b502e29960da910482f21ec4dee125c7a186b97bee1101174fa980e`）。取同一短号的 08 增量 ZIP、增量校验清单、仓库校验表与独享校验报告。核注释和 CRC 再叠加，逐文件核摘要，[离线重建](../../projects/astra/reviews/command-207/README.md)。00 追加档案、工作表和复算数据，03 追加网页、总图、PDF。回退停在 2.06，不覆盖旧版和个人存档。

## 档案 2.06 · 全舰空间与指挥中心

在独立空目录依下文恢复至 2.05（ff240c4）。该版增量 SHA-256 为 `32c7e42eb8e198ec210763bd6adb47a9e21109266ce61ea1c285dc369206521b`。从原 08 目录按本次短号取增量 ZIP、增量摘要与校验表，核注释、CRC 和摘要再叠加。按[离线重建](../../projects/astra/reviews/space-206/README.md)复验。00 存档案、计划与专项数据，03 存交互页、总图和 PDF，08 保留私有报告。回退到上一评审只需停止在 2.05。保留旧文件及个人存档。

## 档案 2.05 · 舰尾与分瓣采能比选

先按下节还原至 2.04（b77d473），其增量 SHA-256 为 `fc5c6bde5bb65b893897cf376336c12e34c41d2eb9b32d45f913a6d160b5184e`。按 2.05 短号核 ZIP 注释、CRC 和增量摘要，在独立目录叠加并[离线重建](../../projects/astra/reviews/apollo-205/README.md)。回退到上轮只需停在 2.04。00 存档案、工作表和复核数据，03 存交互页、总图与图册，08 存增量、摘要和独享校验记录。保留原文件。

## 档案 2.04 · 阿波罗三维评审

保留前版，按下节恢复至 2.03（3486142），其增量 SHA-256 为 `cf70a5674dd712c3cea3d88f0e4404bab5f31031c4017c649240e242c6dad0c1`。再按本次短号核 08 目录的增量包、ZIP 注释、CRC 和逐文件摘要，叠加至独立目录，执行[离线复核](../../projects/astra/reviews/apollo-204/README.md)。回退止于 2.03。00 放设定、索引、工作表与复算，03 放三维、总图与图册，08 放增量、校验文件和独享报告。保留现役版本及全部历史。

## 档案 2.03　／　母舰收尾第三阶段评审

[第三阶段三维评审](https://askio78.github.io/digital-universe/docs/olympus/life-203/) · [图册](https://askio78.github.io/digital-universe/docs/olympus/life-203/review.pdf) · [计划表 48–50](https://askio78.github.io/digital-universe/docs/olympus/life-203/Olympus-Review-2.03.xlsx)。独享原目录 00 放工程档案、手册索引、工作表和专项数据，03 放独立三维页、总图与 PDF，08 放评审增量、摘要和私有校验报告。按文件名短号取齐，核 SHA-256、ZIP 注释和 CRC 后恢复到空目录，勿覆盖个人项目。

1. 按下节合并 V0.50.2 五卷。解压所得 ZIP 对应 81d5f57，SHA-256 为 `40eab65467929a851a815441be99fd3aad82020b4b100a7eb6347d8adf2bf65c`。
2. 叠加 2.02 验收增量 fe8c33b，SHA-256 为 `629a4606fba10721e0c6d45f9a7c1886cb7c9372e2abd0adde342a0cdfc56c61`。回退止于此步。
3. 叠加 2.03 评审增量，核此次增量清单和[离线重建](../../projects/astra/reviews/life-203/README.md)。不变更运行标签。

## V0.50.2 · 档案 2.02

1. 在空目录取 [v0.50.2](https://github.com/askio78/digital-universe/tree/v0.50.2) 或云盘 08 同短号的五个分卷、恢复说明和校验报告。校验各卷后按 .001 至 .005 顺序合并再解 XZ 和 ZIP。核 ZIP 注释中的发布提交。无须 2.01 以前的包。保留旧版，勿覆盖原个人档。
2. 还原运行版后，向副本叠加 08 的验收档案增量，更新交接状态、日志、验收历史、输入和全库校验表。完整仓库用 sha256sum -c SHA256SUMS，独立工程包按收录路径验。六阶段源码独立保管，仅用于逐步复建和排查。
3. 在 projects/astra 按锁定依赖 npm ci --ignore-scripts，然后 node build-olympus.mjs，产物与 assets/olympus/versions/v0.50.2/index.html 比较。参阅[施工记录](../olympus/closeout-2.md)。03 有离线页、手册、两模型与图集。00 有工程档案和 47 页签计划表。
4. 个人实采用 J，盖亚静稳交班用 Shift+J，指挥证据用 Shift+Z。工程备份不收个人库存，不恢复执行权。退回 [V0.50.1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/) 请用独立副本。

## 档案 2.01 · 收尾第二阶段三维评审

[独立网页](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/)、PDF 和海报另存 03。00 为工程档案、交接、工作表与专项数据。08 保留评审增量、清单和同短号私有校验报告。核副本大小、SHA-256、ZIP 注释与 CRC 后按下列顺序在空目录恢复，禁止覆盖常用工作区。

1. 依下节还原 V0.50.1 的 `4f5c4d7` 完整包，合并解压后 ZIP 的 SHA-256 为 `2701e0ef91b510a392afc84b7126bbae1bd07db47997ba4d120e22dbeb8ae1b6`。
2. 叠加 2.00 的 `53c6830` 五文件档案包，SHA-256 为 `64b790b2e86dbf693801b31acfd796b8e43ec941ac05f3d0cefa86ad84d2c9be`。
3. 叠加 2.01 评审增量，核增量文件清单、[专项复算和网页重建](../../projects/astra/reviews/rescue-201/README.md)。正式版回退止于第 2 步。无新增运行标签。

## 档案 2.00 · V0.50.1 母舰收尾第一阶段

本次使用新的完整工程包，独立于 1.98 工程包及 1.99 增量。保留全部旧版。先查 08 目录同版恢复说明和私有校验报告，按目录、大小和 SHA-256 核每一卷。在空目录按编号从 .001 起二进制合并全部分卷，核 XZ 和 ZIP 摘要。ZIP 注释须对应 [V0.50.1 运行版](https://github.com/askio78/digital-universe/tree/v0.50.1) 提交。核 CRC 和路径后，仅在新目录解压，叠加 08 同版五文件验收档案增量，取得完整验收快照及日志。不得向现有工作区或个人存档解压。

1. 恢复运行。在 `projects/astra` 执行 `npm ci --ignore-scripts` 与 `node build-olympus.mjs`。比较 `assets/olympus/index.html` 和 `assets/olympus/versions/v0.50.1/index.html`，核验收快照输入及交付物。叠加增量后从副本根目录执行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`，应识别 v0.50.1 且无运行变化。
2. 恢复检查点。在另一空目录解开六阶段源码包，按 `stages/PHASES.md` 核六个 ZIP 的摘要、CRC 和注释提交。六个检查点均属母舰收尾第一阶段，未提前启动第二阶段。
3. 体验与存档。03 另有独立 HTML、整舰与母港 GLB、[四页手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0501-Guide.pdf)。Shift+J 沿用 `olympus.gaia.048` 交班，医疗需静稳。Shift+Z 证据沿用 `olympus.command.050.A` 与 `olympus.command.050.Z`，不得从记录恢复执行权。实采 V6 另按 J 导出。测试用隔离源，工程备份不含个人档。回退时优先使用旧版本的独立备份。
4. 核对[四项修复](../olympus/closeout-1.md)。正式记录在工程包另附验收增量中，不把旧版故障复现结果当成新验收。

## 档案 1.99 · 母舰全舰排查

**现役 V0.50.0 不变。** 直接取 [排查资料](../olympus/audit-199/) 所在的同一提交。离线恢复从 08 核各版校验报告，依次使用下面三份资料。每一步核 SHA-256、ZIP 注释提交号、CRC 和路径，只向独立空目录及其恢复副本解包。保留原有工程及存档。

1. 依下节合并 1.98 的四卷，解出 V0.50.0 完整工程 ZIP，提交 `8fce506`。原 ZIP 的 SHA-256 为 `02f67fafe9d48faf11893ae75eea8608fa3ef48da453402bd974ef0f63503630`。
2. 向新副本叠加 1.98 的五文件档案补包 `58d816a`，SHA-256 为 `33d7b4aded6ef04935031b431813d5fbb5075c22fa639e90fc7a08f5991a10c3`。该包带有 V0.50.0 验收快照。
3. 最后叠加 08 的 1.99 排查增量 ZIP，核同短号私有报告及根目录 SHA256SUMS 中本项目各项。全库其他作品在完整仓库中核验。打开 `docs/olympus/audit-199/index.html`、11 页 PDF 和 37 页签工作表。按[取证说明](../olympus/audit-199/)核对。增量选择应为 `no-runtime-change`。01–04 为已知故障，仍待处理。

00 追加工程档案、交接与工作表，03 追加报告网页及 PDF，08 追加增量、校验表和私有报告。未新建运行版，旧版、个人库存、静稳交班与指挥记录全部保留。

## 档案 1.98

**V0.50.0 主轴邻接 B 双舱。** 08 的四卷工程包为本版独立基包，同时保留 V0.49.0 与档案 1.95–1.97。先按同版恢复说明和发布校验报告逐卷核 SHA-256，按 .001 至 .004 的顺序二进制合并，校验 XZ 和解压后的 ZIP，核 ZIP 注释和 CRC 后解到空目录。六阶段包单独解压，核验 CHECKPOINTS.sha256、PHASES.md 和每个源码 ZIP。发布后验收增量按说明叠加到本版新副本。单项目包不含其他作品成品，完整 SHA256SUMS 在全仓库验证。

独立工程在 projects/astra 运行 npm ci --ignore-scripts，随后 node build-olympus.mjs，比较 assets/olympus/index.html 与 versions/v0.50.0/index.html。体验可直接打开 03 的独立 HTML。检查 Shift+Z、舱门、就地接管与 [六阶段](../olympus/zeus.md)。保留 [V0.49.0 回退入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.49.0/)。

运行包不含用户库存与个人进度。关闭同源旧页，先按 J 导出 V6，盖亚和医疗另按 Shift+J 静稳交班。Shift+Z 的记录页主动保存双份本机记录 olympus.command.050.A 和 olympus.command.050.Z，或导出 JSON。只读历史，不能恢复控制、授权或工单。两份记录在同一浏览器内，清理站点数据前导出。

## 档案 1.97

[宙斯与雅典娜三维评审](../olympus/zeus-050.md)独立运行。体验用 03 的三维 HTML，或打开同版图册。现役仍为 [V0.49.0](https://github.com/askio78/digital-universe/tree/v0.49.0)，没有新运行标签、个人存档迁移或全舰排查结论。

从 08 取回原始四卷，按恢复说明解出 3378ccf 工程 ZIP，在空目录展开一个副本。按顺序叠加 1.95 验收档案 3dbfdfd、[1.96 指挥权责](https://github.com/askio78/digital-universe/commit/9398443a598e12f82a76d4e654e7cbb22c50afa4) 与本次 1.97 评审 ZIP。保留所有原件。将同版增量恢复校验清单另存为 `Olympus-1.97.sha256`，在该副本根目录运行 `sha256sum -c Olympus-1.97.sha256`。全库 SHA256SUMS 还包含游鳞，完整仓库才使用全表。

打开 HANDOFF.md 与 CURRENT.md，确认先做 V0.50.0、完工后母舰收尾，再继续机务与子舰。核对[计划表](../olympus/Olympus-Plan-1.97.xlsx)第 15、24、25、26 页签与[复算说明](../../projects/astra/reviews/zeus-050/README.md)。旧版恢复使用单独副本。


## 档案 1.96

[宙斯与雅典娜职责及排期](../olympus/zeus.md)为设计归档。运行标签仍是 [V0.49.0](https://github.com/askio78/digital-universe/tree/v0.49.0)。从 08 在空目录取回运行提交 `3378ccf` 四卷，按原说明解压，再叠加 1.95 验收增量 `3dbfdfd`。保留原件，在该副本根目录合并 1.96 档案增量 ZIP。将 08 的同版「增量恢复校验清单」另存为 `Olympus-1.96.sha256`，在工程副本根目录执行 `sha256sum -c Olympus-1.96.sha256`，清单只覆盖本次改动。完整仓库另执行 `sha256sum -c SHA256SUMS`。

读同一副本的 [HANDOFF](../../HANDOFF.md) 与 [CURRENT](../../CURRENT.md)，核实档案 1.96、[第 24 页签](../olympus/Olympus-Plan-1.96.xlsx)、六阶段未施工、全舰指挥权归属和子舰前置顺序。退回 1.95 时使用保留的 1.95 副本。此次不迁移用户存档，无须重建母舰。

## V0.49.0 · 档案 1.95

从 08 取同一运行提交的四卷和恢复说明，在空目录顺序合并、解开 XZ 和 ZIP，验 SHA-256、文件清单与报告。或使用 [v0.49.0](https://github.com/askio78/digital-universe/tree/v0.49.0)。核对 [医疗手册](../../assets/olympus/Olympus-V049-Guide.pdf)、[计划表](../olympus/Olympus-V049-Plan.xlsx)和[全检输入](https://github.com/askio78/digital-universe/blob/main/docs/olympus/acceptance/history/v0.49.0.json)。正式标签固定运行代码。验收输入快照在后续档案提交，从 08 下载对应的验收增量 ZIP，覆盖到已解出工程的副本中即可补全档案。03 保留离线页、图册与两个模型。六阶段包供分段排查，完整恢复不依赖增量包。实际库存、用户个人交班与云端工程包分开。仅在无活动工单且人员静稳后保存，旧版还原请用独立浏览器存档。

## 档案 1.94 · 医疗与轮值评审恢复

独立体验取 03 的 med-049 网页或图册。在空目录还原 V0.48.0 完整包四卷（ff8f5e0），向副本叠加 1.94 评审增量 ZIP，核对 08 的同版校验报告。按[专项说明](../../projects/astra/reviews/med-049/README.md)离线复建。无新运行标签，不改任何个人存档。

## 档案 1.93 · V0.48.0 完整恢复

GitHub 标签 `v0.48.0`。云盘 08 保留全量包分卷、独立六阶段源码、恢复说明、SHA-256 和报告。校验同名各卷，按 .001 起顺序拼接为 .zip.xz，比对整包摘要。用 `xz -dk` 解外层，`unzip -t` 后解到空目录。内含原档，无需覆盖任何旧工程。在 projects/astra 运行 `npm ci --ignore-scripts`、`node build-olympus.mjs`，重建结果应逐字节匹配 assets/olympus/versions/v0.48.0/index.html。全库 SHA256SUMS 还含本工程以外的其他作品，专项包按实际收录路径核验。

03 有单文件体验、手册与模型。00 有工程档案和计划。舰内 Shift + J 到试住页，全员到站、无隔离且工单完结后主动保存交班。新开局五分钟内、派工扩编前可在同源浏览器读取。个人库存另用 J 导出。V6 及更早代均不被盖亚改写。回退用 v0.47.0。

## 档案 1.92 · 人机协作第二轮评审

只看模型可用 03 的独立离线页与图册。工程恢复在空目录依次解出 V0.47.0 四卷完整包、1.91 增量（e11cd1f）、本次 1.92 增量。先核每卷和增量包的校验值，再覆盖临时副本。按[本轮复算方法](../../projects/astra/reviews/crew-048/README.md)检查模型、入口和清单。私有校验报告存 08。旧网页、原始名单和运行存档继续保留。

## 档案 1.91 · 盖亚评审增量恢复

仅看方案，打开 03 的独立网页或图册。若恢复工程，先核 08 的 V0.47.0 完整工程包四卷及本次 1.91 评审增量 ZIP 与报告。把四卷按 001、002、003、004 二进制顺序拼成一个 .zip.xz，在空目录解出 1.90 基线（f8fefab）。先验证基线，再把增量包解到同一副本，允许覆盖副本内的同名清单与档案。勿覆盖现役工作树和唯一旧档。

按[专项方法](../../projects/astra/reviews/gaia-048/README.md)重建，逐文件比对报告和 SHA256SUMS 中属于本工程的项目。复查现役固定页、原入口和增量计划。评审未生成 V0.48.0 运行标签、船员存档或替换旧版。

## 档案 1.90 · V0.47.0 完整恢复

取标签 v0.47.0 或校验 08 对应报告里的完整工程包。用 `xz -dk` 解外层，`unzip -t` 检查 ZIP 后解到空目录。在 projects/astra 执行 `npm ci --ignore-scripts`、`node build-olympus.mjs`。比对 assets/olympus/index.html 与 versions/v0.47.0/index.html，再按[实装记录](../olympus/forge.md)复测。六段源码校验表位于阶段包内。

固定页同源共享库存。操作前 J 导出，另存 K1 和弧高。实采从 V5 或旧代新写 V6，旧版只读自身支持的代际。读档停机，复验 8 舰秒，到岗复通。持匣需先核对原封签。回退 v0.46.0 时用隔离来源，不混写。

## 档案 1.89 · 首件评审增量

GitHub 取本次评审提交。也可校验 08 内 1.88 的 V046–beedb71 完整工程包，解到空目录副本，再覆盖同一提交号的 1.89 评审增量 ZIP。先核报告摘要、ZIP 注释和 CRC，保留原包。按[重建说明](../../projects/astra/reviews/forge-047/README.md)复算和打包。只看图可直接从 03 下载独立 HTML。00 为交接与台账。无运行版和存档升级。

## 档案 1.88 · V0.46.0 完整恢复

GitHub 取 v0.46.0。08 的工程包为独立全量，先比对报告 SHA-256，使用 `xz -dk` 解外层、`unzip -t` 测试后解入空目录。在 projects/astra 运行 `npm ci --ignore-scripts` 和 `node build-olympus.mjs`。比较主入口、固定页 assets/olympus/versions/v0.46.0/index.html 及 03 离线版。06 末段源码为 da5c20b，阶段包解开后在 stages 内执行 `sha256sum -c CHECKPOINTS.sha256`。各阶段回退只用副本。

物资 J 先导出。网页固定页共用源。V5 优先，首次矿箱封签或 W06 拆芯写新键。实采读档锁止，排障后复验 8 秒并人工复通。回退 V0.45.0 时使用独立浏览器资料和原 V4 或更早的兼容档，禁止把两代相加。由 V1 发起跨环配送会建立 V4。W06、B1、HAD 和 P-01 沿用已建立的最高代。

## 档案 1.87 · 全舰扩建与接口规划

仅规划与评审。保留全部旧版、V0.45.0 完整工程、六阶段和 1.86 评审原件。本次增量以 v0.45.0 为起点，已经包含 1.86 评审。恢复只需 08 的 V0.45.0 完整工程和 1.87 累计增量。按同目录报告核两个文件及内层 ZIP 的大小和 SHA-256，在空目录先解压完整工程，再按原路径覆盖增量。不要逆序叠加旧评审。GitHub 可直接取本次档案提交。

按[重建说明](../../projects/astra/reviews/expansion-046/README.md)复算并重建规划页。母舰沿用 1.85 的运行入口与验收快照，旧评审模型须保持可用。仓库全量可用 `sha256sum -c SHA256SUMS`。项目包仅对清单中包含的文件核验。00 保存规则、台账、档案和日志，03 保存独立三维页、总图与图册，08 保存累计增量和校验报告。

## 档案 1.86 · 得墨忒耳独立评审

保留 1.85 完整工程、六阶段和全部旧版。GitHub 可按本次档案提交取回。离线先按 08 报告核验 V0.45.0 完整工程包和 1.86 评审增量 ZIP，在空目录解压基包，再覆盖增量。按锁文件恢复依赖，执行[专项复算和重建](../../projects/astra/reviews/demeter-046/README.md)，对照同版摘要。00 保存文档、总表与交接，03 保存独立网页、四视图和九页图册，08 保存增量与私有报告。无新运行标签。

## 档案 1.85 · V0.45.0 完整恢复

GitHub 取 v0.45.0。离线在 08 校验完整工程包的 SHA-256，xz -dk 解开外层，再 unzip -t 及解压到空目录。按锁文件安装依赖，执行 node build-olympus.mjs，与 assets/olympus/versions/v0.45.0/index.html 逐字节比较。六阶段包解开后在 stages 下执行 sha256sum -c CHECKPOINTS.sha256。03 保存模型、离线网页、操作手册及实景，00 保存工程文档，08 另存核验报告。旧包及 1.84 评审版保留。

旧代只读留存。V4 优先，禁止把各代余额相加。回退旧版前从物资面板导出当前库存，留存独立 JSON。旧版不读取 V4。脚本 acceptance/flowRelease.py 只用隔离测试库存。

[资产目录](README.md) · [开发记录](LOG.md)

## 分工

| 位置 | 保存内容 | 更新方式 |
|---|---|---|
| 开发工作区 | 正在开发的源码、依赖、最近两个已核验的可恢复工程包 | 完成发布校验后按需轮换 |
| GitHub | 源码、锁文件、许可、在线体验、发布资源、工程记录 | 每次发布提交并核对远端 main |
| Google Drive | 版本工程包、离线网页、模型、工程档案、高清母版 | 每版新增，核对文件夹与 SHA-256，保留旧版 |

这些是维护约定。没有后台同步、定时任务或自动删除。网页库存、K1 个人方案和母港弧底按各自存档机制保留。请导出库存与 K1 配置 JSON，另记 C 的弧底档位，不随代码或 GLB 自动归档。

## 三个执行等级

自档案 1.82 起按实际工作内容分级。范围变化时补齐相应检查。优先比对提交、索引和校验值，复用已有模型、路线、脚本和完好备份，避免为恢复上下文重读整卷历史。

| 等级 | 必读与工作范围 | 留档和验收 |
|---|---|---|
| 1 日常讨论 | 同一提交的交接、当前状态。涉及具体设定再点查对应决定和原始记录 | 纯讨论不重建、不发布、不复制大包。获确认的规则和设定一旦落档，更新索引、日志和增量备份 |
| 2 三维方案评审 | 加读相关设计、接口与现役模型，复用同一坐标和实装数据，核查净距、运动、通行与保留空间 | 独立可旋转稿、专项复算、限制与待确认项，更新档案和日志，备份评审资料与可恢复增量。保持运行标签和个人存档。舰长确认后方可转入施工 |
| 3 正式版本施工 | 核对工作区、发布基线与恢复点，执行云端体检和分阶段提交。按[增量验收规则](../olympus/acceptance/README.md)核变化及关联，正式版合并各阶段，加核心安全、无传送往返、离岗与实际浏览器。风险触发或每五版全检 | 更新建造计划、日志、档案与交接。保留旧版，验证 GitHub 标签、固定体验和主入口。按 00 / 03 / 08 追加云盘文档、资源、完整工程包、六阶段源码包与报告，核对目录、字节数及 SHA-256，空目录恢复重建和复验 |

同一任务按所涉及的最高等级验收。仅在相同输入和检查范围内复用结果。重要构建遵守下方体检要求。未完成的同步或验证单列状态，不得标为已交付。

## 交接维护

新会话获准施工后默认按[第二轮执行说明](../olympus/acceptance/execution.md)预览同一选测范围，优先验证新功能和相关接口，再并行回归。新增测试纳入原清单或逐项补验。跨工作树共用本轮计时目录，日志、缓存与凭据留在仓库外。发布前在完整副本核对原计划、实际结果及待判定项，漏项即停。可在逐件回读时按序校验和解压已核分卷，收齐、核对全包、双端空目录恢复复测后才算完成。

新会话先读 main 最新提交的 [HANDOFF](../../HANDOFF.md) 和同一提交的 [CURRENT](../../CURRENT.md)。前者只写项目目标和入口，后者只留运行版本与提交、档案修订、已交付范围、下一步和授权边界。当前状态有变化就**替换**摘要，旧进度随提交和[日志](LOG.md)留存。避免将操作教程和历版表格再堆回入口。

| 发生的变化 | 写到哪里 | 核对什么 |
|---|---|---|
| 方案获批或变更 | [DECISIONS](../../DECISIONS.md) 对应小节和专项档案 | 标明适用范围、原意、被取代的做法、仍待验证的部分。预留不能计入已建 |
| 进度、评审或发布 | CURRENT、[工程档案](../olympus/README.md)、日志及相关索引 | 运行版本取正式标签，档案修订单计。评审通过后才启动相应施工 |
| 版本回看 | 对应 Git 标签、固定网页和版本工程包 | 历史资料保留原时点说法。[V0.43.0 长交接稿](../olympus/archive/HANDOFF-v0.43.0.md)含旧入口和分项提交表 |

日常开发默认优先使用轻量工作区。先核对工作树的提交和本地改动，复用匹配的副本。若已有工作与 main 不同，先看相关差异，保留在途修改。缺少轻量工作区时，按[独立工作树说明](../olympus/maintenance-220.md)从已核对的提交创建。正式验收、发布与备份用完整副本，按原级别执行。

只问进度时无需遍历源码和云盘。要按主题取一节，可用 GitHub 的标题目录或在根目录执行 `git grep -n "^## " -- DECISIONS.md` 查行号，再读该标题到下一标题之前的内容。涉及施工先核对工作区、相关接口和[建造原则](../../projects/astra/olympus/AGENTS.md)。如有更新，用 `git log -1 -- CURRENT.md` 定位摘要提交，再查该提交之后与本次任务有关的差异。不要把本地未提交内容当作已发布版本。发现冲突时，以舰长最新确认判定设计方向，以发布标签及复验记录判定可用功能。

**交接复查**　从没有聊天记录的副本中只读两份短文，确认能说出现役、待审范围和暂停位置。抽查一个主题能否找到原始记录和现有实现。核对相对链接、版本和恢复包，日志登记影响与复验。正式运行版执行发布体检、相应范围验收与独立恢复。

## 重要版本发布前的云端体检

2026-12-24 起，每次重要版本发布前手动体检一次。重要版本包括正式运行版和需要集中构建、渲染、打包的较大更新。开发开始时和发布前使用的环境若已改变，以发布前的实测为准。这是发布检查项，不设置后台任务。

1. 核对当前云端实例可用内存。优先读取 cgroup v2 的 `memory.max`、`memory.current`、`memory.peak`、`memory.events` 和 `cpu.max`，同时记录工作区剩余磁盘和交换空间。当前占用包含缓存，累计峰值不代表本版本独占。环境未提供的字段记为未知。
2. 核对 Node、构建工具、浏览器与 WebGL 2。记录硬件加速或软件渲染，在同一隔离环境试开代表场景。渲染前建议保留 4 GiB 以上磁盘空间，另计工程包、临时解压、导出与回退副本的实际尺寸。
3. 构建、渲染和试跑完成后复查内存峰值、内存耗尽或强制终止事件及磁盘。若出现异常，先降低并发、拆分重试或保留检查点，确认构建和备份均可恢复后再发布。禁止为体检清除历史版、独有素材、个人配置或存档。
4. 将时间、基线、主要读数、异常、处理结果和发布结论记入开发日志与校验报告。在最新版计划表的「发布与恢复」中登记。机器标识、私有路径与云盘地址留在私有报告。

## 云盘归档

按舰长 2026-12-26 的项目安排，奥林匹斯号评审和发布所需的工程档案、展示资料、备份包与校验报告可直接上传到舰长本人独享的原 Google Drive 目录，无需逐次确认。00 存档案与日志，03 存评审图册、三维页等展示资料，08 存版本包及私有校验报告。

上传前核对原目录与独享状态。按版本和提交短号追加文件，保留全部旧版。中断续传先查已有同名文件，校验一致则复用。上传后核对目录、大小、SHA-256 和权限，回读比较，验证版本包可恢复。若目录归属或访问范围改变，先排查并保留本地副本。此安排不涉及外部分享、删除、覆盖旧档或批准施工。

## 发布和清理

1. 正式发布从仓库根目录核工作区、Git 与校验表。用 `python3 -B projects/astra/olympus/acceptance/plan.py --release v0.45.0 --json` 选测，替换为目标版本，按实际风险补充参数。记录发布代码提交号，用它生成工程包。新增素材登记来源、依赖和许可。大型原始渲染帧、缓存和重复 ZIP 不提交 Git。
2. 奥林匹斯工程包沿用以下范围。命令从当前提交导出，使用新文件名。全库历史另由 Git 保存。游鳞的 Blender、正片和工程不在这个包中。
3. 云盘采用「日期_作品_内容_版本_提交短号.扩展名」。记录大小、目录与 SHA-256。若校验失败、备份缺失或来源不清，保留本地副本。仅在验证后轮换历史压缩包的本机副本。
4. 清理仅针对已确认的中间产物和重复副本。保留原始素材、手工工程、依赖、存档、授权与独有文件。渲染前检查磁盘，建议有 4 GiB 以上余量。不得用压缩视频替代独有的原始图片。
5. 目录、日志和恢复规则单独同步至 00，私有校验报告放在 08。不要将私人存档或云盘访问链接提交到公开仓库。

```bash
set -e
git status --short
git fsck --full --no-dangling
sha256sum -c SHA256SUMS --quiet
# 增量版执行选中的测试和现场检查。仅完整验收执行下方全套循环
# for testfile in projects/astra/olympus/*.test.js; do node "$testfile"; done
```

```bash
set -e
zipfile="../Olympus-$(git rev-parse --short HEAD).zip"
test ! -e "$zipfile"
git archive --format=zip -0 -o "$zipfile" HEAD projects/astra assets/astra assets/olympus docs/olympus docs/library LICENSE LICENSE-ASSETS.md README.md index.html AGENTS.md HANDOFF.md CURRENT.md DECISIONS.md SHA256SUMS projects/youlin/licenses
unzip -tq "$zipfile"
sha256sum "$zipfile"
```

## 从空环境恢复

- **体验**　打开对应版本的 HTML。GLB 是静态导出，不包含飞行、操作与库存逻辑。
- **完整复原**　从 GitHub 克隆到新目录，切到指定提交，例如 `git switch --detach v0.44.0`。旧版本的项目说明随该提交恢复，最新资产目录在 main。用 `sha256sum -c SHA256SUMS` 校验发布文件。
- **离线快照**　在云盘 08 找到相同版本和提交号的 ZIP，比对 SHA-256 后解压到新目录。先用 `unzip -tq` 检查内部文件。工程包不含 Git 历史或已安装依赖。历版附件范围以同版清单为准。2.20 同时纳入根目录入口和仓库校验表。其他作品的大型素材仍在完整仓库内。单独验奥林匹斯工程包请用同版工程文件清单，全库校验表在完整仓库使用。
- **重建网页**　使用 Node.js 24，在 `projects/astra` 执行 `npm ci` 和 `node build-olympus.mjs`。然后按该次验收范围复测，完整验收运行上方全部测试。完整复原时核对 #aboard、#crewRoutes、#walk/ship0、#walk/P01-out、#hangars、#hangarFront、#hangarCargo、#hangarWalk、#dock、#portC、#portWalk、#supply 与 #surface。导出 GLB 需要在网页中操作。
- **重绘游鳞**　依照[游鳞构建指南](../../projects/youlin/README.md)使用 movie.mjs、score.py 和 encode.sh。完整重绘需预留约 2 GB 临时空间。不同渲染环境可能产生像素差异。

## 档案 1.84 · 洁污分流与旋转接口三维评审

**现役 [V0.44.0](../olympus/poseidon.md)，待审 [V0.45.0](../olympus/flow-045.md)。** 沿用 `v0.44.0` 完整基线 `72ca795`。本次为第二级独立评审，前一档案为 1.83（`b191e35`）。不打 `v0.45.0` 标签，不迁移个人存档，不计入五版全检周期。

1. 只看方案可用[独立三维页](https://askio78.github.io/digital-universe/docs/olympus/flow-045.html#joint)，或打开 03 中同一短号的 HTML、四视图和九页图册。00 追加档案、计划表和静态复算数据。旧版、原备份和全部发布入口保留。
2. 恢复源码可直接取 GitHub 同一档案提交。离线从 08 取 V0.44.0 完整工程包和档案 1.84 的累计增量 ZIP、私有校验报告。核验两包的 SHA-256、ZIP 注释提交号和 CRC。先按下方 V0.44.0 方法解开完整包到**空目录**，再将增量按原路径覆盖到该副本。已含 1.83，不再叠加旧增量。不得覆盖工作区或个人库存、弧高、K1 配置。
3. 按[评审源码说明](../../projects/astra/reviews/flow-045/README.md)复算并重建。按根目录 `SHA256SUMS` 比对工程包内相关成品，全库的其他作品仅在完整仓库核对。`python3 -B projects/astra/olympus/acceptance/plan.py --json` 应返回 `no-runtime-change`。旧版运行页及固定入口应与 V0.44.0 完整基线逐字节一致。确认后才进入正式施工。

## 档案 1.83 · 增量验收与恢复

[模块依赖表](../olympus/acceptance/modules.md) · [历史记录与留档](../olympus/acceptance/history.md) · [范围和工具](../olympus/acceptance/README.md)

- V0.44.0 是完整基线。从 V0.45.0 开始，阶段按影响范围复测，正式版要合并全部阶段，完成核心安全、成品与恢复。共享系统、重大结构、里程碑及影响不明立即全检。每五个正式运行版全检，首次为 V0.49.0。旧版下方各节保留各自发布时的复验步骤。
- 本次按确认的规则更新留档。00 追加修订文档和历史快照。08 追加从 `72ca795` 至本次档案提交的增量 ZIP（含工具及全部修订文件）和私有校验报告。03 无资源变化，原包、旧文件与运行标签保留。正式运行版继续执行上表第三级备份。
- 从 GitHub 直接取档案提交即可。离线恢复时先在新目录按下节解开 V0.44.0 完整工程包，再在**该副本**内按原路径展开档案 1.83 增量 ZIP。核对 08 同提交报告的 SHA-256、ZIP 注释提交号、文件清单与字节。运行 `python3 -B projects/astra/olympus/acceptance/test_plan.py` 和 `python3 -B projects/astra/olympus/acceptance/plan.py`，预期无运行输入差异。纯档案恢复无需重新构建全舰。
- 选测脚本只出计划。发布前核对实际测试与复用来源，备份通过后再登记验收记录。用增量归档补记验收结论，保留原运行标签。缺件、哈希不符或恢复失败时保留原副本，补齐后重新核验。

## 波塞冬固定试验管与库存恢复

V0.44.0 · 档案 1.82。工程包和六阶段包均以正式提交短号查找。旧运行版是 v0.43.0（7e73cd8），原评审稿为 1.81（23c1b35）。原方案和旧入口保留在各自版本中。使用第三级完整验收。

1. 核对标签、08 同提交工程包与私有校验报告。空目录解压后，按上文离线重建。完整工程包包括所有奥林匹斯版本页及档案。六阶段包用于逐步核对源码和日志，先核验 CHECKPOINTS.sha256，再逐一检查 ZIP 的提交注释、文件和 CRC。只在新的独立目录解压。前五阶段是施工过程，体验以正式工程包为准。
2. 核对网页、主入口与固定页的 SHA-256。实装用当前 [P-01 记录](../olympus/poseidon.md)、[实装数表](../../projects/astra/olympus/acceptance/pilot-clearances.json)和[处置手册](../../assets/olympus/Olympus-V044-Guide.pdf)，原稿用[第 10 页签](../olympus/Olympus-V044-Plan.xlsx)。正式结果见第 11 页签。整舰 GLB 含 112 点、14 支路、泵组、封帽和隔离断口，排除库存与流向示踪。母港 GLB 仅保留 24 m 母港及其设施、三舰。
3. 切版前停妥设备，在 J 物资另存个人库存，导出 K1，记录弧底。P-01 核验 JSON 仅供查账。V3 优先于 V2、V1。首次实采试压或其他固定管操作单独写 olympus.water.v3。V1、V2 旧键保留，旧版无法读回新工单。实采泵送与箱运须二次确认。重载后核对最近快照，双端隔离复验合格后人工复通。关闭其他写入页。冲突先各自导出，到独立环境复查，禁止清空、相加或覆盖原档。回退 0.43 使用升级前的 V2 或 V1，回到 0.44 使用与版本相配的原始 V3。
4. 完整复验 V0.44.0 时执行以下 Node 测试和各专项。需 C++ 编译器、Python 3、NumPy、Playwright 与 Chromium。CHROMIUM 环境变量可指定浏览器。对照原稿和实装时不要带 --record。检查 110 处默认位置、2 个选装点，船员出舱换舷、两端 V 键、离岗与收起面板、抽换保位、实采 4 kg 泵送和 B1 另发 2 kg、单次签收与旧键保留。核对七类故障、三档母港、16 条直出、两代几何和 X02 断口。

```bash
set -e
for testfile in projects/astra/olympus/*.test.js; do node "$testfile"; done
cmp assets/olympus/index.html assets/olympus/versions/v0.44.0/index.html
node projects/astra/olympus/acceptance/egress.mjs
python3 -B projects/astra/reviews/hades-043/audit.py
python3 -B projects/astra/reviews/hades-043/audit.py --live
python3 -B projects/astra/reviews/poseidon-044/audit.py
python3 -B projects/astra/olympus/acceptance/pilotClearance.py
python3 -B projects/astra/olympus/acceptance/walk.py --operations
python3 -B projects/astra/olympus/acceptance/pilotRelease.py
```

## 档案 1.81 · 波塞冬三维评审

只更新[独立评审页](https://askio78.github.io/digital-universe/docs/olympus/poseidon-044.html#branch)、[图册](../olympus/poseidon-044.pdf)、[计划表](../olympus/Olympus-Plan-1.81.xlsx)及相关档案。现役为 V0.43.0。未改动运行入口、库存、通道、固定版本或标签。评审前的最新交接为 1.80（9d0d1e0）。

- 在线查看 main 的 [CURRENT](../../CURRENT.md) 和[方案说明](../olympus/poseidon-044.md)。回看原交接请在独立目录使用 9d0d1e0。
- 离线先按 08 私有校验记录核验压缩包和 SHA-256。在全新目录先解开 V0.43.0 完整工程包（7e73cd8），再解开档案 1.81 累计增量包。允许替换新目录的同路径副本。增量已含 1.80，无需叠加旧档案包。个人库存、K1 和弧高另存。08 附校验记录，00 分件存档，03 单独存放三维网页、图册和四视图。
- 按[复算步骤](../../projects/astra/reviews/poseidon-044/README.md)重建。全库 SHA256SUMS 含其他作品，完整核验须在全仓库执行。离线恢复以私有报告的清单为准。

## 档案 1.80 · 快速交接

本次只整理 Markdown。运行基线是 V0.43.0 的 7e73cd8，保留 V0.36.0 至 V0.43.0 固定入口。要回到原发布版，用旧标签或原工程包。恢复最新交接时不要用旧标签覆盖 main 上的新档案。

- **在线**　[根目录入口](https://github.com/askio78/digital-universe/blob/main/HANDOFF.md) → [当前状态](../../CURRENT.md)。按任务跳到[设计决定](../../DECISIONS.md)。
- **离线**　先按 08 校验记录核对 V0.43.0 基包和档案 1.80 增量包的提交、大小与 SHA-256。两包先分别执行 `unzip -tq`。在同一新空目录依次解开基包和增量包，允许后者替换副本中的同路径文档。原包、在用工作区和个人存档保持原样。然后从根目录 HANDOFF.md 继续，无需叠加 1.77 或 1.78。
- **复原检查**　对照 08 校验记录核对增量文件。根目录须含 AGENTS、HANDOFF、CURRENT、DECISIONS 四个 Markdown 文件，旧长稿在 docs/olympus/archive。检查现役 HTML 仍与 v0.43.0 固定页一致。此次无需重传 03 已校验的网页与模型。
- **备份记录**　V0.43.0 原报告保留 12 月 24 日签发时的状态。12 月 25 日工程 ZIP、六阶段源码包及原报告已补齐并核验。08 的档案 1.80 增量包仅含文档，配合该基包恢复。

## V0.43.0 哈迪斯实装与分代库存

- **代码与工程包**　正式标签 v0.43.0。回到施工前时用档案 1.78 的 fe5ffb2 或旧版标签 v0.42.0。使用新目录。08 保存完整 ZIP、六个分项源码快照合包和私有核验报告。按报告验大小和 SHA-256，再验 ZIP。分项包解开后，在 stages 目录运行 `sha256sum -c CHECKPOINTS.sha256`。中间检查点用来查源码与当时的日志。恢复发行版请使用完整工程包或标签。
- **网页与资料**　00 保存目录、日志、交接、工程档案、规范、建造计划和运行说明。03 保存单页、两份静态 GLB、六页手册和实景图包。按提交短号配套取用，不替换旧版。重建后同 `assets/olympus/versions/v0.43.0/index.html` 比对字节。浏览器导出 GLB 会写入导出时的场景状态。
- **个人进度**　切版前先完成在途动作，关闭并行写入的页面，用 J 物资导出完整库存，另导出 K1 并记弧高。接收台 JSON 供查账，不能代替库存。新版优先读取 `olympus.water.v2`，首次实采侧取须二次确认，另存 V2 并留下原 V1。中断后核对最近一笔完整快照的箱号、位置和质量，解除故障后人工复通。演练、检修自检和试载开关只在当前会话有效。离线文件和在线网页可能使用不同存储空间。
- **回退**　旧版只识别 V1。切到独立浏览器配置或另一来源，导入升级前的 V1。旧版无法恢复新转交，不合并两代数据。回新版时恢复相配的一份 V2 并核对库存。存储异常或两页状态冲突先导出、留存错误提示与时间，再在独立空白环境验证。禁止用清空存储排障。
- **验收**　[现场手册](../../assets/olympus/Olympus-V043-Guide.pdf)和[实装复测](../olympus/hades.md#复测与源文件)对应 88 个测试文件及 15 组浏览器场景。实走 110 处和 2 个选装位、21 区撤离、双井及下层待援。演练验四座补发与 20 kg 守恒，实采另验 2 kg 在轨断点和唯一锁位。独立跑撤离矩阵与原评审、实装几何复算。保留 1.78 独立网页和图册。

## 档案 1.78 · 哈迪斯三维评审

本次仅交付[评审页](https://askio78.github.io/digital-universe/docs/olympus/hades-043.html)、[图册](../olympus/hades-043.pdf)、[计划表](../olympus/Olympus-Plan-1.78.xlsx)和档案。现役保持 v0.42.0。独立网页可直接打开，不更新现役入口、不增设运行版标签。

完整恢复可取对应 Git 提交。离线恢复使用新目录，先解压核过哈希的 V0.42.0 基包，按顺序覆盖档案 1.77（4d90ef0）和 1.78 的增量包。已有 1.77 完整工程包时只需覆盖 1.78。按私有校验报告核对文件，保留原始压缩包。全库 SHA256SUMS 中还包含其他作品，完整校验须在全库执行。单独恢复评审页可用 03 的 HTML，无需依赖目录。按[复算说明](../../projects/astra/reviews/hades-043/README.md)重建和比对尺寸。正式施工须另取舰长确认。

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
