# 06 号双舷机库医疗转运

**奥林匹斯号 V0.52.3 · 施工档案 2.28 · 2027-01-02 · 待舰长复验**

[三维演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06normal) · [门框干涉](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06fit) · [失电救援](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06power) · [现役调度](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06live) · [第 100 页救援试算](Olympus-V0523-Plan.xlsx) · [实测数据](lift-523-checks.json) · [2.27 原评审](lift-227/README.md)

![主轴端，G04 接车，G07 留在梯内监护，担架单独过门](lift-523.jpg)

## 舰长复验

先打开三维演练。拖动旋转，滚轮或双指缩放，可切「跟随」「俯视」「门框」。在「换握」「机库口」「升降」「G04」「单车」「G07」「回转」间选取动作，定位后点「继续演练」。F2 收起面板，Esc 恢复。各入口在独立演练中注入对应初始条件。切回「现役值守」后再派遣会改变本航次。

| 入口 | 请观察 | 必须停下的情况 |
|---|---|---|
| [进梯换握](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06normal) · [反向接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06reverse) | 左右舷各选一次上下层和主备梯。机库端停车换侧握，两端扣锁后升降。主轴端先出 G04 接应，再送导向车，G07 随后出梯，停稳回转。反向逆序。 | 三人未齐、载荷或门槛超限、视线或扣锁丢失。 |
| [红色干涉](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06fit) · [人机退让](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06yield) | 红框保留原门座和端握缺口。G08 退出，B01 退至桥外。现役要求机群停靠，锁住 B01 和人员桥后独占通行。 | 桥面占用时禁止并发通过。演练的退让起点单独布置。 |
| [主梯绕行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06backup) · [双梯中断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06dual) | 进桥前在原节点改走同舷 X303.4。双断时原位监护。演练中按「检修备梯」，空载自检 5 舰秒，重新派遣。 | 未复测或无通路时不发车。已进桥、已入厢时保留原位置和人员，禁止跨舷跳转。 |
| [井中失电](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06power) | 先确认制动和通信，接入独立供电。等到低速平层，再确认接应和开门。 | 单纯复电、通信中断、电量不足、未平层、接收未就绪均不得开门。 |
| [05 在途](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06link) · [R01 停运](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06ring) | 看 G04 已被 05 占用时的拒派。断接 R01 用禁用该段路网的方式演练。 | 05 与医疗禁止重复派人。AX 气密隔离仍阻断医疗路线。停运不能记为送达。 |
| [前环门锁](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06door) · [接诊全程](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/#lift06bed) | A 门未闭时可预约，不能发车。复闭后重新查单床、G08、专排和双门。到床试 G05 错带，再核 G06，送交并由 G08 接收。 | 到站、入床、腕带、交接分开记账。拒绝重复接收。 |

## 在母舰中操作

1. 先在安全地点另存航次。关闭快捷传送。登舰后按 **Shift + M**，选「06 转运」及「现役值守」。若为新航次，按试住流程分批从 P01 接入，含舰长共 13 人，待三人适岗、工蚁停靠、医院与供电就绪。
2. 选甲板和梯位，点「机库 → 主轴」或「主轴 → 机库」。G04、G06、G07 从原岗集合。主梯 X324.5，备梯 X303.4。等队伍实到原机务岗或主轴 X316，再确认三人交接。此单不占床、不扣医材。关闭面板继续走舰时。镜头不搬运人员。
3. 如需送医，从原「接收」页用单床工单，待 G06 返回左舷下层机务岗，G08 到前环接收岗。走原人员桥、机库梯、主轴、R01 同步车、专排隔离段。切至「全段」和「接收」查看后半程。不能从任意一处局部交接直接销为接诊。
4. 按 **O** 打开损管，选「备用通道」。HL 与 HR 为主梯，HLB 与 HRB 为备用梯。按舷逐梯核对故障和检修状态。在途故障先制停，核通信、氧量、电源、导向与人员。救援平层后仍闭锁，必要时先在损管复测，待恢复常用供电并确认接应再开门。任务结束后在原系统静稳交班。演练不写航次，刷新网页不能恢复在途任务。

## 空间与供电

四部梯沿用同一母舰、轿厢、双舷原廊和原两层入口。新增平层过桥和导向标记。主梯与备用梯外端原地板缝分别为 190 mm 和 155.5 mm。按实模局部坐标填平，沿三条横向采样线每 20 mm 检查足下支承。备用梯按 0.85 倍纵深和 0.34 m 偏移定位，中心距中线 4.08 m。4.40 m 仅是旧路网参照，保留原节点、代价与下一跳。

| 判定 | 仿真输入或量测 | 处理 |
|---|---|---|
| 前后端握 | 3.60 m，主梯深 3.54 m、备梯深 3.009 m | 分别差 60、591 mm。停车后改侧握。 |
| 侧握和门框 | 保护宽 2.20 m，机库端门 2.37 m，厢内局部 2.34 m，主轴门 1.98 m | 厢内居中单侧余 70 mm。按横偏 40 mm 和门扇误差 10 mm 扣减后余 20 mm。主轴门差 220 mm，只分步通过。 |
| 导向车和回转 | 保护宽 0.81 m，长 2.16 m，回转保护直径约 2.263 m | 在 2.38 m 区内回转。平层偏差上限 8 mm，叠加门槛高差不得超过 12 mm。 |
| 推行制动 | 门区限速 0.45 m/s，延迟 0.125 秒，减速度 1.25 m/s² | 停车距离 137.25 mm。最短厢半侧余深再扣门槛 110、门扇 10、对正 20 和制动距离，余 147.25 mm。 |
| 升降制动 | 最高 2 m/s，响应 0.12 秒，制动减速度 2 m/s² | 最大 1.24 m。按故障时速度积分，制停后仍保留原车、人员和闭锁。 |
| 载荷和能量 | 自重 650 kg，设备 90 kg，三人各按 120 kg，额定载荷 450 kg。效率 70%，辅助负载 600 W | 独立驱动上限 8 kW，续行峰值 0.35 m/s。上层 41.5 m 全程按上行计算，功率上界 6,545.5 W。 |
| 救援储能 | 600 Wh 可用，保底 120 Wh。原 400 Wh 规格无法满足最坏工况和保底，医疗原有电池保留 | 平滑续行 177.86 秒加待援 300 秒，合计耗电上界 373.38 Wh。扣保底后余 106.62 Wh。该时间是假设，现场另看剩余氧量、耗电与接应。 |
| 母舰支路 | 06 电梯需求增量 40 kW，回充输入 300 W，充电效率 90% | 叠加 40.3 kW 的 30 分钟联合试载中，备用机在回充期间最小余量 98.58 kW，稳定后余 1.099 MW。此工况只用于试载。 |

上述数值是本版软件验收参数。导向与防溜按控制状态、保守包络和制动预算检查。系统不测量真人体重和真实轮胎附着力，也没有实物制动器、结构强度、医疗救援时限或多人长期居留认证。气电或接应条件不足时必须等待外援，外部救援过程留待后续设计。

## 分批与复现

| 批次 | 提交 | 核心改动 |
|---|---|---|
| 01 | d5a1bb6 | 载荷、姿态边界、制动与救援用电 |
| 02 | 3e95d77 | 原路网对位、双向动作和两名护送员锚点 |
| 03 | 4991639 | 原轿厢、人员与工蚁互斥、梯位故障和独立续行 |
| 04 | 002bae9 | 实走集结、同班点名、05 和前环联锁 |
| 05 | 97264dd | 实舰和三维剖视共用姿态，11 种独立演练 |
| 06 | 29cd5d7 至 8e4f982 | 实体过桥、实舰验收。首轮实走发现备用梯标识未匹配，修正损管面板、双断指示及续行末帧用电后重新全检。 |

前五批只供追溯，01 的净空模块和 03 的梯控模块分别在下一批接入。运行版不导入评审。全检覆盖 48 种配装、6,624 次往返和 914,112 对路径。16 个机位和 4 个机务岗组合 80 条双向主备路由，另核 40 组双断。16 组升降组合共 85,296 个时序采样、17,208 个实体姿态、48,224 次手位核对。单侧最小抽样门框余量约 106 mm，对应名义姿态。独立补测 976 个失电时点。采样用于发现冲突，无法穷尽连续空间的一切姿态。

单项复验在工程根、锁定依赖及具备 WebGL 2 的环境执行。全舰签发另按[验收记录](acceptance/history.md)与[执行说明](acceptance/execution.md)全检。

```sh
A=projects/astra/olympus
node --test --test-concurrency=2 "$A"/lift*.test.js "$A"/medical*.test.js
node "$A/acceptance/liftMesh.mjs"
python3 -B "$A/acceptance/liftRelease.py"
```

[回退 V0.52.2](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.2/) · [上次评审](lift-227/README.md) · [施工前记录](https://github.com/askio78/digital-universe/tree/28092291de6f16ab84049d8ada78afc7639e6d8f)
