# 奥林匹斯号 V0.53.0 · 全舰实体通行复验

[登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/)　[看 04 锁床](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04bed)　[看 10 原车接回](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10clear)　[计划表](Olympus-V0530-Plan.xlsx)　[逐批量测和程序验收](passage-530-checks.json)

工程档案 2.30。按[综合方案 2.29](passage-229/README.md)完成 B01 至 B06。十二处共用母舰、舰内人员、设备和航次。新增八处，从 04 到 10 按施工顺序排列。05、06、07、08 延续原控制台。**待舰长复验**。保留上一正式版 [V0.52.3](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.3/) 和旧档。

[![通行台的八处独立演练画面](passage-530.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04bed)

## 第一次复验

1. 在[靠床](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04bed)暂停，拖动旋转，滚轮或双指缩放。逐步看护送员松把、移动床回转、对正并横移。切换「返舱」检查第 7 舱，再切「锁证丢失」检查停在哪一扇门。红色为干涉、故障或禁行，黄色为临界或待复核。数值为仿真模型尺寸。
2. 进入[双端中断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage02dual)和[离泊中止](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10loss)，先检查人、车和接收岗在哪里。解除故障后再手动复核并接回。演练时可暂停和步进，演练不写入航次，播放速度不能用于估算实舰供氧和制动距离。
3. 验证同一航次时，从总装进入舰内，关闭传送，按 **Shift + Y** 或点「通行」。选编号，认准「现役 · 母舰时钟」。按 N 搜舱名，K 沿线走，WASD 接手。按提示使用 E。F2 收放界面，也可用鼠标或触摸点「收起」和右上角「展开」。收起时先按 Esc 恢复界面，再按一次退出。切换视角和收起面板都不会把人移到目的地，母舰时间照走。下列独立入口会新开一页，跨区接力请留在同页操作。旧检查落点只作定位。
4. 现场复验建议分开做一次医疗接力、一次动力检修和一次三泊位往返。先检查工单是否占人占车。有拒绝提示就查当前占用，在原岗完成撤离、签收或复点。不要用刷新、传送、重开或改旧档解除联锁。

## 按批次查现场

| 批次与位置 | 动态入口 | 实舰复验要点 |
|---|---|---|
| B01 · 04 前环 | [R01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04sync) · [避让](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04yield) · [双闸](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04gate) · [返舱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04room) | 按 Shift + M 查原医疗工单。接驳前锁同一辐条。MYR-12 和人员退清，再过 AS-R，至 AS-I。到床、腕带、签收与康复分步。|
| B02 · 01 舰桥 | [双列](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage01in) · [主梯失效](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage01single) · [占闸](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage01pin) · [并行干涉](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage01fit) | 从 X100 上 L01 或 L01-B。进、出、侧室按本列互锁。逐人通行。保留 D++ 原圆台、舰长席、双环、全息模块告警及原通道。|
| B02 · 02 双轨 | [逐侧](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage02in) · [失信](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage02loss) · [清点](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage02clear) | 接收员先到 X154 或 X158，验气和授权后送一人。单点失信停本侧，共用空气失证停两侧。分清到站、接收、清点和空返。|
| B03 · 03 气闸 | [左出右返](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage03in) · [反向](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage03back) · [失电](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage03loss) · [应急复压](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage03clear) | 到 P01 或 S01 现场。外返优先。内门和外门互锁，离开门槛后才可复闭。回舱经稳压和本人复核，清点只记一次。|
| B04 · 09 检疫 | [折返梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage09in) · [封箱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage09box) · [停泵](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage09single) · [联检](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage09loss) | LC-01 让出交会线，G07 到岗后去 B1 观察窗，再回调度厅。人不进货线。波塞冬 P-01 固定管试压和 B1 封箱各自复点。|
| B04 · 11 后环 | [回送](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage11back) · [满仓](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage11full) · [锁车](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage11loss) · [签收](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage11clear) | 第三批入驻且有未领用的满罐时可到复点线。查 R02 清场、单门、MYR-13、E02 核封和原座复归。W05 不重复入库。|
| B05 · 12 动力 | [冷态](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage12in) · [热态](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage12hot) · [遗留](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage12tool) · [撤回](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage12back) | 到 PM-01 独立登记，再去 P3。单人和携车各有条件。工具遗留可派原空车取回。人、工蚁、工具都点清才解除点火闭锁，不自动点火。|
| B06 · 10 母港 | [01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10in) · [02](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10port) · [03](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10star) · [支座](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10neck) · [待援](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10power) | L03 出发，01 经弧顶厅、下弧和中央站。02、03 经同舷站和 25 米步行廊换梯。中止按 E，停稳并核实退路后按 R 原车接回。只进接收舱。|

### 跨区接力

- [05 绕行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#bypass05fault)发生 AX 隔离时，护送组不能同时做医疗接收。去 PM-01 要先让出 G02、G04 交接位，等原车归泊并复通后，再登记 12 号。AX 绕行实测约 259 米。让行点在配电台旁 X522.68、Z8.47。
- [06 机库](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06normal)和[07 短井](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07turn)沿用原运输边界。局部工单只到交接线。全程医疗任务才接入 R01，双人护送、原担架、接收台与单床共用同一工单。联测备梯路线约 351.85 米，短井路线约 352.15 米，后者三轮过闸。门槛失证时另一门闭锁，撤出口只准向安全侧撤人。
- [08 下层](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08dual)双断时保留四人上限，待援占用不得提前注销。原班组、05 路权和接回任务互斥。02 接收员未归岗也会阻止相关医疗派工。06、07、11 与携车检修共用一台 MYR-13。
- R01 失同步、压差异常、门锁失证、供电中断均须核实故障所在段。恢复信号仅恢复复核条件。不能以另一块控制台重复授权，也不能借检修口、库存重载或空返记录跳过人员清点。

## 04 号先改了什么

沿 R01 的展开弧长记为 s，横向记为 v。长度单位为米。保留卧床、步行图和全部舱号。把行人到达、转运床停准、护送员清场和接收人签字作为四个条件。

| 原问题 | 施工后 | 净距怎么查 |
|---|---|---|
| 步行点 (56.40, 3.65) 距锁床中心横差 710 毫米 | 锁床仍在 (56.40, 4.36)。收把后先在 (55.10, 3.40) 回转再对正横移 | 只有物理车位、姿态、制动和门证成立才算靠床。原步行落点只用作引导 |
| 原柜缘 v = 4.775，按 810 毫米保护宽只剩 10 毫米 | 三件床侧附件内收，最近柜缘退到 5.005 | 静余量约 240 毫米。靠床限速 0.16 m/s，响应 0.125 秒、减速 1.25 m/s²，扣停车 30.24 和公差 30 后余 **179.76 毫米** |
| A01 第 7 舱原中线与床架干涉约 75 毫米 | 停位移至 (19.34, −3.10)，接车员先到场再进车 | 静余约 85 毫米，扣公差后 **55 毫米**。保留黄色监护，接收未确认停在外面 |
| AS-R 后员过门时握持与门柱冲突 | 先过前员，再过车，后员最后通过。转心侧移 230 毫米。过双闸时按 3.60 米队列、0.49 m/s 上限办理 | 缓冲长 4.40 米，逐端扣门位、制动等误差，较小余量约 132.71 毫米。车厢内另核，不能用过闸数字替代 |

对 1,109 处模型箱体按 50 Hz 复算 25,235 帧，另核车厢、门扇、双人四掌、回转、撤出及再接回。未以扣料、到床、过闸次数替代接诊。单床仍要求原腕带、双签和一次结账。

## 其他临界位置

| 位置 | 正常边界 | 故障、临界或禁行工况 |
|---|---|---|
| 01、02 | 双列各净宽 1.06 米。按 660 毫米人体，正向每侧 200 毫米，转入侧室最少约 98.5 毫米 | 并肩缺 380 毫米，担架禁入。接应轨设计侧余 29 毫米，3,870 组扫掠最少约 29.54 毫米。额定 1.80 m/s，停车包络 1.521 米。每侧一人，授权 90 秒，复核气、电、热与退回条件 |
| 03 | 12 名角色穿服共 972 个姿态，双舷 8 扇各 101 个开度。门侧余 50 毫米，门前扣跟踪误差后约 15 毫米 | 36.08 米仅作交接。沿径向到 39 米再换舷，剩 0.95 米。舱外氧 900 秒，低于 180 秒禁新出舱。复压至 101 kPa，至少稳压 0.4 秒，按提示人工放人 |
| 09 | 保留 LC-01 纵梁。折返梯从图纸 X304.50 让至 X305.30。原两段 22、28 级，单程 43.468 米 | 走到观察窗再退清。B1 轨道约 72.892 米，4 kg 封箱和 P-01 试压分线。约 0.5 毫米支承配合不计作人行净距。保留 X02 封帽 |
| 11 | 八区 48 个原罐位按满载 15 kg 复核。约 0.962 m/s 峰速，往返 77,848 个时点。停在门槛处仍须给人留撤离路径 | 第 49 罐拒收。失电保留罐号、座位和通行锁。验封、原座复点、门复闭和写入确认才交回原车 |
| 12 | 原 X524 到 X612，88 米。按人体 610 毫米半径，最小人车 42.03 毫米，25 片卷门共 1,601 个开度，片间最小 5.23 毫米 | 余热低于 0.005 MJ、总管不超过 443 K，还须满足停机、冷却、供电、门禁和在场条件。工具滑车掉头前行上界约 1.461 米。来电、撤回或关窗不代表清场 |
| 10 | 三档弧高 18、24、30 米各走三泊位。24 米为外壳基准，其余档复核局部与轨迹。站车共 33 组门，车至井轨最小约 24.99 毫米，人至舱窗 50 毫米 | 站门及车门片间最小 4 和 3 毫米。末段 19 米梯峰速 3 m/s，模型检出故障后最远实测约 1.12261 米，上限 1.125 米。接回限速 2 m/s。只适用于该段和模型响应 |

**10 号改线**保留 X303.75 和 X328 两侧主承力架、原检修层、B1 与快拆式母港。L03 经检修层后直降、停稳、走斜段、再停稳直降到弧顶，避开原底板与厅顶。上口和检修口至弧顶两段各增加 1.46883 米。母港前两区首门移至 X318.415，母港四区防夹保护距离 760 毫米，原气量与缓冲长度不变。换装前查两侧支座和泊位，换装后重验。保留原 46 米冷移及独立离泊条件。机械试载记录只适用 01，另外两舰沿用各自单行程与前后触点。

**历史量测**保留哈迪斯 043 与波塞冬 044 的原图、核算程序和结果。新鞍座前后，人员桥至母港外廓 13.4205 → 11.9245 米，试验管盲端至母港 16.5096 → 15.4441 米。L03 包络加长，旧方案壳到 L03 为 35.35 → 35.28 米，实装壳该值不变。现役用 acceptance/portSurvey.py 配合 hades-043、hades-043 --live 或 poseidon-044 分别复算。按新旧最近点核差，其他字段逐个比对。原评审脚本直接运行须取当年版本。

以上均为仿真尺寸和特定姿态下的结果。模型中的导向配合、门片间隙和支承公差没有通过实体制造、材料挠度、冲击载荷或载人试验。未开放区域维持原边界。

## 静态模型和现役通行

整舰和 24 米母港使用原导出入口。GLB 保存静态总装和约定的元数据。查看环内医疗室、通行台、换位、控制器或运行中的工单，请打开[现役页](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#aboard)。保留 GLB 内的格式号 0.51.1。读取实例零件需要支持 EXT_mesh_gpu_instancing 的查看器。

对照 V0.52.3，站点清单 138 项、571 张图像、1,614 种材质和光源保持一致。按每个网格计一次，三角面从 618,928 增至 619,876，120 条线另计。计入复用和实例变换，整舰净增 1,044 面，其中双列闸 96 面，LC-01 增加 600 面，母港净增 348 面。母港独立导出也净增 348 面。两版各复导一次，图片写入顺序会改变文件摘要，按原引用逐张核字节并比对缓冲、节点、材质和变换。原件校验使用交付文件各自的 SHA-256。

E02 原有 0.62 米的人员错位从绘制时偏移改为实况坐标。固定在舰时 1.8 秒，配平表仅 G03 的位置变化。按登记质量 85 千克复算，质心偏移约 1.26 微米，总质量、角动量和原认证状态不变。

## 验收与回退

以 [2.29 确认方案](passage-229/README.md)所在的 61ddd8e 为开工点。每批按上一合格提交与本批真实差异选测。六批都触发原全检条件，各自留恢复点。六批只计一个正式发布，V0.54.0 的固定全检照常。

| 检查点 | 合格提交 | 选中并通过 | 独立还原文件 | 逆向回到 |
|---|---|---:|---:|---|
| B01 · 04 前环接收与返舱 | [9504069b](https://github.com/askio78/digital-universe/commit/9504069b183cf1b708091cd2e34ae4b5fa968312) | 193 | 866 | 61ddd8eb |
| B02 · 01 舰桥与 02 双井接应 | [47ff6b3b](https://github.com/askio78/digital-universe/commit/47ff6b3be0dec22b39df04d59904f1e932b4fec7) | 196 | 873 | 9504069b |
| B03 · 03 双舷气闸与复压 | [b91f8413](https://github.com/askio78/digital-universe/commit/b91f84130587de8bfe0ab930581b75fa4a1eebf5) | 199 | 881 | 47ff6b3b |
| B04 · 09 观察及 11 后环交接 | [b104feae](https://github.com/askio78/digital-universe/commit/b104feae3887e6161d91b1f7457f6e7a4f29d027) | 203 | 897 | b91f8413 |
| B05 · 12 热端检修与点火联锁 | [e2dd3757](https://github.com/askio78/digital-universe/commit/e2dd3757cafc546cc0b582a0610efb8b268f8cee) | 206 | 905 | b104feae |
| B06 · 10 母港短颈与接收 | [39c321ba](https://github.com/askio78/digital-universe/commit/39c321ba1c808962287c2f3e58e5d3e049bd3845) | 210 | 916 | e2dd3757 |

1. **合并完整验收。** 从上一正式运行版 v0.52.3 复核 126 个变化输入。210 个任务，含 159 个源码测试文件与 25 个浏览器任务。连续实走单独记录 10 个场景。136 个常规站、两个 K1 选装位、21 区撤离、三档三泊位、双环、冷移、气闸、离岗、损管、旧档、恢复与窄屏分别核对。公开页不带测试控制接口。
2. **图与现场分开。** 48 种配置共 6,624 次站点往返、914,112 个有向对。只回置 L03 两处旧长度，再独立核对旧摘要。17 组典型任务覆盖 816 种配置组合。对 410,400 个撤离路径工况复算。站点可达、演练可播放和检查落点能定位不作为本人完成任务的证据。
3. **模型与连续画面。** 同一总装入口导出整舰，按节点变换、材质和三角面与上一版比对，保留乘员清单。模型数据格式 0.51.1、程序版本 0.53.0 和库存 V7 各自管理。无独立显卡的云端 Chromium 在同一页关闭传送，用原生时间走三轮。每轮 21 次到站，覆盖总装、双环、气闸外返、机库、母港和舰桥。三轮移动任务的动画回调频率分别约为 1.72、1.72、1.75 Hz，包含等候。这些是软件渲染下的页面调度数据，不能代表目标显卡实际出帧。 保留原 #18 验证条件，舰长使用的实际显卡、显存、运行帧时和完整画面须在目标机核查。
4. **存档与回退。** 第六批交付前实拍发现「展开」按键被三维视口遮挡。已修正并保留原键盘操作，对通行台、05 和 08 追加实际按钮与触控检查，仍从 B05 合格点重验。早期提交 176742f0 仅供追溯。04 保留原医疗独立账与接诊边界。11 首次接管实物后另写 water.v7，保留 V1 至 V6。不要在多页同时接管同一航次。原件、工单、在途锁和临时演练分别保管。未完成任务在原会话清点，保留失败现场。在新副本先从 B06 倒序退，逐批核对前置号、反向增量、输入摘要、构建和关联复验。若须整版退回，使用 [v0.52.3](https://github.com/askio78/digital-universe/tree/v0.52.3)，保留 V7 和旧账，不在旧版冲销新版记录。
5. **复现依据。** 详见[执行说明](acceptance/execution.md)、[分卷与恢复](../library/RECOVERY.md)、[验收历史](acceptance/history.md)。备份全包和签发增量分开。运行标签固定在成品，签发证据在主分支。发布无需改动任何旧模型、旧计划或旧评审。

成品 SHA-256 为 3308fb924d863d076c704cb338fca65072aa27ad0eb1f958f5038c2079cba6a0。
