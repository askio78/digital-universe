> **历史快照 · 档案 1.79**　以下保留 V0.43.0 发布当天的交接原文。“当前”和“下一步”均指当时。只调整相对链接。回到[最新交接](../../../HANDOFF.md)或查看[标签原件](https://github.com/askio78/digital-universe/blob/v0.43.0/HANDOFF.md)。

# 奥林匹斯号 · V0.43.0 哈迪斯接收与分类

> **最高原则，自 V0.39.0 开始适用**　建造一艘完整、可生活和远航的母舰。关闭快捷传送，用同一名舰员经气闸自由出入，沿实体路线往返每个已开放功能区。人员离开、切换镜头或关闭面板后，各系统继续按舰上时间和安全联锁运行。后续所有施工均须按[全舰设计规范](../../../docs/olympus/design-standard.md)验收。

[V0.43.0 · 全舰定位](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#hadesFit) · [哈迪斯接收台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#hades) · [步行到查箱岗](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/had1) · [原座侧取](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#hadesLine) · [六页现场手册](../../../assets/olympus/Olympus-V043-Guide.pdf) · [验收与改装记录](../../../docs/olympus/hades.md) · [建造计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule) · [九页签计划表](../../../docs/olympus/Olympus-V043-Plan.xlsx)

2026-12-24 · **档案 1.79**　舰长已批准档案 1.78 的右舷 B 改。X02 首期 HAD-01 已接通现役母舰。保留上置双舷机库 B、中空母港 C、三舰水平布局和 B1 浓液回运线。仅启用密封接收、分流暂存与检修。 基线 [v0.42.0](https://github.com/askio78/digital-universe/tree/v0.42.0)（c89c7a1），动工前 fe5ffb2。运行源码 a3be57a，正式网页和文档见 [v0.43.0](https://github.com/askio78/digital-universe/tree/v0.43.0)。从 main 继续前核对工作区、标签、可恢复工程包与日志。

## 当前任务 · V0.43.0 首期验收

在接收台点「载入四箱演练」，选 03 座和异常隔离。侧取后可跟箱，第 12 舰秒起可补发。点「沿线去查箱岗」，到岗 E 开台，N 选 room1，K 回舱。回 had2 复核。演练库存独立。实采首次转交需二次确认。

- [已确认的原评审](https://askio78.github.io/digital-universe/docs/olympus/hades-043.html#fit) · [七页图册](../../../docs/olympus/hades-043.pdf) · [尺寸与接口](../../../docs/olympus/hades-043.md) · [原评审表 1.78](../../../docs/olympus/Olympus-Plan-1.78.xlsx) · [评审源码与复算](../../../projects/astra/reviews/hades-043/README.md)
- X02 中心 (316, −16, −60) 米。双桁架错开短颈。B1 到 LC-01 第 40 秒唯一签收，64 秒归位。密封侧取限已签收箱，5 秒脱座，54 秒锁位。I / Q 各 6 个暂存位，保留 O。HAD-02 有机处理、03 工业拆解、04 样本隔离、05 塔尔塔罗斯均待建。下挂架预留 26 × 26 × 7 米。末端拟设 12 位，远期扩至 24 位，均不计入首期暂存。
- [双井](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#hadesWells)由 G01 下行 9 米至接收层。HAD 失压且主井停用时走 HX-B。G01 全段失压会锁两井，下层到 [HX-S](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/shelter)待援。四人设计负荷下初始氧 1,800 s，电池 3.6 MJ。仅验证单人实走。
- 下一步按计划先评审 V0.44.0 波塞冬固定试验管。M02 → LC-01 试验段 67.19 米，X02 分支预留 21.8 米。当前未通液。复核阀组、取样、清洗、残液、断电、检修面、人员绕行与同批箱管互斥，确认后再施工。
- **每次重要版本发布前手动做一次云端体检**，将资源、渲染能力与异常处理结果记入日志和校验报告。按[体检与恢复流程](../../../docs/library/RECOVERY.md#重要版本发布前的云端体检)核对 GitHub、Pages、云盘和回退点，保留旧版。无后台任务。

## 船员入驻排期已确认

2026-12-24 · 舰长已确认 **V0.48.0「盖亚与舰员日常」正式加入船员**。V0.43–47 逐期核对工作、换装、交班、检修和生活空间。HAD-01 预留双岗、工具面、抽换、候梯和待援区。前环沿用 A01 八间样舱。A02 与生活扩舱仍需独立评审。

- [工程档案 · 船员设定](../../../docs/olympus/README.md#船员入驻与空间预留) · [按期预留表](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#crew) · [设计规范](../../../docs/olympus/design-standard.md#船员空间预留) · [工作簿 1.79 · 第八页签](../../../docs/olympus/Olympus-V043-Plan.xlsx)
- 目标 12 名自主船员，男女各 6 名，六个专业各 2 名。舰长另计，共 13 人。拟先评审男女船员服和样员，首批 4 名船员随舰长试住，A01 满员按含舰长 8 人验证 7 个模拟日。现有八间样舱可参观，多人行为、生活保障与 A02 扩舱尚未建成。
- V0.49 接续医疗、隔离与三班轮值。A02 需先评审三维布局。床位、资源、通行和多人应急保障通过后再扩编。禁止用快捷传送代替通勤和撤离，离岗后按舰上时间核对工单与消耗。

## 先体验一次现场撤离

- [分区损管](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#pressure) 默认选 HR 上层。**先点橙色「沿线前往 HR-08」**，从 L01 出发，抵达后按 O。勾选右舷主梯故障，启动失压并再次确认，点引导撤离。区外启动仅测试设备。导航、镜头、折叠、三维检视与现场面板共用一个时钟。
- 在 B 闸等待均压，入舱后等 B 关、换气、A 开。乘 X 303.4 m 的同舷备用梯到主轴，前集结站 DC-01 按 E。人员撤出后维修复压、保压 5 秒，人工开闸须再次确认。在「备用通道」另做主梯复位。「值班记录」可导出 JSON 和换装气瓶。
- 一次模拟一个人员区，另可停用四部主梯。舰桥走右舷 L01-B，AX 主轴中段可双向撤离，区外经 G01 绕行。保留 DC-X1、X2 各 2.6 × 2.9 × 2.4 m。21 区逐区测试，HR2 同时主梯故障和主电跳闸，在应急保供下从引导到 DC-01 为 54.4 舰秒。详见[判据与边界](../../../docs/olympus/pressure.md)。
- N 或[工作点目录](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#stations) 可手动开启本次传送。点左侧名称只设路线，K 沿线通行。右侧传送到现场、门前或梯前，默认可选 108 项，出舰须过气闸。发生隔离、主梯停用、应急供电时传送锁定。传送不能用于验收。

## 普罗米修斯与应急供电

- [从 L01 出发](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/grid)，关闭直达，按 K 步行约 432.7 m 到 PM-01，E 开台。试接 6 MW 制造负载，比较发热和排热。停一泵看接替，排故后卸载。模拟双机失电需再次确认。用 N 选 PM-E，沿原路乘 L01 回舰桥，按 E 黑启动。**进行中的任务请留在原页**。另开[舰桥入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/emergency)会重新开始。
- 主机组 2 × 12 MW、主储能 240 MJ。失电后 UPS 48 MJ 过渡，2.5 秒后 4.8 MW 独立机接管。保生命保障基础用电、人员接驳、返舱、双环和热控。应急时禁止新出舰，允许从两舷复压回舰。至少一路主冷却可用、温度恢复、能源充足才可黑启动。约 5、7、9 秒分级恢复。人工隔离与局部停机保持，P3 不会自动点火。
- 双主泵全部隔离触发主电保护。过热达到 493 K 停二、三级支路，回到 443 K 解除。P3 为静态试车。13 路见[支路与热量核算](../../../docs/olympus/prometheus.md)。本版额定值是游戏输入。完整生命支持、燃料补给、航行及阿波罗采能待建。
- [三维动力舱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#prometheus)沿用 P3 密封廊、两舷总管及原主轴。X 593、Y −9、Z ±11 m 留出 PM-X1、X2，各 9 × 8 × 8 m，两处共用 3 MW 试载。底座、接头和检修通道需保留。PM-B1 电池、浓液 B1、K1 腹挂为不同对象。

## 中央 01 与 B1 联调

失电时 01 制动保位，主电恢复后人工排故并继续或中止。B1 独立受电，断电保留进度。双舷货梯及水处理复电后核对原批次，J 的小批处理需 4 或 8 秒，末端核对库存并结算。[01 试载说明](../../../docs/olympus/berth-01.md)

- [现场入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/safety01) 从 L01 出发，按 K 乘 L03 经弧顶接驳厅到中央泊位。向舰尾步行约 14 m 按 E。总装中可进[三维安全台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#berth01)，通过「去现场」从原处引路。已有作业留在同一页，切勿用重开链接代替通行。
- 标准试载 1 600 kN，居中前后锁各 800 kN。先关双闸、回收廊气并保压，收廊、交接载荷、释放双锁，再冷移 46 m。回接须对中、双锁承载、伸廊、复压检漏后开闸。接收舱及登舰梯有人、主机热态、气闸或信使号作业时调度受限。模拟异常可在停稳时选择。故障后排除并手动继续，中止离泊先暂停。
- 18、24、30 m 三档均验证，默认 24 m。冷移通道预留净距 7 m，停靠时预测喷流与 R02 相交，终点净距依次为 24.02、18.02、12.02 m。全程冷态，参数为游戏试验设定。02、03 保留原调度，未套用 01 试载。大屏、外部面板、航路限制和 GLB 读取同一组机械状态。
- 任务在同一活动会话中继续。20 kg 实采链中的 B1 运箱在 01 暂停时继续，回接中 LC-01 唯一签收 2 kg。保留改装接口、短颈检修层及现役密封货道。试载、故障与动作记录均不写入个人库存。

## 从同一名舰员开始

- 从 [L01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#aboard) 进入，N 搜索，K 沿线走和换乘，WASD 接手，M 地图。E 确认气闸泄压或复压，舱外 T 选舷、R 辅助返航。先选 [左舷出舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/P01-out)，再去 [01 接收舱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/ship0) 或 [B1 接收窗](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#walk/B1)。这些链接从主轴开始，作业中请留在原页用 N 选站。
- 共 11 个导航分组、112 处。标准冷态、船艇回接时默认开放 110 处，K1 腹挂 KB1、KB2 在装配后另验。危险区开放到安全观察窗或操作台。49 个舱室剖视画面可从原地引路。旧版看样入口和站点直达不计通行验收。
- 两舷四处人员操作位对应两间通高机务间。M02 与 LC-01 现场可查 B1。舰况显示时间、双闸压力、机务、巡检、航次与存量。换舱、出舱、切换镜头或收起面板后系统继续工作。暂停、断电、待确认和安全联锁仍生效。隐藏、休眠、关页期间不累计离线产量。
- 沿用 [V0.38.0 双舷图解手册](../../../assets/olympus/Olympus-V038-Guide.pdf) 的飞行和库位操作。交接时先读[设计规范](../../../docs/olympus/design-standard.md)，查[现役通路清单](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#directory)及[各阶段前置条件](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule)。
- 试走新段可用 had1、had2、hadService、hadShift、hadGear、shelter。HX-A 与 HX-B 是上层井口。服务箱和人员通道分开，检修岗位于设备抽换面外。

## 旧版验收入口

[V0.41.0 · 普罗米修斯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus) · [步行去 PM-01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/grid) · [乘梯去 PM-E](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/emergency) · [三维通路](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#crewRoutes) · [六页图解](../../../assets/olympus/Olympus-V041-Guide.pdf) · [失电与恢复](../../../docs/olympus/prometheus.md) · [开发计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule) · [功率试算与复验表](../../../docs/olympus/Olympus-V041-Plan.xlsx)

[V0.40.0 中央 01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#berth01) · [五页图解](../../../assets/olympus/Olympus-V040-Guide.pdf) · [原试载表](../../../docs/olympus/Olympus-V040-Plan.xlsx)

[V0.39.0 全舰通行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#aboard) · [通行图解](../../../assets/olympus/Olympus-V039-Guide.pdf) · [V0.39.0 计划表](../../../docs/olympus/Olympus-V039-Plan.xlsx)

[舰尾看双舷 B 与舰腹 C](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarFront) · [双舷机库](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangars) · [右舷主梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarWalk) · [信使号登艇](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#dock) · [货运剖视](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarCargo) · [全舰规划](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#shipPlan)

[舰腹母港 C](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portC) · [双侧短颈与 B1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portNeck) · [L03 登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portWalk) · [V0.37.0 单库原版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#dock) · [V0.36.0 原始评审](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.36.0/#harbourLoop)

## 先读这些

[建造原则](../../../projects/astra/olympus/AGENTS.md) · [双舷施工、操作和回退](../../../docs/olympus/twin-hangars.md) · [母港 C 施工记录](../../../docs/olympus/port-c.md) · [工程档案](../../../docs/olympus/README.md) · [建造计划](../../../docs/olympus/roadmap.html) · [命名册](../../../docs/olympus/naming.html) · [资产目录](../../../docs/library/README.md) · [开发记录](../../../docs/library/LOG.md) · [恢复方法](../../../docs/library/RECOVERY.md)

仓库为 [askio78/digital-universe](https://github.com/askio78/digital-universe)。星渊号是技术原型，奥林匹斯号是 680 米级深空潜航母舰，长期目标是自足跨星系探索。赫菲斯托斯工坊负责装配和改装。工业风，桌面优先，按 4 GB 显存留余量。优先查已建接口与测试，避免重复开发或整份读取打包 HTML。新布局先交可旋转规划，重大变更按舰长确认的范围施工。实体通路、小地图、全舰三维规划、剖视、GLB 与实景一起验收。

## 已确认并实施的布局

- 上置双舷选用总体 B。每座长 108、宽 32、高 29 米，中心 X=316、Y=35、Z=±58。左舷 HL 为 +Z，右舷 HR 为 −Z。每舷四列两层，01–04 下层、05–08 上层。每侧一个通高工位，用于整备、救援和清洁演练。当前可运行的 EX-01 信使号只有一艘，初始停在 HR-01。V0.33 的 24 艘和 D01、D02 配对标记属于历史方案。
- 原左舷 D01 单泊位已退役。主轴 X=324.5 的主梯和 X=303.4 的备用梯均可前往两层。起降、货运、人员分路。停稳断电后，经双舷货梯和共用接收井接入 LC-01，低温仓、工蚁、检疫、加工、K01、R02 和回箱流程沿用原设备。保留 L02 与 O1。EX-01 腹部 D-01 无人机舱也保留。D01 前缀的历史静态单元文件仍可打开。
- 舰腹 C 是连续的中空弧框，短颈接上拱，双肩承侧舰，下弧汇入中央泊位，中孔贯通。原始草图中的 30° 侧倾已取消。01 远征探索舰 120 米居中，02 左舷行星登陆舰 105 米、03 右舷工程资源舰 110 米均水平。保留两侧双梁与独立登舰廊。禁止把历史示意直接套回现役模型。弧底相对最初草案默认上抬 24 米，仍可换 18、24、30 米三档。三舰可收廊、解锁、下移 46 米并回接，接收舱开放。
- 保留 M02 → LC-01 的 B1 密封箱回运轨道。短颈用两组承力架跨过原线，检修层、加强筋和快拆接口都在。主轴 X=318 右舷乘 L03，沿弧轨到三座泊位。K1 腹挂的 B1、B2 属于独立编号。默认 TK-01、FR-02 在 A1、A2，腹挂留空。DK-04 改为任务选装，原锁座、封盖、工坊模型和改装能力保留。旧配置带平台时先提示中孔遮挡，不静默替换。TK-01 与 FR-02 腹挂沿用 7.5 米偏置座。

## V0.43.0 施工与复验

| 分项 | 提交 | 可复验内容 |
|---|---|---|
| 1 | 872d01c | 原座交接、保管、V1 升级、独立供电与制动 |
| 2 | 2d30b65 | 双井、清洁侧通路、舱压门禁和下层待援 |
| 3 | 3e4331c | 同场三维实装、四座机构、跟箱与实装净距 |
| 4 | 8d3f50a | 竖向抽换、并行补发、共用井口保护和双代读档 |
| 5 | a3be57a | 全配置撤离矩阵、软件渲染下 GLB 导出、全舰通路复验 |
| 6 | v0.43.0 | 固定网页、模型、现场手册、计划表、交接、通路去重计数与恢复 |

游戏模拟仅限本版本的试算参数。88 个测试文件，浏览器 15 组，另有三档实装复算。按[实装复验](../../../docs/olympus/hades.md#复测与源文件)执行，分清实走、图搜索、密封试验、单人操作和多人设计余量。保留[独立评审](../../../docs/olympus/hades-043.md)和历史版本。

[V0.42.0 固定回退入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.42.0/#pressure) · [分区与应急手册](../../../assets/olympus/Olympus-V042-Guide.pdf)

## V0.42.0 施工与复验

| 阶段 | 提交或版本 | 范围 |
|---|---|---|
| 1 | b7e80d9 | 19 区、20 组双闸、储气和电热计量 |
| 2 | 923e781 | L01-B、两舷改道、G01 绕行、进出联锁 |
| 3 | 64f24ae | 可选传送、门前与梯前落位、禁用条件 |
| 4 | d90adbf | 损管台、气密组件、三维剖视、两站、地图与导出 |
| 5 | dadf5c6 | 85 个测试、11 组浏览器回归、AX 换端与停工用电修复 |
| 6 | 857d904 → 2edddef | 工程档案、图解、计划、恢复与低帧率首帧复验。完整交付见 v0.42.0 |

## V0.41.0 施工与复验

| 阶段 | Git 提交或版本 | 检查点 |
|---|---|---|
| 1 | 7003974 | 发电、有限燃料、两级储能、余热及能量守恒 |
| 2 | 79cc739 | 12 条支路与全舰时间、设备、库存联动 |
| 3 | 9e023ed | 动力间、舰桥现场、检修净空与无传送往返 |
| 4 | cf4f2c1 | 三维实装、操作台、散热器与失电演练 |
| 5 | ca6b5f7 | 离岗、保供、热保护、冷态 01、物流与 GLB |
| 6 | v0.41.0 | 六页手册、试算表、档案与发布。阶段提交见备份校验记录 |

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

固定版本网页共享同一站点存储。切版前用 J 面板导出个人库存，另存 K1 方案，记下弧底上抬档位。不要让旧页与新版同时写入，回退时只恢复同一时期的一份快照。V0.43 首次实采转交另存 `olympus.water.v2`，优先读 V2，原有 `olympus.water.v1` 留给旧版。两份库存不能相加，也不能把 V2 交给旧版。转交中断时按最近写入的位置保留，核对后人工复通。配置 `astra-680/k1` 和弧底 `olympus.harbour.c.v1` 沿用原格式。损管事件、舱压、气瓶、传送开关、主备燃料、温度、储能、调度、演练、人员位置、巡检和子舰位移仅保留在当次会话。新页支持 Web Locks 时会排队检查冲突，旧页不能随之升级。

## 下一步

[开发计划与预留复测表](../../../docs/olympus/Olympus-V043-Plan.xlsx) 按前置条件排期。下一步按计划先评审 V0.44.0 波塞冬固定试验管。M02 → LC-01 试验段 67.19 米，X02 分支预留 21.8 米。当前未通液。复核阀组、取样、清洗、残液、断电、检修面、人员绕行与同批箱管互斥，确认后再施工。

1. 01 当前仅验证冷态动作、准静态试载、局部压差与几何净空。机构已接入供电，先确认子舰质量、动态载荷、推进功率与热流边界，再评审扩展。三舰尚无独立驾驶、任务结算或完整生命支持。
2. 双舷的机务演练不模拟真实灭火、损伤和检疫处置。多艇并行、增加实艇和扩至 24＋2 均待单独评审。保留下舷工业和舰背扩展空间。
3. 保留 X02 已验证的双开口、LC-01 向上抽换、I/Q 暂存、G01 待援、PM-X1/X2 与 DC-X1/X2。侧取件到 B1 原轨约 2.034 米，窗侧局部 1.396 米仅供设备。改装须复算三档与运动行程。

## 构建与交付

源码在 `projects/astra/olympus`。Node.js 24，在 `projects/astra` 执行 `npm ci` 和 `node build-olympus.mjs`。从仓库根目录执行 `for t in projects/astra/olympus/*.test.js; do node "$t" || exit 1; done`。本版 88 个测试文件。Python Playwright 和 Chromium 就绪后执行 `python3 -B projects/astra/olympus/acceptance/walk.py --operations`。用 WebGL 2 浏览器检查上面的入口、分区撤离与工作点限制、双站实走与黑启动、单泵接替与双泵停运、三档 01 冷移与故障恢复、实采 20 kg、B1、人员往返和 GLB 导出。回归须使用隔离存档。另跑 `node projects/astra/olympus/acceptance/egress.mjs`，以及原评审和实装两次 `audit.py`。

每次改动前保存可回退基线，分项提交并写日志。发布按 [恢复方法](../../../docs/library/RECOVERY.md) 新增 Git 标签、固定网页和 Google Drive 00、03、08 三处相应档案，核对字节数、SHA-256、线上入口和独立解压重建。旧快照保留。个人库存、凭据、私有备份地址与临时预览链接不进公开仓库。
