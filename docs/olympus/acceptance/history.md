# 奥林匹斯号 · 历史验收记录

## 2027-01-02 · 2.30 · 第三阶段全舰实体通行

[V0.53.0](https://github.com/askio78/digital-universe/tree/v0.53.0) · [715af23](https://github.com/askio78/digital-universe/commit/715af231202c423e3257070d4b2068dcad813f3a) · [全检登记](history/v0.53.0.json) · [实舰复验](../passage-530.md) · [量测](../passage-530-checks.json)

第三阶段全舰实体通行工程，按 2.29 确认顺序完成六批八处。直接改动、专项、回归与空目录恢复逐批通过。各批均触发全检。正式版从 v0.52.3 汇总 126 个变化输入，完整副本核对 210 项，含 159 个源码测试文件、25 个浏览器任务，另记 10 个实走场景。 原包及回读包分别在空目录完整重建和复验。舰长复验单列，V0.54.0 的周期全检维持原计划。

## 2027-01-02 · 2.28 · 06 号双舷机库医疗转运

[V0.52.3](https://github.com/askio78/digital-universe/tree/v0.52.3) · [749219e](https://github.com/askio78/digital-universe/commit/749219e2b94dd4db2e27dde56a62a0d976e4769d) · [全检登记](history/v0.52.3.json) · [实舰操作](../lift-523.md) · [量测](../lift-523-checks.json)

从 V0.52.2 核对 474 项输入，变化 33 项。共享风险触发全检。修正损管副梯映射和末帧耗电后，194 项全部复跑通过。独立复算 976 次失电，安全边界见量测。两个来源的完整工程与六批均已空目录重建，页面逐字节相同。个人复验待舰长进行。

## 2027-01-01 · 2.26 · 08 号下层避难

[V0.52.2](https://github.com/askio78/digital-universe/tree/v0.52.2) · [866bc2b](https://github.com/askio78/digital-universe/commit/866bc2bb83adbd19ab642039160ccdf5304316f8)　[验收证据](history/v0.52.2.json) · [复验入口及实拍](../refuge-522.md)。共享通行、损管与供电触发全检。183 项通过。关闭传送实走 X02，四人从隔离至全员入座 28.00 舰秒，断电后原位制动。核 480 次失电、6 次返程再失电及 05 交叉放行。6,624 次往返路网签名与 V0.52.1 一致。两端均已空目录还原和重建完整工程与六批源码。待舰长复验。

## 2026-12-31 · 2.24 · 05 号主轴绕行

[V0.52.1](https://github.com/askio78/digital-universe/tree/v0.52.1) · [84cb64e](https://github.com/askio78/digital-universe/commit/84cb64ec5b95013e5e9c7be30a7cc679835dfef2)　[验收证据](history/v0.52.1.json) · [复验入口及实拍](../bypass-521.md)。共享通行、损管与供电触发全检。143 个源码测试文件、10 组航次、16 项浏览器专项通过。主轴隔离后经 X313 或 X245 绕行，人车分时，双断待援。59,475 帧车体量测、570 次停控复验。全舰通行签名及同舰时模型导出与 V0.52.0 一致。完整工程和六批源码均已在本地与云盘回读目录重建。待舰长复验。

## 2026-12-31 · 2.22 · 07 号短井出口

[V0.52.0](https://github.com/askio78/digital-universe/tree/v0.52.0) · [82d94ab](https://github.com/askio78/digital-universe/commit/82d94abe3c126fb75f5defe6fe6f57ac21a0363d)　[验收证据](history/v0.52.0.json) · [复验入口及实拍](../shaft-520.md)。公共通行和累计第五版触发全检。139 个源码测试文件、10 组实走航次、15 项浏览器专项与六批回退检查通过。双向三轮，6,096 帧实装网格，750 次故障保护。原有 23 个固定入口、19 个 GLB 和历史评审保留。本地与私有备份分别从空目录重建通过。待舰长复验。

## 2026-12-30 · 2.20 · 工程瘦身与架构整理

[V0.51.5](https://github.com/askio78/digital-universe/tree/v0.51.5) · [7152b65](https://github.com/askio78/digital-universe/commit/7152b650ac7dc40191fa21332c3b0da5f6863674)　[完整验收证据](history/v0.51.5.json) · [六批记录](../maintenance-220.md)。运行入口与公共路网改动触发全检。135 个源码测试文件、10 组航次、14 项浏览器专项、跨版库存与同舰时导出通过。完整工程及六批源码均经本地和云端回读独立恢复。舰长复验与第 03 阶段施工另行确认。

## 2026-12-30 · 2.17 · 整板与单机告警

[V0.51.4](https://github.com/askio78/digital-universe/tree/v0.51.4) · [706c01a](https://github.com/askio78/digital-universe/commit/706c01aad2039d159a95362e05663ec863ab5e98)　[完整验收证据](history/v0.51.4.json) · [操作与实拍](../flagship-514.md)。共享显示循环触发全检。134 个源码测试文件、13 项工具测试、10 组航次工况及专项验收通过。三联主推分别报障与复测，装甲按板件标红，原始测量和历史独立保留。实走、离线恢复和重建通过，待舰长复验。

## 2026-12-30 · 2.16 · 逐板装甲破损测绘

[V0.51.3](https://github.com/askio78/digital-universe/tree/v0.51.3) · [b52221d](https://github.com/askio78/digital-universe/commit/b52221d1dc8e7f0c2d27337a75d96049cc9cbda4)　[完整验收证据](history/v0.51.3.json) · [操作与实拍](../flagship-513.md)。共享模型和主循环触发全检。134 个源码测试文件、13 项工具测试、10 组航次工况与专项实走通过。三档各 676 个板面，跨缝、量测、随动、复测与历史留存均验证。圆台到各站往返共 6,624 组。完整包与末阶段源码分别重建通过。待舰长复验。

## 2026-12-29 · 2.15 · 全息态势台

[V0.51.2](https://github.com/askio78/digital-universe/tree/v0.51.2) · [835f4c3](https://github.com/askio78/digital-universe/commit/835f4c3904dcaf0949976431b8719b291c54de01)　[完整验收证据](history/v0.51.2.json) · [操作和实拍](../flagship-512.md)。共享通行、配电和主循环触发完整验收。131 项源码测试、13 项工具测试、10 组浏览器工况，189 组定位和 6,624 组圆台往返。完整包和末阶段源码分别重建通过。待舰长复验高位横向视线与上版自由通行。

## 2026-12-29 · 2.13 · 通行修复

[V0.51.1](https://github.com/askio78/digital-universe/tree/v0.51.1) · [ccac30e](https://github.com/askio78/digital-universe/commit/ccac30ea778f897bcbfa71c71d4c1c044c1b5945)　[完整验收证据](history/v0.51.1.json) · [同机位对照与复现](../flagship-511.md)。舰桥加入自由步行和实装表面回归，周期仍为 V0.54.0。

## 2026-12-29 · 2.12 · 正式版

[V0.51.0](https://github.com/askio78/digital-universe/tree/v0.51.0) · [05463f2](https://github.com/askio78/digital-universe/commit/05463f22aef26f1befb01499cc7b4f3eaa869eba)　[完整验收证据](history/v0.51.0.json) · [实装与边界](../flagship.md)。L01 与 D++ 纳入常规验收。下一次周期仍为 V0.54.0。

## 2026-12-29 · 2.11 · 三维评审

[复算](../safety-211/verification.json) · [结论](../safety-211/README.md)。原 2.10 复算逐字节一致。核 380 个登记框、舰首原网格、两种主梁、三窗五种边界、两侧短闸 9 种场景。12 组关联测试通过，浏览器 61 个视图，原稿同视口下舰长、大厅和侧廊相机一致。下梁、回接与原壳仍有交叠。34 毫米仅占位。须核强度、漏率、独立供气与续航、临时隔离、异地接应、伤员转运和无传送实走。 第二级，不计正式版周期，未关闭 P0。

## 2026-12-29 · 2.10 · 全景窗专项评审

[复算数据](../panorama-210/verification.json) · [结论与边界](../panorama-210/README.md)。重新生成 2.09 基线并比对，复核 380 个登记框、原舰首、101 个装甲板位、5 条通路样线与 BR 有电和失电各 20 秒。12 组关联测试通过。浏览器 90 组视图，四个 D+ 对照镜头像素一致。按 101 kPa 估算总推力 3.955 MN。装甲盒与原舰首表面交叠，承力、气密未放行。BR 失电可封闸但样例未脱险。须补独立救援、占闸与多区故障、L01 闭门、X100 共因、PM-E 操作及宽件无传送实走。 第二级方案，不计正式版周期。

## 2026-12-29 · 2.09 · 舷壁屏独立评审

[复算数据](../bulkhead-209/verification.json) · [范围与限制](../bulkhead-209/README.md)。保持 2.08 的 D 几何基准。重复执行 2.08 复算，位置及结果一致。增测 16 岗看屏、侧墙装配、检修与 380 框核查，84 组浏览器视图及 8 项关联测试通过。现役版与个人存档不变，不占第五版周期，无动态与施工验收结论。

## 2026-12-29 · 档案 2.08 · 旗舰指挥中心独立评审

[证据](../flagship-208/verification.json) · [范围](../flagship-208/README.md)。2.07 复算一致，8 项关联测试通过。复核 133 个现役目标往返图、380 个登记框、原舰首三角面、三案 48 席平面和前窗视线。补入原位封堵后，B 旧绕行线冲突，B+ 单人最窄余量 20 mm。D 下层转运仍受限。L01 闭门穿越、X100 共因与 PM-E 高度、救援尚未放行。 本轮无运行改动，未作周期全检，正式版计数不变。

## 2026-12-29 · 档案 2.07 · 独立评审

[证据](../command-207/verification.json) · [边界](../command-207/README.md)。现役 V0.50.2 运行输入未变。四案 5 个视角，三候选各 16 个近景，四案联屏 5 个视角。复核 133 个既有目的地往返图、8 项关联测试、48 席平面、B 双侧样线与 PM-E 支线。宽包络未通过，L01 与 X100 未销项。未执行正式版全检，不推进版本计数。

[验收规则](README.md) · [依赖表](modules.md) · [开发日志](../../library/LOG.md) · [恢复方法](../../library/RECOVERY.md)

只登记有原始依据的结论。每个正式运行版一行、一份可追溯的输入快照。档案和评审另记，不占五版周期。完整记录按施工末段和正式发布标签交叉核对。

**2026-12-28 · [2.06 空间评审](../space-206/README.md)**　沿用 V0.50.2。8 项关联测试，24 视图，380 项占位与 GLB，133 个目的地路网往返。独立重放 L01 穿门仍成立。未验收新增通道、满编或承力。不占正式版周期。[证据](../space-206/verification.json)

**2026-12-28 · [2.05 阿波罗二级比选](../apollo-205/README.md)**　10 项关联测试通过。审查 2,001 个截面采样点每框、双舱与原设备、24 块辐射面、收展、失压和 133 个目的地的拓扑。见[复算记录](../apollo-205/verification.json)。不代替实装验收。

**2026-12-28 · [2.04 阿波罗二级评审](../apollo-204/README.md)**　现役 V0.50.2 不变。12 项关联测试、8 章 26 个交互视图、四处穿壳、双翼各 401 姿态、133 个目的地通路与五组电量账见[专项复核](../apollo-204/verification.json)。未验收实装，不推进周期。

**2026-12-28 · [2.03 二级独立评审](../life-203/README.md)**　沿用 V0.50.2 基线，14 个关联测试文件通过。能源、供水、凭据、通道和检修见[复算](../life-203/verification.json)。不作实装复验，不占用正式周期。

**2026-12-28 · [2.01 二级独立评审](../rescue-201/README.md)**　复用 V0.50.1 验收快照，13 项现役关联测试通过。独立图稿和[复算数据](../rescue-201/verification.json)仅作选型依据，未验证实装，不占正式周期。

| 日期 | 运行版 | 提交 | 范围 | 结论与证据 |
|---|---|---|---|---|
| 2026-12-25 | [V0.44.0](https://github.com/askio78/digital-universe/tree/v0.44.0) | [72ca795](https://github.com/askio78/digital-universe/commit/72ca795f1f998aa924118635bbd133e5eb4d59cd) | 全舰，周期起点 0 | 原发布通过 · [输入与摘要](history/v0.44.0.json) · [原日志](https://github.com/askio78/digital-universe/blob/v0.44.0/docs/library/LOG.md) · [实装边界](../poseidon.md) |
| 2026-12-25 | [V0.45.0](https://github.com/askio78/digital-universe/tree/v0.45.0) | [963f9e0](https://github.com/askio78/digital-universe/commit/963f9e0255b15cfe2815f7affdf0465c6065626a) | 共享库存、全舰入口、电热触发完整验收 | [275 项输入](history/v0.45.0.json)，96 文件、10 场景、六岗及分代专项。[实装](../flow.md) |
| 2026-12-26 | [V0.46.0](https://github.com/askio78/digital-universe/tree/v0.46.0) | [da5c20b](https://github.com/askio78/digital-universe/commit/da5c20bfbcaa79fe3dee5e3fb01cffdf5ac2c80f) | 公共舰时、库存及供能触发全检 | [285 项输入](history/v0.46.0.json)，100 个测试文件、10 组场景、单批与旧代复验。[实装](../demeter.md) |
| 2026-12-26 | [V0.47.0](https://github.com/askio78/digital-universe/tree/v0.47.0) | [147cf23](https://github.com/askio78/digital-universe/commit/147cf238146f4a801fd50fc347d380e5fd9eb6f7) | 共享舰时、电热、通行及库存触发全检 | [295 项输入](history/v0.47.0.json)，104 个测试文件、10 组场景、4 个专项。[首件与限制](../forge.md) |
| 2026-12-26 | [V0.48.0](https://github.com/askio78/digital-universe/tree/v0.48.0) | [2c8af07](https://github.com/askio78/digital-universe/commit/2c8af0793912e5d23b6e072fc2fbc7e036e19956) | 入住里程碑、救援结构及公共系统触发合并全检 | [327 项输入](history/v0.48.0.json)，109 个测试文件、六岗撤离、124 + 2 站、三批试住与避让联锁。[盖亚与限制](../gaia.md) |
| 2026-12-27 | [V0.49.0](https://github.com/askio78/digital-universe/tree/v0.49.0) | [3378ccf](https://github.com/askio78/digital-universe/commit/3378ccf7bef03cda201ec38a22cb3a4294cbd885) | 第五版周期全检，合并结构、共享接口与医疗里程碑 | [342 项输入](history/v0.49.0.json)，115 个测试文件、128 + 2 站、双人转运、隔离接收、丙班带教和轮值补休。[医疗与边界](../medical.md) |
| 2026-12-28 | [V0.50.0](https://github.com/askio78/digital-universe/tree/v0.50.0) | [8fce506](https://github.com/askio78/digital-universe/commit/8fce506df1999efcf5341179007f98cc15c6ac9d) | 第二轮第 1 版，公共调度、跨区结构及里程碑合并全检 | [357 项输入](history/v0.50.0.json)，119 个测试文件、131 + 2 站。双舱通行、原机派工、独立直报、双停接管与核账交回。[实装与边界](../zeus.md) |
| 2026-12-28 | [V0.50.1](https://github.com/askio78/digital-universe/tree/v0.50.1) | [4f5c4d7](https://github.com/askio78/digital-universe/commit/4f5c4d77947d9aa059ca36869ff07e60b435fee6) | 母舰收尾第一阶段，公共联锁及生活账全检 | [357 项输入、17 项交付物](history/v0.50.1.json)，119 个源码测试文件、131 + 2 站。双口受困、交回、断水扩编和 175 小时短缺均复验。[结论与边界](../closeout-1.md) |
| 2026-12-28 | [V0.50.2](https://github.com/askio78/digital-universe/tree/v0.50.2) | [81d5f57](https://github.com/askio78/digital-universe/commit/81d5f57a1ae939caf70c599d642331d1cbf9bcf7) | 收尾第二阶段，前轴与跨系统结构全检 | [369 项输入、34 项交付指纹](history/v0.50.2.json)，124 个测试文件，10 个浏览器场景，Z3 / A3 实走，电热与双失联，192 组配平。[结论与边界](../closeout-2.md) |
| 2026-12-29 | [V0.51.0](https://github.com/askio78/digital-universe/tree/v0.51.0) | [05463f2](https://github.com/askio78/digital-universe/commit/05463f22aef26f1befb01499cc7b4f3eaa869eba) | 舰首 D++ 与 L01，重大结构及共享系统全检 | [391 项输入、44 项交付指纹](history/v0.51.0.json)，128 个测试文件、10 个操作场景、双室离网、X154／158 实位及 33 处净空。[实装与边界](../flagship.md) |
| 2026-12-29 | [V0.51.1](https://github.com/askio78/digital-universe/tree/v0.51.1) | [ccac30e](https://github.com/askio78/digital-universe/commit/ccac30ea778f897bcbfa71c71d4c1c044c1b5945) | 舰桥阶梯及自由通行，共享逻辑全检 | [393 项输入、49 项交付指纹](history/v0.51.1.json)，新增实装网格检查与 146.97 m 按键实走。[现场复验](../flagship-511.md) |

## V0.44.0 完整验收基线

由档案 1.82 正式发布记录、六阶段施工记录、隔离复验输出及 08 同提交私有报告整理。以下数据来自该次验收。档案 1.83 复核来源和指纹，未重跑全舰。阶段末为 `663bac2`，含最终档案与成品的发布提交为 `72ca795`。

| 范围 | 当时实测通过 | 复用边界 |
|---|---|---|
| 源码与运行环境 | 92 个 Node 测试文件，10 个隔离浏览器场景。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 / SwiftShader | [快照](history/v0.44.0.json)保存 162 个源码、92 个测试、页面模板和 8 个外部输入，共 263 项 SHA-256，另列 6 个验收脚本指纹 |
| 人员与损管 | 无传送往返 110 个默认点、2 个选装点，108 个工作点。21 舱区、331,776 组撤离路由。主梯停用、备用通道、双闸、离岗与黑启动 | [通行复测](../continuous-access.md)限单人。G01 全段隔离时下层到 HX-S 待援，未验多人救援 |
| 舰体与机务 | 母港 C 弧底 18 / 24 / 30 m，9 条冷移、16 条直出、K1、01 制动与回接、双舷转场 | [母港](../port-c.md)、[泊位](../berth-01.md)和[机库](../twin-hangars.md)按实装包络，01 的试验限值不外推 |
| 水务、库存和交接 | P-01 管送 4 kg、B1 另发 2 kg，HAD-01 侧取。21,110 次状态核对，含 2,214 次三方并行。失电保位、重载复验、人工复通、唯一签收。V3 独立写入，保留 V2 / V1 | [原案与实装](../poseidon.md)保持 X02 封帽断开，HAD-01 只收箱。未验证旋转接头、制造公差或实物流体 |
| 发布与恢复 | 18 项线上文件、201 条发布资产校验、六阶段源码、534 个工程文件空目录恢复，重建及专项复验 | [恢复指引](../../library/RECOVERY.md#波塞冬固定试验管与库存恢复)。08 私有报告按版本和提交短号查找，不公开个人存档和云盘链接 |

早期记录按当时范围保留。可查 [V0.38 双舷](../../library/RECOVERY.md#v0380-及后续施工)、[V0.39 一体化](../../library/RECOVERY.md#从-v0390-开始的一体化验收)、[V0.40 泊位](../berth-01.md)、[V0.41 能源](../prometheus.md)、[V0.42 气密](../pressure.md)和 [V0.43 哈迪斯](../hades.md)。旧版资料不补签为当前完整基线。

## 档案专项

| 日期与修订 | 变更 | 本次复核 | 继续沿用 |
|---|---|---|---|
| 2026-12-25 · 1.83 | 规则、依赖表、历史输入、选测与浏览器参数 | 核对 263 项指纹、全表归属、计划与失效用例。隔离运行 `--pilot --pilot --intake`，P-01、干式抽换和 HAD-01 通过，重复项只执行一次。见[日志](../../library/LOG.md)及 08 同提交报告 | V0.44.0 运行页面、其余实装与验收结论。没有新增运行版 |
| 2026-12-25 · 1.84 | [洁污分流与旋转接口三维稿](../flow-045.md)，初稿 45° 撞桁架后改线 | [专项复算](../../../projects/astra/reviews/flow-045/README.md)通过。M01、两路各 720 相位和整圈投影、W05、预留区、16 组关联测试及现役单人换舷往返。见[原始值](../../../projects/astra/reviews/flow-045/clearances.json)和[日志](../../library/LOG.md) | 运行输入相同，沿用 V0.44.0 完整验收。未验新孔密封、实管液压、反向货运和多人通行。等舰长确认 |
| 2026-12-25 · 1.86 | [得墨忒耳三维评审](../demeter-046.md)，排除侵入后承力架的直列位 | [专项复算](../../../projects/astra/reviews/demeter-046/README.md)，12 个关联测试文件、关闭传送实走 20 站、26 个视图状态和 9 种视口通过 | V0.45.0 输入无变化，复用正式记录。新载荷、拆解、实采及故障联动未施工 |
| 2026-12-25 · 1.87 | [全舰扩建规划](../expansion-046.md)，排除侵入 W05 回程的 1.86 左舷位 | [专项复算](../../../projects/astra/reviews/expansion-046/README.md)，两趟各 301 帧、三档弧高、八种选装、六组电热、七个关联测试文件及 12 项规则。16 站无传送到岗与返回，23 个评审视角与九种屏幕尺寸 | V0.45.0 运行输入未改。保留 1.86 单批工艺依据，原拟建位置失效。下接段、工业舱及其通路均未投运 |
| 2026-12-26 · 1.92 | [人机协作第二轮](../crew-048.md)，现役 V0.47.0 | [专项复核](../../../projects/astra/reviews/crew-048/README.md)，18 组关联测试、五底盘、12 人、2,523 个避让样点、25 视图与 9 种窗口。1.91 原通路证据复用，未施工 |
| 2026-12-27 · 1.94 | [医疗与轮值三维评审](../med-049.md)，现役 V0.48.0 | [专项复核](../../../projects/astra/reviews/med-049/README.md)，18 个关联测试文件、40 组机库工况、六岗封门、隔离互锁和患者交班。 | 保留 v0.48.0 的 327 项输入与全舰验收，未施工，不占正式版周期。 |
| 2026-12-26 · 1.91 | [盖亚三维评审](../gaia-048.md)，现役仍为 V0.47.0 | [专项复算](../../../projects/astra/reviews/gaia-048/README.md)，16 组关联测试、20 站单人实走、六工位断门、三档母港、12 人班表、七日试算、26 种视图和 9 种窗口。新通道和多人未实装 |
| 2026-12-26 · 1.89 | [首件三维评审](../forge-047.md)，现役仍为 V0.46.0 | [专项复算](../../../projects/astra/reviews/forge-047/README.md)，15 组关联测试、20 站实走、三档母港、16,301 姿态、3 组供电、21 视图及 9 种窗口。新工单和气密装置未实装 |
| 2026-12-27 · 1.96 | [宙斯与雅典娜定案](../zeus.md)，现役仍为 V0.49.0 | 命名分类、四级权限、六段前置顺序、计划表、交接链接、摘要和增量恢复。无运行输入变化 | 沿用 [V0.49.0 全检](history/v0.49.0.json)，不新增运行版次。未来施工另验 |
| 2026-12-27 · 1.97 | [V0.50.0 宙斯与雅典娜三维评审](../zeus-050.md) · 现役 V0.49.0 | [接口与复算](../../../projects/astra/reviews/zeus-050/README.md) · 32 组来源，20 项权限判例，20 项路线，222 个抽换位置，四闸 5,604 次采样，15 份关联测试，25 个视图状态。 | V0.49.0 运行全检与历史存档。布局待审，完工后母舰收尾待启动。 |
| 2026-12-28 · 1.99 | [母舰十组排查](../audit-199/) · 现役 V0.50.0 | 比对 357 项输入及 12 项交付物。复用实走，补 6,384 项双向路网、双舱 12 工况、16 支路、七日联算与两次隔离页面。发现四项故障，其余 16 项分列。[待审方案](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#findings)未施工，不计周期、不作签收。 |

## 后续怎样留档

1. 阶段记录随[日志](../../library/LOG.md)保存。建议一行写清「日期、阶段提交、对照点、变更与影响、执行命令和结果、复用来源和原因、未决与修复、复验、备份」。同一输入的有效结果可合并。专项失败保留原结果，补记复验提交。
2. 正式候选使用 `python3 -B projects/astra/olympus/acceptance/plan.py --release v0.45.0 --draft`，版本号按实际替换，保留本次 `--include` 和 `--risk`。先在历史目录外保存输出。`pending` 是草稿，不能用于下版。候选输入或范围变化后须重算，重新核对受影响证据。
3. 在 `evidence` 填入下表。按版公开摘要，路径、账号、存档与私有链接仅存 08。复用须追到最近一次真实通过的版本、提交和工况，逐版核对中间记录。证据失效则补验。没有复用项时明确记为无。
4. 正式发布和恢复通过后，在后续档案提交写入 `history/v版本号.json`。填写正式标签对应的 40 位提交、日期、`status=passed`，保留 `previous`、`scope`、`plan`、`inputs`，本页追加一行。记录提交与运行标签分开，避免自指。同步日志及增量备份。禁止回写旧标签、改动旧结论或把草稿放进正式目录。

| 字段 | 应记录的内容 |
|---|---|
| `tested` · `safety` | 实跑与新增场景、结论、输出位置、故障与复验。实体往返、离岗、应急、联锁和库存 |
| `reused` · `review` | 沿用范围及原版实测出处、输入与条件未变依据。每个间接引用键逐项填写补跑结果或复用原因 |
| `environment` · `limits` | 体检、构建与浏览器环境、证据适用边界、未验证功能和计划 |
| `links` · `restore` · `backup` | 正式版本、页面与日志，解包、重建、复测结果，GitHub 与 00 / 03 / 08 校验、摘要和报告索引 |

工具检查记录结构与衔接。证据内容、实际接口和验收结论由维护者核实。
