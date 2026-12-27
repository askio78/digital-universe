# 奥林匹斯号 · 宙斯与雅典娜三维方案

**V0.50.0　/　档案 1.97　/　2026-12-27　/　舰长已确认建造顺序。布局待审，现役未施工。**

[可旋转总图](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#split) · [八页图册](zeus-050.pdf) · [全舰计划表](Olympus-Plan-1.97.xlsx) · [权责和六阶段计划](zeus.md) · [复算入口](../../projects/astra/reviews/zeus-050/README.md) · [母舰收尾清单](mother-audit.md)

[![左舷宙斯、右舷雅典娜、双侧台和撤离演示](zeus-050.jpg)](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#split)

**舰长始终拥有最高指挥权。** 当前完成第 1 段的接口与权限清点，提交第 2 段的三维方案。建议 B，舰桥保留人和终端，两套计算设备在主轴两侧分舱。第 3–6 段均待批准。现役仍为 [V0.49.0](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.49.0/#medical)，不向设备发命令，不读写个人存档。

## 布局比选

| 候选 | 布置 | 决定依据 |
|---|---|---|
| [A 舰桥原区](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#split/1) | 在两侧仪表之后加计算柜 | 接线短，但挤占维护空间，且同受 BR 失压影响。保留作为终端布置参考。 |
| [B 主轴邻接](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#split) | Z、A 各 14 × 6 × 3.6 m，独立前室、冷却、保安电池与证据记录 | 避开外壳和居住环。四处主轴壁板必须分段改框、补强及试压。主轴整段失压为共因风险。 |
| [C 独立外挂](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#split/2) | 两侧 X118 与 X146，舷向中心 ±36.5 m | 外扩余量大，试投左舷接管已命中壳体。新增压力壳贯穿、承力、配平、维护和救援成本。需要更大容量时再评。 |

坐标单位为米，X 从舰首向后，+Y 向舰背，+Z 为左舷。各舱以主轴层为基准，工作地面 Y −1.70，中心 Y 0。黑色顶盖和侧墙局部剖开供观察。显示线表示逻辑关系，不作为管线净距依据。

| 部位 | 中心或范围 | 入口与维护 |
|---|---|---|
| Z 宙斯 | X111–125，Z +5 至 +11 | Z1、Z2 位于 X114、122，沿主轴向左。 |
| A 雅典娜 | X139–153，Z −11 至 −5 | A1、A2 位于 X142、150，沿主轴向右。 |
| [舰桥](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#bridge) | 舰长席 X91，Z0。两终端 X92，Y30.63，Z±5 | 复用既有桌面上方空间。保留中央投影、PM-E、应急井和走道。 |
| 就地接管 | X118，主轴右壁 | 拟用墙内嵌屏及硬件停止开关。只保本地安全操作，受舰长授权，不转移指挥权。施工前复核壁板和线束。 |

## 可达、隔离与维护

- [路径演示](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#map/1)在 V0.49.0 的 240 节点、130 处登记点路网副本中拆分 ax100–ax161。首选桥席经 L01，主梯失效换 L01-B。两井共享 BR 隔离段。BR 关闭时停止穿越，轴侧人员可在本地处理。原有传送点不计作退路。
- [双闸撤离](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#lock/1)经舱内 1.60 m 通行带换用前室。前后口中心相隔 8 m，净宽 1.60 m，门心间距 2.40 m。以半径 0.32 m 人员核左右各余 0.48 m。单门故障走另一口。整段主轴失压时两口都须封闭，核人数、余氧、通信和救援，不准强开。未证实保护时长或独立救援前禁止将其算作安全撤离。14 秒演示只检门序，实际按压差判定。
- [检修演示](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#core)每舱七机位加一个空位。机架前边距轴线 8.90 m，单盘向内抽 1.10 m，通行带外边距轴线 7.30 m，全行程最窄余量 0.50 m。整柜搬运与管线快断待验证。两舱及四前室的候选盒未命中抽查的现役表面。四个拟开口均命中主轴实体壁板，现役无法穿过。
- 保留 B1 原线、P-01、上置双舷机库、C 方案水平两侧舰与居中 01、18/24/30 m 改装空间、左舷工业位、生活与医务空间。总览沿用既有外形和母港 24 m 示意。评审只检查本次局部布局，不替代全舰动态验收。

## 承力与电热试算

以下均为模拟设计输入，未获得实装额定值。按四点均分、1.5 g 与偏载系数 1.25 试算，每点需求为质量 × 9.81 × 1.5 × 1.25 ÷ 4。Z、A 以中心 Z±8 m 计，横向质量矩合计 +9.6 t·m。需计入门框、管路、备用电池、全舰质心和转动惯量。不得默认壳体承力足够或已经配平。

| 负载 | 质量与单点需求 | 额定需求 / 拟排热量 | 电池 / 保安负载 | 仅保安的时长上限 | 完全失冷时热缓冲需求 / 拟储备 |
|---|---|---|---|---|---|
| 宙斯 | 4.8 t / 22.07 kN | 42 / 50 kW | 4 kWh / 6 kW | 32 min | 11.52 / 12 MJ |
| 雅典娜 | 3.6 t / 16.55 kN | 24 / 30 kW | 3 kWh / 4 kW | 36 min | 8.64 / 9 MJ |

电池按八成可用，保安负载全转热。两舱分别校验独立冷源、蓄热、直报与回执供电。两舱都要有各自的硬件隔离和断路保护。数据与供电不能由另一套智能代转。断主供时不再接受新的智能调度，保留设备保护、安全交接和告警。外部失冷同时发生时取电池、蓄热和局部温度限值中最早到达者。散热回路、绝热、防火、供电分段与线束隔离仍须评审。

以 [powerSpec.js](../../projects/astra/olympus/powerSpec.js) 的现役请求模型叠加 0.066 MW。双环常态示例 2.456 MW。双环、100% 推力、常规母港动作、B1 与双舷装卸各一份同时请求时为 16.536 MW，较 12 MW 主机额定高 4.536 MW。此为请求量，不代表实际供出。优先保生命、热控与撤离。新增作业须先核余量，错开装卸和非必要批次，不能直接停掉带载 B1 或靠共用试载当独立电源。

## 接口与权限清点

清单对应现有[模块依赖表](acceptance/modules.md)每一组。下表是拟议职责与首查源码，包含应保留的现役联锁和后续接入约束。没有把接口接到运行版。清单不保证每个字段已由设备提供，缺失或过期的输入须标为不可调度。

- **请求**　舰时、工单号、对象、动作、任务授权、级别、有效期、额度与修订号。动作越界、过期、撤销或证据陈旧时暂停该请求。待签不默认同意。常规工作保留有效授权。
- **证据**　设备直送原始读数和时标，雅典娜可独立读取、质疑和报告。宙斯不可改写证据或代替专业人员复核。若意见冲突，暂停争议动作并直报舰长。
- **回执**　以工单、设备、动作和修订号识别重复消息。现场记录接受、拒绝、已执行数量与实际资源变化。重新联网先查原单，未决不盲重试。重复签收不再次扣账。人工接管后停止下发，核账并经人工交回才能恢复。
- **四级权限**　① 常规自主，② 预授权并汇报，③ 逐项事前批准，④ 核心授权、任务目标和人工智能关停仅舰长本人操作。现场紧急保护不等待上级许可，复通保留人工与专业签收。

| 组别与来源 | 只读证据 | 宙斯可申请 | 签收人与记录 | 安全条件 |
|---|---|---|---|---|
| [FRAME](../../projects/astra/olympus/hull.js) | 装配、净空 | ③ 提交改装方案 | 结构主管 · 载荷表 | 未核承力禁止落位 |
| [TIME](../../projects/astra/olympus/shipWatch.js) | 舰时、工单进度 | 只读，同步时标 | 值班员 · 舰时日志 | 失同步不补算收益 |
| [GRID](../../projects/astra/olympus/powerSpec.js) | 支路、温度、储电 | ② 申请备用冷却 | 动力岗 · 电热账 | 过温和低电联锁优先 |
| [DC](../../projects/astra/olympus/pressureSpec.js) | 压差、门锁、损管 | ② 协调撤离，现场保护可先动 | 损管岗 · 氧气与工单 | 门禁及人工复压独立 |
| [NAV](../../projects/astra/olympus/passages.js) | 人员位置、可达性 | ① 规划实体路线 | 引导岗 · 到岗回执 | 无法到达即停，不传送 |
| [EVA](../../projects/astra/olympus/eva.js) | 外闸状态、氧量 | ③ 申请出舰 | 气闸岗 · 舱外名单 | 两门互锁，余氧不足禁行 |
| [MED](../../projects/astra/olympus/medicalWatch.js) | 床锁、护送与接收资格 | ① 协调护送，禁止代签 | 医务岗 · 病历与医材 | 双人、隔离、腕带及双签 |
| [GAIA](../../projects/astra/olympus/gaiaCrew.js) | 在岗、资质、疲劳 | ① 轮值与补休建议 | 值更岗 · 当班表 | 补休不足不派工 |
| [HAB](../../projects/astra/olympus/habitat.js) | 房间、床位、占用 | ① 查询空位 | 生活岗 · 入住登记 | 不占预留房 |
| [RING](../../projects/astra/olympus/rotation.js) | 转速、接驳与锁止 | ② 请求停转检修 | 轮机岗 · 转接回执 | 未同步禁止开门 |
| [G01](../../projects/astra/olympus/crewWay.js) | 外廊、观察点 | ① 查找替代路线 | 外廊岗 · 通行记录 | 封闭时止步 |
| [M01](../../projects/astra/olympus/analysisRoom.js) | 采样与分析状态 | ① 提交水样需求 | 分析岗 · 样品编号 | 污染样不得混入 |
| [FORGE](../../projects/astra/olympus/forgePlant.js) | 诊断、复扫、工位 | ① 申请首件检修 | 维修岗 · 首件与旧件账 | 不可自行签发复通 |
| [M02](../../projects/astra/olympus/maintenance.js) | 工具、维修状态 | ① 预约维护窗口 | 机务岗 · 领还表 | 先查 M02、O2 退路 |
| [R02](../../projects/astra/olympus/warehouse.js) | 架位与巡检 | ① 安排库内检查 | 仓管岗 · 盘点单 | 接收医疗任务时不得兼岗 |
| [W05](../../projects/astra/olympus/delivery.js) | 供水请求、容器 | ① 申请常规补给 | 水务岗 · 交付签收 | 未经清洗不复用 |
| [W06](../../projects/astra/olympus/returnPlan.js) | 残料、回运清单 | ① 预约密封流转 | 回运岗 · 原批清单 | 不预扣未到货物 |
| [STOCK](../../projects/astra/olympus/inventoryJournal.js) | 原批、库存、凭据 | 只读，关联作业回执 | 保管岗 · 唯一账本 | 无回执不写账 |
| [B1](../../projects/astra/olympus/crossLine.js) | 箱轨占用、入柜回执 | ① 查询回运时窗 | LC-01 · 原座签收 | 不改线，不重放回执 |
| [ORE](../../projects/astra/olympus/oreLedger.js) | 单批下接与称量 | ① 预约回送座 | 得墨忒耳岗 · 单批台账 | 双腔分隔、禁并批 |
| [FLOW](../../projects/astra/olympus/flowJobs.js) | 洁污接口与断开状态 | ② 协调隔离恢复 | 水务岗 · 分流账 | 未锁止不跨环 |
| [P-01](../../projects/astra/olympus/pilotLedger.js) | 试管、封帽与留样 | ① 提交试运申请 | 波塞冬岗 · 留样账 | 只计已入柜批次 |
| [HAD](../../projects/astra/olympus/hadesLedger.js) | X02 接收、暂存 | ① 预约暂存 | 哈迪斯岗 · HAD-01 账 | 封堵或未验收不得接收 |
| [PORT](../../projects/astra/olympus/portTransit.js) | C 框架、廊桥状态 | ③ 申请母港改装 | 母港岗 · 配置清单 | B1 与检修净空优先 |
| [BERTH](../../projects/astra/olympus/berthControl.js) | 中央 01 锁止与均压 | ③ 提交离泊意向 | 泊位岗 · 安全回执 | 仅有试验泊位，禁止实际出航 |
| [HGR](../../projects/astra/olympus/hangars.js) | 双舷机务及泊位 | ① 预约现役工位 | 机库岗 · 交接单 | 未建机务不得派用 |
| [FLIGHT](../../projects/astra/olympus/sortie.js) | EX-01 状态与返舰 | ③ 提交飞行申请 | 飞行员 · 任务回执 | 不代驾、不计未来运力 |
| [BOT](../../projects/astra/olympus/myrmidon.js) | 五种工蚁位置与电量 | ① 常规巡检 | 机器人岗 · 任务回执 | 人员及撤离优先 |
| [CARGO](../../projects/astra/olympus/dispatch.js) | 交接、检疫与装卸 | ① 预约空闲工位 | 货运岗 · 货物清单 | 不得越过检疫、锁位 |
| [DRIVE](../../projects/astra/olympus/propulsion.js) | 推进与冷却状态 | ③ 申请主航向变更 | 轮机岗 · 能源记录 | 推力联锁和舰长批准缺一不可 |
| [UI](../../projects/astra/olympus/workHud.js) | 面板开合与提示 | 只读，显示来源与时效 | 舰桥 · 显示回执 | 关闭界面不停止作业 |
| [LOOK](../../projects/astra/olympus/lighting.js) | 照明状态 | 只读，提示可见度 | 现场岗 · 检查记录 | 不借照明控制系统运行 |

## 评审结论与暂停点

[核对数据](../../projects/astra/reviews/zeus-050/survey.json)覆盖 32 组来源、20 项权限判例、20 项候选路由和 每座前室 1,401 个门序采样（四座共 5,604 个）。另测两舱 222 个抽换位置，灯面和伸缩轨均计入。实装后另做断电、单停、双停、人工恢复、全舰联验和备份恢复。复用 02 号护盖的诊断与复扫、B1 唯一签收和医疗双人护送。G11 医疗接收资格仍由 G08 核准。现役 12 名舰员和五种工蚁未改变分工。

**待舰长审定 B 布局。** 审定后先解决四处壁板改框、门袋、受力、配平、人员受困保护、独立保安电热和线束共因问题，再实施只读接入。未通过前不开放调度。实装验收后转入[全舰排查与母舰收尾](mother-audit.md)。未经收尾确认，不推进机务与地表往返、三艘子舰及远航。
