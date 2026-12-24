# 奥林匹斯号 · V0.40.0 舰腹母港 C 单泊位安全工程

> **最高原则，自 V0.39.0 开始适用**　建造一艘完整、可生活和远航的母舰。关闭快捷传送，用同一名舰员经气闸自由出入，沿实体路线往返每个已开放功能区。人员离开、切换镜头或关闭面板后，各系统继续按舰上时间和安全联锁运行。后续所有施工均须按[全舰设计规范](docs/olympus/design-standard.md)验收。

[V0.40.0 · 01 泊位安全台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#berth01) · [从 L01 去现场](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#walk/safety01) · [三维人员通路](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#crewRoutes) · [五页图解](assets/olympus/Olympus-V040-Guide.pdf) · [试验说明](docs/olympus/berth-01.md) · [在线建造计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule) · [计划、通路与试载表](docs/olympus/Olympus-V040-Plan.xlsx)

2026-12-24　基线 [v0.39.0](https://github.com/askio78/digital-universe/tree/v0.39.0)（fb04bde）。舰长批准先在中央 01 远征探索舰执行单泊位安全工程，保留 B1 原线和改装余量。运行源码提交 f8cd30c。正式快照使用 [v0.40.0](https://github.com/askio78/digital-universe/tree/v0.40.0)。下次先核对远端 main、新旧标签、本地工作区和可恢复工程包，保留未发布改动。

## 本版从 01 泊位验收

- [现场入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#walk/safety01) 从 L01 出发，按 K 乘 L03 经弧顶接驳厅到中央泊位。向舰尾步行约 14 m 按 E。总装中可进[三维安全台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#berth01)，通过「去现场」从原处引路。已有作业留在同一页，切勿用重开链接代替通行。
- 标准试载 1 600 kN，居中前后锁各 800 kN。先关双闸、回收廊气并保压，收廊、交接载荷、释放双锁，再冷移 46 m。回接须对中、双锁承载、伸廊、复压检漏后开闸。接收舱及登舰梯有人、主机热态、气闸或信使号作业时调度受限。模拟异常可在停稳时选择。故障后排除并手动继续，中止离泊先暂停。
- 18、24、30 m 三档均验证，默认 24 m。冷移通道预留净距 7 m，停靠时预测喷流与 R02 相交，终点净距依次为 24.02、18.02、12.02 m。全程冷态，参数为游戏试验设定。02、03 保留原调度，未套用 01 试载。大屏、外部面板、航路限制和 GLB 读取同一组机械状态。
- 任务在同一活动会话中继续。20 kg 实采链中的 B1 运箱在 01 暂停时继续，回接中 LC-01 唯一签收 2 kg。保留改装接口、短颈检修层及现役密封货道。试载、故障与动作记录均不写入个人库存。

## 从同一名舰员开始

- 从 [L01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#aboard) 进入，N 搜索，K 沿线走和换乘，WASD 接手，M 地图。E 确认气闸泄压或复压，舱外 T 选舷、R 辅助返航。先选 [左舷出舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#walk/P01-out)，再去 [01 接收舱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#walk/ship0) 或 [B1 接收窗](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#walk/B1)。这些链接从主轴开始，作业中请留在原页用 N 选站。
- 共 10 分区、98 处。标准冷态、船艇回接时默认开放 96 处，K1 腹挂 KB1、KB2 在装配后另验。危险区开放到安全观察窗或操作台。39 个舱室剖视画面可从原地引路。旧版看样入口和站点直达不计通行验收。
- 两舷四处人员操作位对应两间通高机务间。M02 与 LC-01 现场可查 B1。舰况显示时间、双闸压力、机务、巡检、航次与存量。换舱、出舱、切换镜头或收起面板后系统继续工作。暂停、断电、待确认和安全联锁仍生效。隐藏、休眠、关页期间不累计离线产量。
- 沿用 [V0.38.0 双舷图解手册](assets/olympus/Olympus-V038-Guide.pdf) 的飞行和库位操作。交接时先读[设计规范](docs/olympus/design-standard.md)，查[现役通路清单](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#directory)及[各阶段前置条件](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule)。

## 旧版验收入口

[V0.39.0 全舰通行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#aboard) · [通行图解](assets/olympus/Olympus-V039-Guide.pdf) · [上版计划表](docs/olympus/Olympus-V039-Plan.xlsx)

[舰尾看双舷 B 与舰腹 C](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarFront) · [双舷机库](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangars) · [右舷主梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarWalk) · [信使号登艇](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#dock) · [货运剖视](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarCargo) · [全舰规划](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#shipPlan)

[舰腹母港 C](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portC) · [双侧短颈与 B1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portNeck) · [L03 登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portWalk) · [V0.37.0 单库原版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#dock) · [V0.36.0 原始评审](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.36.0/#harbourLoop)

## 先读这些

[建造原则](projects/astra/olympus/AGENTS.md) · [双舷施工、操作和回退](docs/olympus/twin-hangars.md) · [母港 C 施工记录](docs/olympus/port-c.md) · [工程档案](docs/olympus/README.md) · [建造计划](docs/olympus/roadmap.html) · [命名册](docs/olympus/naming.html) · [资产目录](docs/library/README.md) · [开发记录](docs/library/LOG.md) · [恢复方法](docs/library/RECOVERY.md)

仓库为 [askio78/digital-universe](https://github.com/askio78/digital-universe)。星渊号是技术原型，奥林匹斯号是 680 米级深空潜航母舰，长期目标是自足跨星系探索。赫菲斯托斯工坊负责装配和改装。工业风，桌面优先，按 4 GB 显存留余量。优先查已建接口与测试，避免重复开发或整份读取打包 HTML。新布局先交可旋转规划，重大变更按舰长确认的范围施工。实体通路、小地图、全舰三维规划、剖视、GLB 与实景一起验收。

## 已确认并实施的布局

- 上置双舷选用总体 B。每座长 108、宽 32、高 29 米，中心 X=316、Y=35、Z=±58。左舷 HL 为 +Z，右舷 HR 为 −Z。每舷四列两层，01–04 下层、05–08 上层。每侧一个通高工位，用于整备、救援和清洁演练。当前可运行的 EX-01 信使号只有一艘，初始停在 HR-01。V0.33 的 24 艘和 D01、D02 配对标记属于历史方案。
- 原左舷 D01 单泊位已退役。主轴 X=324.5 的主梯和 X=303.4 的备用梯均可前往两层。起降、货运、人员分路。停稳断电后，经双舷货梯和共用接收井接入 LC-01，低温仓、工蚁、检疫、加工、K01、R02 和回箱流程沿用原设备。保留 L02 与 O1。EX-01 腹部 D-01 无人机舱也保留。D01 前缀的历史静态单元文件仍可打开。
- 舰腹 C 是连续的中空弧框，短颈接上拱，双肩承侧舰，下弧汇入中央泊位，中孔贯通。原始草图中的 30° 侧倾已取消。01 远征探索舰 120 米居中，02 左舷行星登陆舰 105 米、03 右舷工程资源舰 110 米均水平。保留两侧双梁与独立登舰廊。禁止把历史示意直接套回现役模型。弧底相对最初草案默认上抬 24 米，仍可换 18、24、30 米三档。三舰可收廊、解锁、下移 46 米并回接，接收舱开放。
- 保留 M02 → LC-01 的 B1 密封箱回运轨道。短颈用两组承力架跨过原线，检修层、加强筋和快拆接口都在。主轴 X=318 右舷乘 L03，沿弧轨到三座泊位。K1 腹挂的 B1、B2 属于独立编号。默认 TK-01、FR-02 在 A1、A2，腹挂留空。DK-04 改为任务选装，原锁座、封盖、工坊模型和改装能力保留。旧配置带平台时先提示中孔遮挡，不静默替换。TK-01 与 FR-02 腹挂沿用 7.5 米偏置座。

## V0.40.0 施工与复验

| 阶段 | Git 提交或版本 | 检查点 |
|---|---|---|
| 1 | 258647d | 全行程包围盒、两级支点反力、双喷口和 B1 边界 |
| 2 | 2dea77e | 统一联锁、故障制动、243 个离泊中止点 |
| 3 | f1415b5 | 前后锁脚、五节廊、双闸、现场大屏及第 98 个目的地 |
| 4 | cdd88f2 | 冷移、双锁与预测三视角，共用安全台 |
| 5 | f8cd30c | 三档实走、B1 实采签收、整舰回归及导出 |
| 6 | v0.40.0 | 档案、试载表、手册、版本备份。阶段提交见发布校验记录 |

## V0.39.0 施工与复验

| 阶段 | Git 提交或版本 | 检查点 |
|---|---|---|
| 1 | 79aecec | 工程档案、规范、建造细则和交接单共用最高原则 |
| 2 | cff169f | 舰上计时独立于镜头，两台总仓巡检工蚁离岗继续并保留记录 |
| 3 | 7291bf5 | 分层通路、换乘、离泊联锁、三档弧高与 EX-01 位置更新 |
| 4 | a74311f | 舰内导航、全舰三维人员通路、剖视引路和 GLB 位置信息 |
| 5 | 41773da | 现场机务、B1、95＋2 处通行、跨舷回库和实采验收脚本 |
| 6 | v0.39.0 | 档案、计划、图解、发布物与独立恢复。阶段提交见开发日志 |

同一人从 L01 走完 95 处再返回，另装两处 K1 腹挂。三档母港可登三舰接收舱并返回。实艇从 HR-01 飞到 HL-08，沿左舷上层下艇后返回原住舱。M01 现场派航后可到 M02 等待入库，20 kg 分为 4 kg 留冰、15 kg 净水、1 kg 残料。三舱各取水 5 kg，本批 B1 暂停和恢复后只签收一箱 2 kg。

## V0.38.0 基线与存档

| 阶段 | Git 提交 | 检查点 |
|---|---|---|
| 1 | 1cb5381 | 主轴通行、气闸与主机互锁、库存冲突、F2 和计时 |
| 2 | 27807d6 | 分离 LC-01 物流区、DK-04 任务选装 |
| 3 | 9ec7835 | HR-01 实艇、两路人员交通与首次回收 |
| 4 | f5930a5 | HL-01 跨舷备降、故障调度和隔离 |
| 5 | 1b4e110 | 双舷卸料、旧 D01 退役、实采与回运 |
| 6 | 91a36ed | 16＋2 全部启用、四类机务操作、联动图纸与导出 |

固定版本网页共享同一站点存储。切版前用 J 面板导出个人库存，另存 K1 方案，记下弧底上抬档位。不要让旧页与新版同时写入，回退时只恢复同一时期的一份快照。库存 `olympus.water.v1`、配置 `astra-680/k1` 和弧底 `olympus.harbour.c.v1` 沿用原格式。调度、演练、人员位置、巡检和子舰位移仅保留在当次会话。新页支持 Web Locks 时会排队检查冲突，旧页不能随之升级。

## 下一步

[开发计划与复测表](docs/olympus/Olympus-V040-Plan.xlsx) 按条件排期。建议 V0.41 先评审供能与散热，V0.42 再验证舱压与应急退路，之后接入下舷工业、资源、维修、生态、医务、子舰与远航。后续版本仍属提案，大型布局须先确认。

1. 01 当前仅验证冷态动作、准静态试载、局部压差与几何净空。先确认质量、动态载荷、功率与热流边界，再评审扩展。三舰尚无独立驾驶、任务结算或完整生命支持。
2. 双舷的机务演练不模拟真实灭火、损伤和检疫处置。多艇并行、增加实艇和扩至 24＋2 均待单独评审。保留下舷工业和舰背扩展空间。
3. 哈迪斯 X02 的 A、C 与母港空间冲突。B 只通过初筛，须按双舷现状复核再定址。波塞冬 M02 至 LC-01 试验管只在规划中，未通液。不得与 B1 重复扣料。

## 构建与交付

源码在 `projects/astra/olympus`。Node.js 24，在 `projects/astra` 执行 `npm ci` 和 `node build-olympus.mjs`。从仓库根目录执行 `for t in projects/astra/olympus/*.test.js; do node "$t" || exit 1; done`。本版 75 个测试文件。Python Playwright 和 Chromium 就绪后执行 `python3 -B projects/astra/olympus/acceptance/walk.py --operations`。用 WebGL 2 浏览器检查上面的入口、三档 01 冷移与故障恢复、实采 20 kg、B1、人员往返和 GLB 导出。回归须使用隔离存档。

每次改动前保存可回退基线，分项提交并写日志。发布按 [恢复方法](docs/library/RECOVERY.md) 新增 Git 标签、固定网页和 Google Drive 00、03、08 三处相应档案，核对字节数、SHA-256、线上入口和独立解压重建。旧快照保留。个人库存、凭据、私有备份地址与临时预览链接不进公开仓库。
