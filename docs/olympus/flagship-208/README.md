# 奥林匹斯号 · 旗舰指挥中心三案

**档案 2.08 · 旗舰指挥中心三案评审**　现役 V0.50.2 未动。对照 B、B+ 与 D，D 为重点候选。待舰长确认，未施工。　2026-12-29

[三案同屏](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#all/hall) · [D 全景](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/hall) · [侧廊](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/side) · [十四页图册](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/review.pdf) · [工作表 66–69](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/Olympus-Review-2.08.xlsx) · [原始数据](verification.json) · [重建](../../../projects/astra/reviews/flagship-208/README.md) · [2.07 原稿](../command-207/README.md)

![三案总图](poster.jpg)

[俯视](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#all/top) · [侧剖](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#all/cut) · [入口](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/crew) · [舰长](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/capt) · [回望](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/reverse) · [导航官](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/flight)

点击联屏标题进入单案。1–9 切换九种视角，拖动转头或旋转，滚轮缩放，R 复位，F2 专注。点席号或右侧岗位查看设备，方向键左右换席。打开通路、结构、投影和演练比较静态工况。打开演练只改变 B+ 与 D 的显示和灯光，不发出任何舰内指令。

## 空间与岗位

原 B 高差 0.40 m，B+ 高台 0.60 m，D 从井前平层进入指挥台，综合与两翼下沉 0.85 m、航行下沉 1.50 m。保留独立任务层和原有 16 岗设定。D 的下沉区与拱顶仍命中原舰首表面，须先核承压结构。 统一上层平面 23 × 18 m，局部坐标 (x,y,z) 对应舰体 (79+z,28.30+y,−x)。[B](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#B/hall) 直接载入 2.07 评审模型，非现役舰桥。[B+](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#B+/hall) 侧翼下移、主副席上抬，优先用于保持原外框的比选。[D](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/hall) 的纵深和两翼组织最符合旗舰方向，结构代价也最高。保留 2.06 任务层候选，不跨越 13 m 打通上下舱。

参考《EVA》NERV 发令所的高位指挥、围合工作区和共同观察方向。[联动场景资料](https://www.eva-info.jp/20271) 只作空间参照。画面、态势图、仪器和航行示意均来自本项目或本次原创绘制，不调用动画片段。六名坐姿人模按尺度示意，现役舰长与 12 名国际舰员编制、五型工蚁与各项存档不变。

四个航行席保留操纵杆、星图、推力杆和姿态球。中排六席负责感知、航迹、通讯、能源、热控与损管。两翼协调双舷机库、母港子舰、科研及工蚁。主副席采用独立授权和交班设备。舰长最高指挥、宙斯调度、雅典娜独立复核。两侧共享屏不代替硬停与本地仪器，详细 UI 在靠近并主动交互后调出。灯架、检修面和支承用于结构表达，尚未实测眩光、热量与供电。

## 受限条件

- 共享视窗中央 5 m 每 5 cm 采样。按 1.18 m 坐姿眼高、1.42 m 椅背及人员包络，收起与展开时 B 为 71 / 20，B+ 为 101 / 44，D 为 101 / 45。投影保守按不透明柱处理。眼高 1.08、1.28 m 另列，不把水平线换算成整窗可见率。优先巡航收起。
- 全宽下挖会碰到 Z3-line5、Z3-firestop 和 A3-firestop。D 收窄至横向 ±7.24 m，低层与拱顶三个框对 380 项登记设备未见交叉，但仍与现役舰首表面分别命中 22、4、36 个三角面。不能据此判定结构允许拆改。先核承力、装甲、气密、振动、线束、消防、配平及改装行程。
- 下表主线从指挥席后方到井门外。D 的两侧坡、前部横坡和 PM-E 末段分别计，不相加冒充整舰路线。沿线每厘米以内采样，按座桌和指定障碍平面包络扣 5 mm。正值只表明该样段通过静态初筛，负值需调整。门扇、手推担架转角、多人错车、装配和柜门全开另验。

| 案 | 段 | 长 m | 控制点 | 半径 0.26 m 余量 | 半径 0.45 m 余量 |
|---|---|---:|---|---:|---:|
| B | L01 | 45.73 | Z3 封堵 | -0.265 | -0.455 |
| B | L01-B | 47.61 | A3 封堵 | -0.115 | -0.305 |
| B+ | L01 | 47.75 | Z3 封堵 | +0.020 | -0.170 |
| B+ | L01-B | 49.63 | 内壁 | +0.020 | -0.170 |
| D | L01 | 8.31 | 舰长 | +0.490 | +0.300 |
| D | 左侧坡 | 23.53 | 航迹分析官 | +0.110 | -0.080 |
| D | 前部横坡 | 22.35 | 横坡出口台沿 | +0.045 | -0.145 |
| D | L01-B | 8.31 | 舰长 | +0.490 | +0.300 |
| D | 右侧坡 | 23.53 | 热控官 | +0.110 | -0.080 |
| D | PM-E 末段 | 1.13 | 航迹分析官 | +0.024 | -0.166 |

补入原位封堵后，B 旧绕行线冲突，B+ 单人最窄余量 20 mm。D 下层转运仍受限。L01 闭门穿越、X100 共因与 PM-E 高度、救援尚未放行。 先设计不占封堵的平行通道和担架交接位，放宽横坡端部，复核 PM-E 的操作高度、实到回执及手动接管。D 从前区到中层的无阶通路依赖同一横坡。未证明独立救援。保留 B1、母港 C、双舷机库与检修改装边界。独立模块会引入新压力接口与应急接驳，未列入本轮。

现役 133 个目的地含 2 个选装点仅核图搜索。主梯停用有备用连接，双梯停用仍失联。后续先修 L01 闭门穿越，核 X100 异地接应、停电与失压，关闭传送从舱外往返全部工位，复核工蚁、患者与人员避让，离岗不暂停系统。保持八阶段计划和原未结项，重大结构或共用联锁实改须全检。
