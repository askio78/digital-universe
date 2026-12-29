# 奥林匹斯号 · D++ 全景式旗舰指挥中心

**档案 2.10 · D++ 全景式旗舰指挥中心评审**　现役 V0.50.2 未改。保留 D+ 布局与双舷壁屏，只评审三段宽景窗、外装甲和失压隔离。待舰长确认，未施工。　2026-12-29

[舰长开闭演示](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/capt/demo) · [同镜头](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#wipe/capt) · [大厅纵深](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/hall) · [双闸回放](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/lock/breach) · [九页图册](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/review.pdf) · [工作表](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/Olympus-Review-2.10.xlsx) · [复算明细](verification.json) · [构建步骤](../../../projects/astra/reviews/panorama-210/README.md) · [D+ 原案](../bulkhead-209/README.md)

![同眼点、全厅和护板半闭](poster.jpg)

## 观察顺序

1. [舰长落座](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/capt/open) → [原位滑动对照](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#wipe/capt) → [纵深对照](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#all/hall)。拖动转头，滚轮缩放。D 键切换方案，R 复位，F2 专注。专注时按空格可启动或停止循环。
2. [单段闭合](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/front/left-shut) → [半闭](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/front/half) → [全闭](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/front/closed) → [舷外影像](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/capt/backup)。可选左、中、右或全部，拖动行程、暂停、反向。右上角只模拟外部取景，未接入导航。
3. [窗组分解](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/rig/half) 可旋转，蓝内绿外，层距放大。切换「外层破损」「导轨卡滞」或「装甲失电」，点「清除演练」复位。复位只影响评审。切换普通镜头保留演练状态。
4. [贯穿有电](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/lock/breach) 与 [贯穿失电](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/lock/outage) 对照。拖动回放时间，检查橙色受损侧闸、青色安全侧闸与金色样点。色面高度只表示闸门状态。

## 布局与视野

中央 9 米、翼窗各 2.4 米，分隔框各 0.30 米。D+ 舰长原位水平开口角约 22.3°，D++ 三窗合计约 53.3°。双层独立承压为设计目标，三组装甲仅作遮护。 舰长眼点距前窗 13.62 米，偏左 1.01 米，眼高 1.18 米。D+ 开口约 5.39 米。以眼点至窗面左右边缘的方位角差计，左、中、右分别约 8.89°、36.40°、7.98°。含框跨度 14.4 米，对应 55.52°。未扣角撑、框厚、反光及人员遮挡。保留 16 个岗位、三级高差 1.50 米、左右舷壁 4.72 × 2.25 米大屏与前方复示。原中央 5 米样线只适用于旧中区，开启投影仍可能遮挡。

## 承力与气密

| 区段 | 名义面积 m² | 全压差合力 kN | 单梁线载 kN/m | 跨中弯矩 kN·m |
|---|---:|---:|---:|---:|
| 中央 9 × 2.98 | 26.82 | 2708.82 | 150.49 | 1523.71 |
| 每翼 2.4 × 2.57 | 6.168 | 622.97 | 129.785 | 93.45 |

取外界真空、舱内 101 kPa，名义矩形面积 39.156 m²，合力 3954.756 kN。假设板条竖向传力，上下梁均分，简支梁按 qL²/8 估算弯矩。每处中翼交接节点单梁端组合反力约 833 kN。两个框柱、上下梁和端框须将载荷闭合至舰首原肋，避免以灯架或屏框承力。中央跨优先验挠度、框角应力、紧固件拔出和单层破损重分配。未给材料许用、边界刚度、冲击、热循环与疲劳参数，不能判定强度通过。

每层分别承担全压差。模型每层厚 34 mm、净层距 62 mm 仅示意。名义密封线每层 43.84 米。建议三段各自双道密封、独立夹层测压和泄漏定位。单层破损仅假设另一层完整，锁定该段待检。共框变形、温差、破片连带损伤、密封压缩量和允许漏率需单独验证。双层贯穿直接按 BR 漏气处置。复压前先隔离、修补、独立检漏、确认压差与空气质量，禁止以装甲到位解除联锁。

## 装甲与改装

18 片刚性板，三组独立，上下各三片错轨。全程 3.6 秒只供演示。101 个板位检查得到最小板身间距 21 mm、板身到外层窗 88 mm、收起退让 40 mm、闭合搭接 44 mm。未计导靴、传动、偏斜与热变形。卡滞只锁故障段，失电停在原位。需补物理锁止、独立限位与人工解脱。护板不参与气密。

380 个登记框筛查未触及其他登记功能区。三套装甲盒伸出舰桥登记框，左中右包络分别命中原舰首 24、39、23 个三角面，窗框分别命中 11、16、10 个。命中是复核位置，不能据此认定穿透深度或直接开孔。先做真实壳面剖切及装甲、梁、线束、检修抽换、保安电源、散热和质量配平复核。保持母舰外形、B1 回运线和改装空间。

## 现役 BR 模型与撤离限制

复用 BR 832 m³、缓冲舱 128.304 m³、闸位 X94.68 至 97.38。压力步长 0.05 秒，每 0.1 秒记录。按现役漏率演示，未按新破口面积和新舱容标定。两工况约 0.65 秒双闸均闭，此后未同时开启。20 秒时 BR 均约 15.16 kPa。

- 有电时样点从舰长位 X92.62 开始，4 秒后按压力边界向后移动，9.45 秒转到安全侧。其余 20 区维持正常，未允许带漏提前解封。仅检验压力互锁，未模拟真实绕行座椅、穿门和多人撤离。
- 贯穿并失电时样点滞留。五个占闸采样点均拒绝启动隔离。BR 故障后不能同时注入第二处 AX 故障。须补独立保安供电、手动均压、清闸移交、双区隔离、伤员与工蚁避让，再检双井共因。
- 五条路线上新构件按 1 cm 步长筛查。前横坡穿过灯座平面投影，计入高度后距 2 米人员包络上方仍有 1.5565 米。屏框短抽 0.24 米后局部余宽 0.9925 米，未计人和工装。既有瓶颈如下，宽件半径 0.45 米另扣 5 mm。

| 样段 | 长 m | 控制位置 | 单人余量 m | 宽件余量 m |
|---|---:|---|---:|---:|
| L01 | 8.31 | 舰长 | +0.490 | +0.2997 |
| 左侧坡 | 23.53 | 航迹分析官 | +0.110 | -0.0796 |
| 前部横坡 | 22.35 | 横坡出口台沿 | +0.045 | -0.1450 |
| L01-B | 8.31 | 舰长 | +0.490 | +0.2997 |
| 右侧坡 | 23.53 | 热控官 | +0.110 | -0.0796 |
| PM-E 末段 | 1.13 | 航迹分析官 | +0.024 | -0.1659 |

按 101 kPa 估算总推力 3.955 MN。装甲盒与原舰首表面交叠，承力、气密未放行。BR 失电可封闸但样例未脱险。须补独立救援、占闸与多区故障、L01 闭门、X100 共因、PM-E 操作及宽件无传送实走。 133 处往返仅为拓扑核验，主梯停用仍有备用连接，双梯同时失效则不通。须从岗位实走至安全区并验证无人值守持续运行。建议保留 D++ 视觉布局，先关闭上述安全问题，再由舰长单独授权施工。
