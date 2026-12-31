# 奥林匹斯号 V0.52.0　07 号短井出口

**工程档案 2.22　2026-12-31　第三阶段首个施工点，待舰长复验。** 本次批准范围为 X321.45 短井出口。保留两座短井、共桥、原门、主轴及 AS 医务段，不拓宽承压口，不新增传送点。05 绕行、08 下层避难、自动诊断及其他点位另行确认。

## 舰长复验

[![正式版医疗台独立演练的担架回转与门前保护读数](shaft-520.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07turn)

图为正式网页在 1440 × 900 窗口内的回转演练。使用项目原有母舰及医疗模型和 Three.js，截图依照[素材许可](../../LICENSE-ASSETS.md)。

[从清场开始](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07)　[回转](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07turn)　[反向](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07back)　[车过闸](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07gate)　[失联](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07fault)　[同断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07dual)　[超限](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07stop)

以上链接在正式版内启动独立演练。用鼠标拖动旋转，滚轮缩放。按「跟随」回到自动视角，可暂停或直接看某一轮。F2 收起界面，Esc 恢复或离开。切换方向、故障场景和偏心量会重开演练，不会改写本航次。原[二级动态方案](shaft-221/README.md)保留时间条及原始假设。

| 动作 | 应看到的结果 |
| --- | --- |
| 选「短井 → 主轴」，看待位、回转和闸心 | 人员与 MYR-13 退至黄框。清场核验至少 5 秒。护送员在 C4 台内侧握，离开井壁后转为端握。在回转区放开握把，避开扫掠圆。 |
| 依次看前护送、导向车、后护送 | 每轮按开门、进入、双门闭锁、另一端开门、出闸、复闭计数。三轮复闭后重组，经主轴到 X316，记录三人到站。 |
| 选「主轴 → 短井」 | 从 X316 向接收位行进，B 门先开。三轮逐次通过，导向车退出后逆向回转，回到 C4。 |
| 在「失联待援」中先按复通，再恢复通信 | 失联时复通应被拒绝。恢复通信后继续驻车，人工核准才续行。故障停留仍耗气，禁止自动抵达或复位。 |
| 选择「原门与桥同断」 | 监护、制件、交班、水站、观察、维修六岗保留待援状态。演练不替他们签收到达。 |
| 偏心选 50 mm、60 mm，最后归中 | 50 mm 尚余 8.51 mm。60 mm 越界约 1.49 mm，回转区标红，禁止调度。红色纵条标记喉口不能并行的范围。 |

### 实舰值守

从[实走到主轴 X316](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#walk/ax316)或登舰开始，保持传送关闭。按 Shift + M，选「07 窄闸」并确认处于「现役值守」。现场观察可用「到主轴 316 m 实走」。镜头只改变观察位置，医疗组、其他舰员与设备继续按同一舰时推进。

- 现役使用原有盖亚试住、P01 登舰及值班记录。需舰长加 12 名舰员，G04、G06、G07 适岗，通信、视线、制动、门锁、双路保障及工蚁驻车条件满足。已有医疗工单、岗位不适任、补休欠时或通路中断时不可抢占。可撤销尚未发车的调度。
- 三人分别沿实际路网到起点，齐备后申请占用。请退出短井通道和主轴接收区。原本在场的玩家可以自行退出，后来者在边界等候。让行人员保留原路段进度，工蚁退让及归位扣电，期间不充电、不派新单。
- 本地护送从 cDown 至 ax316，或反向运行 28.60 m。三人点名与 AS 单床签收分账。原 O2、M02 等起点到医务段的工单保留腕带、接收、双签和归舱流程。完成护送后如有补休欠时，应先归舱补休。需要立即看反向时使用独立演练。
- 关闭医疗台不取消实舰任务。任务和待援现场属于当次运行。保留原存档代际与保护条件，未实现中途关页后从闸心继续。需要留证时在面板中导出记录。不要以刷新、跳转、恢复历史或重新开演练替代实舰复通。

## 工程复算

单位为米、秒和毫米。回转中心为 X321.45、Z−9.25。两扇门中心为 Z−5.18、−2.32。现役是垂直升降门，门位取自两端共用状态，通行检查采用全开反馈。每轮 22 秒是正常时序下限，门未到位或受阻则等待。三轮共 66 秒。评审的 80 秒仅涵盖回转、对位、三轮和重组。实装还包含清场、落地段、主轴换向与交接。集结、等待和故障时间另计。

| 检查 | 计算及结果 |
| --- | --- |
| 车体与握持 | 原侧灯超过标称边缘 5.5 mm，已收回。床架 2.00 × 0.65，握把轴高 0.965，端握位置 ±0.982，侧握杆 ±0.307。复算手掌位置及鞋尖外缘。 |
| C4 与坡面 | C4 台内由两侧护送，绕过车角换成端握。落地段以 3 m 消化 120 mm 高差，主轴前最后 1 m 过渡 30 mm。按前后轮接触高度求车架俯仰，按护送员各自脚下高度复核握持。 |
| 回转 | 车体四周留 80 mm，收把保护外包 2.16 × 0.81。回转直径按车体对角线加 160 mm 算得 2.262974 m。在 2.38 m 标线内居中单侧余 58.51 mm。运行放行上限为绝对偏心 50 mm。 |
| 直行与门扇 | 1.36 m 的喉口比 1.40 m 并行保护带窄 40 mm。单列收把后两侧各余 275 mm，扣 10 mm 装配偏差与 20 mm 定位偏差后每侧余 245 mm。门扇实体厚 120 mm，单次全程 0.5 秒。 |
| 制动 | 护送车全段限速 0.55 m/s。按响应 0.125 s 和恒定减速度 1.25 m/s²，响应行程 68.75 mm，制动滑行 121 mm，共 189.75 mm。闸心单端毛余量为 (2860 − 2160) ÷ 2 = 350 mm。再扣半扇厚 60、装配 10、定位 20 和停车 189.75 mm，余 **70.25 mm**。 |
| 主轴接近 | 普通主轴护送速度 0.70 m/s 在同样假设下需要 283.50 mm。07 任务把 X316 至 X318 也纳入 0.55 m/s 限速。按 X318 至 X321.45 的 3.45 m，扣整组半长 1.80 m、停车 189.75 mm、两项偏差 30 mm 和保守投影半宽 1.19 m，余 240.25 mm。 |
| 独立网格核查 | 正反向分别以 0、−50、+50 mm 试算，步长 0.125 s，共 6,096 个姿态。按实装网格量取，主轴端握外缘最远 1.724 m。保护边界仍按 1.80 m 计算。抽样中，人体或车体到未全开门扇扣除两项偏差后的最小净距为 63.95 mm。另以 0.01 s 复核路线和门位。 |

**故障复核**　在[故障专项](../../projects/astra/olympus/acceptance/shaftFailure.mjs)中，两个方向、三档偏心、每程 25 个动作分别切断通信、制动反馈、视线、锁证和清场信号。750 次均拒绝带故障复通，恢复信号后仍待人工授权，其中 360 次覆盖门扇运动。另有两次用尽备用氧，均停留待援。此处验证程序联锁，不代表机械制动器在断裂后还能停车。

**适用范围**　尺寸和动作来自当前程序及其模型。安装、停车误差、响应、减速度和偏心上限是软件工程假设。运动停止由联锁锁住姿态，滑行距离用作保守的净空预算。未模拟满载惯性、液体晃动、材料变形或真实门扇故障冲击。未作气密、实物认证、载荷试验、所有底盘通行或全舰担架疏散承诺。实体网格抽样不能替代实测。

## 分批与回退

| 批次 | 交付与检查 |
| --- | --- |
| 01　握持及公差 | [b1ec25f](https://github.com/askio78/digital-universe/commit/b1ec25fee33290bd3363b40cdb6fe07c1b567137)　实装车体、四手握持、门厚、门位和停止预算。 |
| 02　双向时序 | [0b85a9a](https://github.com/askio78/digital-universe/commit/0b85a9af36a17f6758aa4b8a1f8e7f073c13cb45)　六岗两向路由、导向车、两名护送员和三轮复闭。 |
| 03　清场避让 | [0f3b1df](https://github.com/askio78/digital-universe/commit/0f3b1df0788a43d6d63d31c202bc9e4ed5996683)　玩家、原岗人员、B01 及门槛占用。 |
| 04　实舰派遣 | [068d8ad](https://github.com/askio78/digital-universe/commit/068d8ad70937f0b44a7af0e973dcbc03146851c4)　实走集结、先清场再发车、失联保护、断桥与复通。 |
| 05　场景与操作 | [2b742dd](https://github.com/askio78/digital-universe/commit/2b742dd55ea75b9618fbeed16b28b14fa3a99c4c)　C4 侧握、坡面、升降门、医疗台剖视、实舰值守与窄屏操作。 |
| 06　全舰联测 | [v0.52.0](https://github.com/askio78/digital-universe/tree/v0.52.0)　修正端握步幅、坡面贴合和主轴最后两米限速。新增实装网格复测。正式运行与回退按整版操作。 |

验收以 [模块关联](acceptance/modules.md)和[正式记录](acceptance/history.md)为准。公共通行与计划周期均触发全检。入口、命令、实测和恢复结果见同版记录。复跑需 Node 24、Python 3、Playwright、Chromium 和 WebGL 2。已在 projects/astra 按锁文件安装依赖后，从仓库根目录运行以下命令。

```bash
python3 -B projects/astra/olympus/acceptance/plan.py --release v0.52.0 --risk shared --json
node projects/astra/olympus/acceptance/shaftMesh.mjs
node projects/astra/olympus/acceptance/shaftFailure.mjs
python3 -B projects/astra/olympus/acceptance/shaftRelease.py
```

首条命令在 v0.52.0 标签对应的运行提交上执行。登记后的 main 已收录同版证据。要查询当前与上次已验输入的差异，请在 main 执行 `python3 -B projects/astra/olympus/acceptance/plan.py --json`。

[计划表第 97 页](Olympus-V0520-Plan.xlsx)　[原评审](shaft-221/README.md)　[行动方针](plan-218/README.md)　[旧版固定入口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.5/)　[恢复步骤](../library/RECOVERY.md)

保留个人资料，使用独立空目录和与提交号对应的清单。回退运行用 v0.51.5，核查施工前文件用 [86c2567](https://github.com/askio78/digital-universe/commit/86c2567d360338efe27f7dc5686995de444b2cf6)。第 01 至 05 批仅供逐批复算，禁止将其中个别文件混回正式版。
