# 奥林匹斯号 · 设计决定与复用入口

[通行](#通行) · [舰体](#舰体) · [机库](#机库) · [母港](#母港) · [回运](#回运) · [哈迪斯](#哈迪斯) · [管输](#管输) · [首件](#首件) · [能源](#能源) · [损管](#损管) · [船员](#船员) · [存档](#存档) · [验收](#验收)

按主题取一节。**已确认**是设计约束，**已建**仅指现役模拟范围，**待评审**与**预留**均不算交付。当前进度见 [CURRENT](CURRENT.md)。同名编号先看[命名册](docs/olympus/naming.html)，历史图按当时版本解读。

## 通行

**最高原则 · V0.39.0 起**　全舰一体化与无缝通行。关闭传送，同一人从住舱经气闸出入、换舷返回，再到现场作业。危险区开放到安全岗。离岗、换镜头、收面板后沿用同一舰时、库存和联锁。关页和休眠不补产。传送默认关闭，故障时锁定。

新增区域同步实体通道、人员路网、现场操作、小地图、全舰三维规划、剖视与导出。先查[设计规范](docs/olympus/design-standard.md)、[通行与离岗复测](docs/olympus/continuous-access.md)、[路网](projects/astra/olympus/passages.js)与[舰时](projects/astra/olympus/shipWatch.js)。

## 舰体

**已确认**　奥林匹斯号继承星渊号技术。舰首 X=0，舰尾 X=680 米，+Y 舰背，+Z 左舷。双环直径 210 米，中心 X=201、431。920 米仅为扩容研究。赫菲斯托斯工坊负责装配改装。沿用工业风、桌面优先、4 GB 显存级余量。见[工程坐标](docs/olympus/README.md#工程交接)与[界面标准](projects/astra/olympus/AGENTS.md#统一界面标准)。

**K1**　TK-01、FR-02 默认在背部 A1、A2。腹挂留空，DK-04 平台改为任务选装。保留旧配置与快拆能力，遮挡母港中孔先提示。KB1、KB2 是选装后的检修点。

## 机库

**已建 · V0.38.0**　总体 B 是上置双舷，取代原 D01 单泊位。HL 左舷、HR 右舷，中心 X=316、Y=35、Z=±58 米。16 个标准位、2 个通高工位，实艇只有一艘 EX-01，初始在 HR-01。起降、货运、人员分路。保留下舷工业与舰背扩展空间。

原物流设备转入 LC-01。历史 D01/D02 方案、D01 资产前缀及 EX-01 的 D-01 无人机舱分别保留。24＋2、并行出航待评审。见[双舷施工记录](docs/olympus/twin-hangars.md)与[机库布局](projects/astra/olympus/hangars.js)。

## 母港

**原意 · V0.36.0 确认，V0.37.0 装舰**　舰腹 C 指一体式中空弧形框架。上拱连短颈，双肩承侧舰，下弧汇至居中的 01 远征探索舰。抬高弧底让 01 更靠近舰腹，中孔始终贯通。默认上抬 24 米，可切换 18、24、30 米。02 左舷行星登陆舰、03 右舷工程资源舰均与母舰水平对齐，旧图的 30° 倾角已取消。每侧前后双梁、斜撑、可收锁脚，登舰廊独立。

**改装边界**　双侧承力短颈跨过 B1，保留加强筋、快拆、检修层、L03 与三舰 46 米冷移空间。三档都查 K1、双环与货道。中央 01 的单泊位安全试验不可套作 02、03 额定参数。独立飞行待建。见[母港施工记录](docs/olympus/port-c.md)、[01 试验](docs/olympus/berth-01.md)及[几何输入](projects/astra/olympus/berthSpec.js)。

## 回运

**保留现役 B1**　M02 → LC-01 密封箱轨长 72.892 米。第 40 舰秒在预约原座唯一签收，第 64 秒空吊具归位。四座满则停发。编号与 K1 腹挂 B1、PM-B1 电池分开。先查[现役交接](projects/astra/olympus/crossLine.js)、[原线坐标](projects/astra/olympus/returnRoutes.js)与[回运测试](projects/astra/olympus/crossLine.test.js)。

## 哈迪斯

**已建 · V0.43.0**　X02 选右舷 B 改，中心 (316, −16, −60) 米。仅 HAD-01 接收、分类暂存与检修。原吊具归位再侧取，5 秒脱座、12 秒可补发、54 秒锁位。箱号和质量只记一次。工业 I、异常 Q 各 6 位，O 仅预留。LC-01 密封件向上抽换，窗侧窄距仅供设备。

**待建**　HAD-02 至 05 和 26 × 26 × 7 米下挂扩容。末端封存拟由 12 扩至 24 位，与首期暂存分开。见[实装与复验](docs/olympus/hades.md)、[库存](projects/astra/olympus/hadesLedger.js)与[调度](projects/astra/olympus/hadesCargo.js)。档案 1.78 为原评审。

## 管输

**已建 · V0.44.0 波塞冬**　[独立三维评审](https://askio78.github.io/digital-universe/docs/olympus/poseidon-044.html#branch)和[布置记录](docs/olympus/poseidon-044.md)获批。M02 → LC-01 固定段 67.19 米，双端下抽，接收盒向舰尾偏置 1.24 米。X02 保持 21.8 米预留，支根锁盲、断开，HAD-01 仍只收箱。先查[固定段](projects/astra/olympus/poseidon.js)、[三维规划](projects/astra/olympus/pipePlan.js)、[既有测试](projects/astra/olympus/poseidon.test.js)及[实装净距](projects/astra/olympus/acceptance/pilot-clearances.json)。早期 D01 浓液入口对应现役 LC-01。

[实装与复验](docs/olympus/poseidon.md) · [装配](projects/astra/olympus/pilotRig.js) · [计量](projects/astra/olympus/pilotLedger.js) · [联锁](projects/astra/olympus/pilotFlow.js)。P-01 用 V3 保留原料分配、签收与封存，V1/V2 原键留档。两端复用 shopWater 和 B1，按 V 操作。

只输成分已知、可泵送的浓液。保留[原箱轨](#回运)，同一批次箱运与管输互斥。复验封帽、隔离阀、取样、冲洗、堵塞、残液、失电、满罐停泵、唯一签收和质量守恒。预留双端拆换与人员绕行。未试压前继续箱运，旋转接头另审。

**已确认并实装 · V0.45.0**　[M01 分管、R02 双环、W05 分盘](docs/olympus/flow.md)。X 326.60 合流，净污密封半径 7.15 m，X 436.72 干带。未验回液与残料仅隔离，原批不得二次领用。交接至 V0.46.0 矿石与残料评审。

## 大型功能区扩建

**已确认 · 档案 1.87**　[三案比选与接口台账](docs/olympus/expansion-046.md)。先评估独立模块，再按相同条件比较原区与邻接。先用已有工位证明瓶颈。大型舱可隔离、检修、替换，人员和资源仍归全舰统一管理。电力与排热分别核定，双侧配重按实际质量核算。预留位置不产生生产或施工许可。

## 得墨忒耳

**已确认并实装 · V0.46.0**　[单批与复验](docs/olympus/demeter.md) 沿用[1.86 流程](docs/olympus/demeter-046.md)及[1.87 下接位置](docs/olympus/expansion-046.md)。原直列位、左舷平移位撤销。S04 先行，回送座下接双腔。独立工业舱暂留空。单批留样不作量产，B1 和 P-01 不走固体。

## 首件

**待评审**　[赫菲斯托斯与雅典娜](docs/olympus/forge-047.md)复用 maintenance、myrmidon、passages 与 prometheus。M02 后端、双闸筒、工蚁托架和外甲板横桥均待确认。Q–01 仅作示例。得墨忒耳精矿经制坯与检验才可按原批追溯。后端候选救援口仍为实墙。

## 能源

**已建 · V0.41.0 起**　普罗米修斯统一分配功率和余热。含 P-01 共 14 支路，泵送峰值 60 kW，88% 入热。新增设备登记优先级、热量去向和失电状态。保生命保障、通行、返舱及热控，危险动作复电后人工确认。PM-X1、X2 共用 3 MW 试载，保留接口与检修面。见[应急复电](docs/olympus/prometheus.md)与[支路](projects/astra/olympus/powerSpec.js)。

## 损管

**已建 · V0.42.0 起**　单区故障，双闸隔离，复压检漏后人工复通。保留两舷备用梯、舰桥 L01-B、DC-01/02 和 DC-X1/X2。HAD 失压叠加 HX-A 停用可经 HX-B 撤离。两井共用 G01，整段隔离时下层到 HX-S 待援。四人是设计负荷，仅验过单人。见[逐区复测](docs/olympus/pressure.md)与[分区](projects/astra/olympus/pressureSpec.js)。

## 船员

**排期已确认 · V0.48.0**　盖亚与舰员日常。目标 12 名自主船员，男女各 6 名，六专业各 2 名，舰长另计。男女合身版型共用工业风、舰徽与部门识别色。此前各期保留工作、换装、交班、检修、生活与撤离空间。

**计划**　先评审样员与船员服，拟由 4 名船员与舰长试住 R01 的 A01。八间样舱已建，含舰长 8 人试住 7 个模拟日待验。A02、生活扩舱、多人救援及 V0.49 医疗轮值另审。见[专业与试住条件](docs/olympus/README.md#船员入驻与空间预留)。

## 存档

**切版前**　用 J 物资导出完整库存，另存 K1、记下弧高。V0.46.0 优先 V5，实采矿料首箱或首次拆芯另存，锁止重读后复验。V0.45.0 按 V4、V3、V2、V1 顺序读取，分流与跨环首单写 V4。V0.44.0 仍从 V3 往前读取。首次实采侧取可建立 V2，首次实采试压等固定管操作另写 V3。保留旧键，回退使用切版前的对应代存档，各代不可合并。核对记录不能恢复库存。避免多页同时写入。见[版本保留与恢复](docs/library/RECOVERY.md)。

## 验收

**已确认 · 档案 1.83**　V0.44.0 是[完整基线](docs/olympus/acceptance/history.md)。从 V0.45.0 起按阶段选测改动及[直接依赖](docs/olympus/acceptance/modules.md)，发布加核心安全与恢复。每五个正式运行版全检，首个为 V0.49.0。共用系统、重大结构、里程碑和无法限定的影响立即全检。[规则与工具](docs/olympus/acceptance/README.md)
