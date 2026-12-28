# 奥林匹斯号 V0.50.2　·　母舰收尾第二阶段

**2026-12-28　／　工程档案 2.02　／　实装复验，待舰长签收**

[Z3 前接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus/rescue) · [A3 后接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#athena/rescue) · [电热与防火](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#athena/power) · [全舰配平](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus/trim) · [四页手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0502-Guide.pdf) · [47 页签计划表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0502-Plan.xlsx)

[步行至宙斯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#walk/zeusCore) · [步行至雅典娜](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#walk/athenaCore) · [登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#aboard) · [舰长台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus)

[三维原案](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/) · [1.99 原始发现](https://askio78.github.io/digital-universe/docs/olympus/audit-199/) · [第一阶段](closeout-1.md) · [版本恢复](../library/RECOVERY.md) · [上个运行版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/)

双侧独立短闸已接通，等待舰长体验与签收。#08 只复验前轴两舱，#10 采用可替换的质量预算。桥端共因、实测质量和机动许可仍待核定。 全舰一体化与无缝通行仍为最高建造原则。所有数值用于项目中的三维仿真。舰长始终最高指挥，宙斯负责获准的调度，雅典娜提供独立复核和直报。

![奥林匹斯号与配平台](../../assets/olympus/versions/v0.50.2/trim.jpg)

## 六次施工留档

| 阶段 | 源码检查点 | 本次工作 |
|---|---|---|
| 1 | [3863d39](https://github.com/askio78/digital-universe/commit/3863d392763bc8bd3913b874a90897eb2c8a67c3) | 独立门框与支座校核、线束称量预算和 K1 锁座取数 |
| 2 | [795dac2](https://github.com/askio78/digital-universe/commit/795dac29611d1d6b2e6c88bdd8433a6665022263) | 前轴双区失压与排烟、实际储气扣减及复通双确认 |
| 3 | [cbd1781](https://github.com/askio78/digital-universe/commit/cbd1781cf04d58a27cb099fe7e6d352db53ed796) | 接通 Z3 和 A3、独立补氧与接收复核，舰员排队和双护送联动 |
| 4 | [a40b25a](https://github.com/askio78/digital-universe/commit/a40b25a20547c2c53f2afc9799a037394600ea90) | 雅典娜隔离保安岛、双闸蓄电与热控、分舷防火光路和就地硬停 |
| 5 | [8df04a0](https://github.com/askio78/digital-universe/commit/8df04a026e9371ea1bf0a4d3c9fd8a48587ca305) | 全舰质量与惯量台账、192 种装卸工况、三机推力线分配模拟 |
| 6 | [96b8206](https://github.com/askio78/digital-universe/commit/96b8206baca91728326f2b0a7cee9d0edcc87433) | 并发接收与火区降级、门槛边界、跨系统联锁和全舰复验入口 |

## 一　先核结构，再取质量

在原 B 双舱端墙加独立承力框。Z3 位于 X110.5，A3 位于 X153.5，避开 X155、156。保留日常 Z1、Z2、A1、A2 以及原主龙骨。脚点、套管、端框均以舰体坐标安装。K1 取四锁座 X268、364，Y ±17，Z 0，初始 TK-01 38 t、FR-02 64 t。不使用展平走廊的位置作质量中心。HAD 局部试验的 50,000 t 不作全船质量。

| 预算项目 | t | 依据 |
|---|---:|---|
| 原双舱含 A 可卸配重 | 9.60000 | 存量，不计入本次新增，原配重 1.2 t 不动 |
| 两座短闸和两组保障柜 | 2.55000 | 评审原预算，单闸 0.85，双柜 0.25 和 0.60 |
| 两侧端框及三处隔断 | 0.78000 | 2 × 0.12 + 3 × 0.18 |
| 线束、夹持、套管与防火封堵 | 0.28652 | 172.10 m × 1.2 kg/m，四处 8 kg、两处 24 kg |
| **本次新增** | **3.61652** | 预算，待替换为实装称量 |

以 101 kPa 的 1.5 倍为隔断试压，四个支点分载，合成自重与压力反力，另核 6 kN·m 弯矩。两门框、两组柜架、三道隔断的最高利用率 90.90%。删去支点、提高试压、过载与超行程均有拒绝用例。未做有限元、焊缝、疲劳、耐火极限或现场试压认证。

每舱七用一备，保持外侧 1.60 m 检修带及 2.2 × 2.8 × 2.6 m 备用空间。抽盘 1.10 m 后内侧只余 0.50 m，作业时封带。转角和轴廊对 2.263 m 扫掠分别留约 237、137 mm，担架收拢后前室余长 240 mm。整柜须经可拆盖及专用工装，未放行人员闸搬运。未加建工业舱或侵占 B1、P-01 和母港双侧短颈。

## 二　前轴失压与验气　#07

原 21 个损管区和 X341–359 的 AX 均保留。另将 X112–132 划为 FZ，X132–152 划为 FA，各 129.6 m³。模拟故障前检查区内、门槛与运动部件，遇占用不强行关门。X132 卡开时，两端隔断共同封锁 259.2 m³。禁止手动步行、自动寻路和传送穿越。只在安全侧接应。旧损管与前轴故障演练互锁，避免同时占用主动损管泵。

[损管取数](https://github.com/askio78/digital-universe/blob/96b8206baca91728326f2b0a7cee9d0edcc87433/projects/astra/olympus/forePressure.js)按 101 kPa 等温当量结算。漏率系数 0.098/s，模型下限 4 kPa。接到人工封堵命令后，具备保安电源才累计 4 秒修复，回充上限 3 kPa/s。烟气置换常数 5 秒。排放不回收，补气扣同一 12,000 m³ 气源，泵与监测按各自工况计入原损管支路。缺气、掉电、信号无效禁止复通。两侧距 101 kPa 和互差均 ≤ 0.3 kPa，氧分压 19.5–23.5 kPa，烟量 < 0.005，持续 5 秒，再由人工复核和二次确认。普通前室保留更严的原阈值。

## 三　独立短闸与人员签收　#08 前轴

![Z3 与前轴接应](../../assets/olympus/versions/v0.50.2/z3.jpg)

1. 先从上面的步行链接进舱，到站等门闭合，再按 Shift+Z 打开救援页。直接看剖面不会移动本人。点“中闸卡开”“前轴失压”。原四口停止向破口引导。可单独演练烟侵。
2. 接氧验收、确认接收员、授权短闸。每舱 1,800 人秒按人数扣减，独立外接瓶仅追加一次 3,600 人秒。接收员由操作者现场确认并核人手上限。未模拟额外的外援人物。
3. Z 舱 X118 经 Z3 至 X100 共 24.5 m，A 舱 X146 经 A3 至 X161 共 21.5 m。双门互锁，门槛占位止动。选择步行，抵达后重开原舱救援页并点“安全端签收”。禁止提前签收和重复签收。
4. 签收完解除授权、撤回接应，封堵或排烟、复核、确认复通，最后修复中闸。已验证两侧从登舰处进入、撤出后再返回。若落点失效则停该侧，双端失效不得凭开门解除待援。

实员测试覆盖一舱六人、两舱各五人同时排队与 12 人全部受困而接收人手不足。另有空舱六人单列 270 秒、双护送一担架 234 秒门序训练，消耗实际动作预算，人员进入或失去保障会中止。时间为演练程序时长，未折算进真实救出或 AS 接诊记录。真实混合伤员、外侧隔断本体破坏后继续扩区、BR 等其他共同失效点仍需独立评审。

## 四　保安供电、冷却与线束　#05、#06

![双侧分舷路径](../../assets/olympus/versions/v0.50.2/fire.jpg)

| 单元 | 冷态上限 | 保护 |
|---|---:|---|
| 宙斯 Z | 1,920 s | 停止派工，保留现场保护 |
| 雅典娜 A | 3,600 s | 替换旧保安电池。6 kWh，80% 可用，4.8 kW，18 MJ 热储和独立循环 |
| Z3、A3 各一套 | 3,510 s | 每闸 1 kWh，80% 可用，4 MJ、0.8 kW，另预扣 6 × 12 kJ 动作 |

失电失冷时取电池和可用热容量的较小值。A 冷态半电 1,800 s、只剩 35% 热容量 1,312 s、二次失电余 0.096 kWh 只保 72 s。双主泵停机时可独立直报，独立泵再停即失去保障。复位不消热、不满充。支路实供、储热、冷却与人工授权分开判断。

左舷 X90、右舷 X94 分别上桥，线路中心线 74.05 / 98.05 m。右舷 X127、128、135、136 加套管，两侧上桥分设封堵。单舷失火切本舷光电。灭火后等 18 秒冷却，验封绝缘，复接光路与馈电，再检查主供、主冷和人工复位。双网断开时保留现场记录与 X100、118、161 安全位置硬停。两舱均须至少 1,800 秒、两闸各至少 300 秒，撤出清点、供能、告警、原账和权限通过后由舰长交回。馈电和光路复通均不能代替交回。

## 五　全舰配平　#10

[全舰模型与装卸计算](https://github.com/askio78/digital-universe/blob/96b8206baca91728326f2b0a7cee9d0edcc87433/projects/astra/olympus/shipBalance.js)按 X 向尾、Y 向背、Z 向左舷，以 (340,0,0) 为参考，按平行轴定理移至总重心。输出六项惯量、旋转件角动量估值、三机推力份额与偏矩。实况读 K1、弧底和在位状态、实际归库艇、环相位、储气、人员与库存。未展开的功能区人员和部分货物按参考位近似。燃料按能量余量折算，不能推出航程。干船、各环、母港与子舰等均有可替换预算。

[导出的配平样本](Olympus-V0502-Balance.json)来自本次隔离测试，不含用户个人存档。在“配平”页可重新导出 192 工况 JSON。标准比较统一满能源，三档弧底 × 八种子舰在位 × 四种机库 × K1 空或当前，两机库每侧八位。标准矩阵不叠加瞬时库存与现场人员，另列实况快照。默认两座 K1 时，模型范围 39,623.21652–41,863.21652 t。三机按 Y/Z 安装点分配，取 0.35 m/s² 试算，最低可用合推力上限为等推额定的 83.11%，不可理解为尚余 83.11%。只有主动启用才联动现役模拟喷流，超限或损管停用。未移动配重、未接管母舰飞行。实际质心测量、偏载验证、制动与机动许可等仍待补齐。

## 六　全舰复验和归档

- 共享实现和结构变动触发全检。124 个源码测试文件、13 个验收计划测试及 10 项浏览器操作场景。保留 V0.44.0 完整基线、V0.49.0 周期以及 V0.50.1 的原始结果。六阶段各有源码复原点，对末段独立安装锁定依赖重建。
- 同一角色关闭传送完成 131 个常设站、两个选装站、舱外进出、双舷机库转场、三档弧底登舰往返。126 个默认安全落点另验。原路网的 48 种配置共 6,384 个往返均可达，另枚举 395,280 组撤离组合。新两段分开做烟侵、失压、卡开、供电、气量守恒与门槛测试，未将原组合数冒充新增故障覆盖数。
- 定稿 [foreRelease.py](https://github.com/askio78/digital-universe/blob/96b8206baca91728326f2b0a7cee9d0edcc87433/projects/astra/olympus/acceptance/foreRelease.py) 从登舰开始，两侧均在 X132 卡开、前轴双区失压时步行到达安全端，实测最大步长 0.45 m，两门不并开，复压后再入舱返回。双舷失联现场停机。另复核 32 组双舱故障、12 个交回临界值、8,910 个生活供给时点及 131,072 组权限判断。
- 保留第一阶段四项修复、实采和交班代际，检验 01 泊位、双舷机库、B1 浓液、HAD-01、P-01、分流、矿料、制造、盖亚与医疗。无个人存档写入。模型和工程包不包含使用者实采或医疗记录。
- [操作手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0502-Guide.pdf) · [计划表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0502-Plan.xlsx) · [运行标签](https://github.com/askio78/digital-universe/tree/v0.50.2) · [验收历史](acceptance/history.md) · [恢复](../library/RECOVERY.md)。完整包、六阶段包及验收增量在私人原目录按版本追加，报告另计。归档不代替舰长签收。第三批、机务、地表、子舰全面接通与远航均未开工。
