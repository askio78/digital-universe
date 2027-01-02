# 奥林匹斯号长期建造原则

## V0.53.0 · 十二处实体通行

[八处施工、四处联锁与回退](../../../docs/olympus/passage-530.md)。原方案 2.29 已获确认。运行时通行台 passageDesk.js 由同一母舰驱动，现役使用在岗人员、设备、库存与舰时，独立演练只写临时状态。04 行人坐标与车位分开，01 单列过人，02 逐人授权到岗清点，03 外返优先。09 人货分离，11 不得重复签收，12 未清场保持点火闭锁，10 失证原车接回。更动交接时先核供电、舱压、门区与 05–08 共用人员和载具。

按[选测规则](../../../docs/olympus/acceptance/README.md)核 fleetPassage、对应 Mesh 和 Release，以及 21 区实走、全量拓扑和历史接口。仅 L03 两段因实体改线增程，基准与旧签名均保留。043、044 旧测绘勿覆盖，现役用 acceptance/portSurvey.py 和 pilotClearance.py。不得借检查落点、换镜或读旧档释放接应、货权和工单。water.v7 与 V1 至 V6 分代。每次改共享通路、接口或压力边界仍须全检。

## V0.52.3 · 06 号机库医疗转运

[06 操作与验收](../../../docs/olympus/lift-523.md)。沿用双舷四梯、原班 G04／G06／G07 和 B01、主轴与前环单床。liftLimits、liftSequence、liftControl 分管净空、动作和真实梯控，medicalPlant 接管调度与交接，liftDesk 与 liftView 读同一组姿态。机库端换侧握，主轴端分步过门。禁止困人自动开门、越级复位、并排穿门和双重派工。局部交接不计入接诊。保留 2.27 独立评审。

复验 lift*.test.js、medical*、hangar*、gaiaCrew、pressure*、bypass*、refuge*、供电和舰时。以 acceptance/liftMesh.mjs 量测实体净空、手位与门槛，以 acceptance/liftRelease.py 核实舰同梯与独立页。变更共享系统须全检。

## V0.52.2 · 08 号下层避难

[08 操作与验收](../../../docs/olympus/refuge-522.md)。查 refugeSupply、hadesTransit、refugeRoute、refugePlant 和 pressure。复用原井梯、实际舰员、05 外廊和舰时。四席含在途，满载隔离从第一刻计时，超时保留失败记录。井中断电时抑制自动续行。上层逐人接收，绝不把复压或入座算作交接。refugeDesk 和 refugeRig 展示现役或独立演练。演练不可写航次。

复验 refuge*.test.js、hadesTransit、pressure、bypassTraffic、gaiaCrew、powerLink、shipWatch 和 jumpPads。用 acceptance/refugeMesh.mjs 核两井与四席，用 acceptance/refugeRelease.py 核实舰、井中断电、05 互锁、离岗与交接。共享改动须全检。保留 2.25 独立评审。

## V0.52.1 · 05 号主轴绕行

[05 操作与验收](../../../docs/olympus/bypass-521.md)。沿用母舰的 passages、G01 门位、损管、岗位、供电与舰时。bypassLimits 和 bypassCart 共同决定载具包络，bypassRoute 沿现有边生成轨迹，bypassTraffic 管门与交通停用，bypassPlant 持有工单，bypassDesk 与 bypassRig 显示运行状态。禁止复制现役班组、绕开接应或同时打开放行双门。离开台面后实舰继续运行。独立演练只改演练对象。

联测 bypass*.test.js、crewWay、escape、pressure、gaiaCrew、medical07、jumpPads、powerLink 和 shipWatch。用 acceptance/bypassMesh.mjs 量测原外廊、车体和人员，以 acceptance/bypassRelease.py 核实舰、断联、双断及实页，另跑 acceptance/bypassFailure.mjs 复核门扇运动、零速转角与复核前驻停。共享通路和联锁变更按全检处理。保留 2.23 原稿，运行版不导入评审。

## V0.52.0 07 号短井出口

[07 施工和复验](../../../docs/olympus/shaft-520.md)已按舰长确认接入。shaftLimits 管门位、握姿与余量，shaftSequence 按原图的连续边生成双向步骤，shaftTraffic 与逃生、人员和工蚁共用待位和门槛保护。shaftView 为读数剖面，实际门扇在 rescueRig。保持 medicalPlant 的实舰调度和演练隔离，不以镜头移动人员。变更后跑 shaft*.test.js、medical*.test.js、gaia*.test.js、acceptance/shaftMesh.mjs、acceptance/shaftFailure.mjs 及 acceptance/shaftRelease.py。共享联锁与实体通路按风险全检。保留 2.21 原评审。

## V0.51.5 维护与通行边界

[六批整理与复验](../../../docs/olympus/maintenance-220.md)。第 03 阶段采用 B，2.20 整理待舰长复验。现役部件在 parts，保留各自原案。view 组装 runtime 下的设备、输入、行走和主循环。不要让页面依赖历史评审或测试。共用站点、人物、舰时和联锁。路网基础函数在 routeGeometry，passages 兼容原接口。通行实装改动须复查路线签名差异的原因与授权，再更新契约。

运行版本取自 projects/astra/package.json 的 olympus.version。保留星渊包版本及原存档代际。按模块表登记嵌套源文件。用 Node 24 在 projects/astra 下运行 `npm run build:olympus` 与 `npm run check:olympus`，依赖按锁文件安装。验收探针只供临时页面，实页另查。

## V0.51.4 整板与单机告警

[工程档案](../../../docs/olympus/flagship-514.md)。holoModules 读取装甲板号与 P3 机号，只用整件几何。新旧版冲突时以整件显示为准。实际轮廓保留在 armourViewer 和外表面。propulsion 管理共用台架，p3Panel 登记逐机报障与合格复测。演练不得写入本航次，失电和实况告警结束演练。改动后联测 acceptance/moduleRelease.py、armourRelease.py 和 holoRelease.py。

## V0.51.3 装甲破损测绘

[板号、数据与边界](../../../docs/olympus/armour-513/README.md)。在合批前登记实际表面，按机构局部坐标保存轮廓。复用 armourPlates、armourContour、armourField、armourWatch、armourViewer 和原圆台。失压、设备故障、巡检经过不能证明板件破损。演练、历史与本航次分开，不将测绘层写进实体导出或碰撞。验收含 armourRelease.py、holoRelease.py 和实页导入、复测、实走、恢复。

## V0.51.2 全息态势台

[施工记录](../../../docs/olympus/flagship-512.md)记录舰长选定的台面上方 0.60 m 横向方案。holoMesh 从当次配装提取几何，holoSignals 读取原设备，holoControl 处理显示和用电，holoRig 挂在场景内。保留原通道、船体导出和同一舰钟。涉及显示、控制或遥测时复跑 acceptance/holoRelease.py，观察切换不得改变人员位置、触发演练或清除故障。

## V0.51.1 自由通行

舰桥尺寸统一取自 flagFloor.js。更改座椅、桌面、坡梯、围壁和碰撞时查 flagFloor.test.js 与 acceptance/flagSkin.mjs。改动引导或通行后运行 acceptance/flagWalk.py，保留验收探针仅用于测试。实机走离引导线再回接，沿护栏看向甲板，用同机位对比确认没有通向舱外的开口。

## V0.51.0 舰首 D++

[现役工程](../../../docs/olympus/flagship.md)按 flagSpec、flagDeck、flagRig、flagRescue、flagWindows 和 flagDesk 分工。保留审核过的历史评审输入。舰员与玩家用同一轿厢与门。镜头不改位置，临时隔离、到达与签收分开。改动共享系统跑全检及 acceptance/flagshipRelease.py。导出整舰后跑 acceptance/flagClearance.mjs，保留左右列独立命名。

## V0.50.2 母舰收尾第二阶段

[前轴、保安与配平](../../../docs/olympus/closeout-2.md)由 foreStructure、forePressure、shortRescue、forePower、foreRig 和 shipBalance 对接现役。保留分舱独立接收、真实到达清点和本地硬停。不可因观测镜头、训练、复电、回档自动签收、充满或交权。负荷与补气计入原账。改动共享保护执行全检，含 acceptance/foreRelease.py、closeoutRelease.py、zeusRelease.py。配平预算与正式实测分开，不凭试算移动配重。

## V0.50.1 母舰收尾第一阶段

[第一阶段](../../../docs/olympus/closeout-1.md)以实际可用出口、在舱名单和撤出清点为准。禁止通过传送、读历史或只开门解除受困。试住与批准都要核水务，短缺不停止其他账。修改相关模块时连同 zeusBays、zeusDispatch、gaiaHome 的测试运行 acceptance/closeoutRelease.py。保留 1.99 原始故障证据。

## V0.50.0 宙斯与雅典娜

[权责与实装](../../../docs/olympus/zeus.md)以舰长最高指挥为前提。运行图启用 passages 第五实参。保留四处改框、前室压差与门槛联锁，主轴封闭按原位待援。zeusPolicy 绑定授权，zeusSignals 只读，zeusDispatch 复用原设备，athena 直接从现场读取，zeusRelief 处理交回。Shift+Z 打开指挥台。公共调度、权限、跨区保护须全检，运行 acceptance/zeusRelease.py 并核两个独立证据记录。下一项先做母舰排查，未经舰长收尾签收不进入机务和子舰。

## V0.49.0 医疗与轮值

[AS 医务段](../../../docs/olympus/medical.md)沿前环负弧部署。现役 passages 同时启用第三和第四实参。medicalSpec 控制坐标，medicalRoute 管护送，medicalPlant 用舰时，medicalIsolation 管门与电，medicalLedger 和 medicalWatch 分管工单和资格。隔离位禁传送，演练不改现役。复测 medical*.test.js、acceptance/medicalRelease.py 和 acceptance/medicalHandover.mjs，相关规则见依赖表。

## V0.48.0 盖亚

复用 [分闸、住舱与人机协作](../../../docs/olympus/gaia.md)。运行路网启用第三实参，保留旧评审对原船的查询。escape、pressureSpec 管两处出口，gaiaCrew 走统一路网，gaiaHome 分账，gaiaAnts 按本体派工。改动后按依赖表验收，针对入驻运行 acceptance/gaiaRelease.py。严禁将机务演练计作真实检疫签收或把桥断待援冒充已撤。

## V0.47.0 首件

复用 [M02 和 O2](../../../docs/olympus/forge.md) 的 forgeSpec、forgeLedger、forgeRig 和 forgePlant。V0.48.0 已接入两道侧闸，保留后壁研究位。勿重复领料或占用 B1。改动后复核对应测试和 acceptance/forgeRelease.py。

## V0.46.0 得墨忒耳单批

先看[下接双腔与保管](../../../docs/olympus/demeter.md)。oreSpec 为坐标源，orePlant 接舰时，oreLedger 校验 V5。W05 与矿料分时，B1 和 P-01 保留，其他区暂只入库。左舷独立工业舱未施工。改动后复核 oreRig.test.js 和 acceptance/oreRelease.py。水务先查实际写入代际，旧代快照仅用于验证保留。

## V0.45.0 分流与回程

先看[实装边界](../../../docs/olympus/flow.md)。flowSpec.js 为坐标源。复用 flowPlant、flowJobs、V4 与舰时。保留 B1 及 X02 断口。改动后运行 acceptance/flowRelease.py，关闭快捷传送复验六岗、离岗、旧代与成品。

## 最高建造原则 · 全舰一体化与无缝通行

所有建造、改装与退役都服务于一艘可生活、作业和远航的完整母舰。关闭快捷传送后，同一名舰员必须能从气闸出入母舰，通过实体通路往返所有已开放功能区，并在安全的现场位置操作或观察。人员离开、切换镜头或收起界面时，各系统仍按同一舰上时间、资源与安全联锁运行。每个改动功能区须验证无传送往返及离岗运行。每个正式运行版均核核心安全和恢复。[设计规范和验收条件](../../../docs/olympus/design-standard.md)

## 设施与通路

- 每个功能模块在母舰或所属载具上都有明确安装位置、尺寸、接口和检修空间。扩建先检查龙骨、泊位、舱门和运动机构的净空。
- 船员可从相邻舱段连续步行或乘实体接驳设施到达。危险区设置密封观察位置，人员通道和货运通道分离。小地图标出位置和入口。
- 现场与跟踪镜头共用同一设备、同一批货物和同一作业进度。离开视野后作业继续。快捷入口只供主动选择，不能替代实体通道。
- 验收要走完往返路线，检查运动联锁、跨区交接和库存。文档区分已运行、静态模型和预留空间。
- 大型舱段先提供可旋转的三维规划，确认布局后施工。交付时同步更新全舰三维规划、已建舱室剖视和小地图。全舰规划沿用龙骨规划的彩色体块，在整舰同一坐标系显示已建、待建及连接关系，优先提供这个入口。已建剖视使用运行场景中的模型，区分投影示意和实际可通行区域。

## 母港接口

改装前核对[中央 01 试验边界与复验](../../../docs/olympus/berth-01.md)。沿用 berthSpec.js 的几何输入、portTransit.js 的统一调度与 berthControl.js 的反馈状态。检查 18、24、30 m 三档实装、B1 独立签收、K1、L03、双闸、两级支承和 R02 全转区。不得将 01 的模拟限值直接当作其他舰的额定值。旧比选模型和实装控制分开维护。

## 普罗米修斯与保供

先查[支路和恢复顺序](../../../docs/olympus/prometheus.md)。新增用电设备用 powerSpec.js 登记额定量、优先级与热量去向，powerLink.js 按实际作业采样，prometheus.js 随 shipWatch.js 推进。不得按镜头或面板独立发电、冷却、推进或补算离线收益。断电保进度、复电不重复结算，危险动作须人工确认。复验 PM-01 与 PM-E 双站、双舷失电返舱、余热、黑启动、01 与 B1。保留 PM-X1、X2 净空与检修通道，3 MW 仅为共用试载。

## 分区气密与工作点

改动前查[分区和撤离表](../../../docs/olympus/pressure.md)。按 pressureSpec.js 实际步行面定义安全边界。pressure.js 由 shipWatch.js 驱动，pressureBoundary.js 与 damageOps.js 共用门禁和设备联锁。复验主电中断下的受损区双闸、四部主梯与备用通道、主轴两端和 G01 绕行、人员安全后维修复压与人工复通。保留 DC-X1、X2。工作点跟随 passages.js 路网，用 jumpPads.js 选安全落点，默认关闭且故障锁定。使用传送不能替代实体通行。专项复测可用 walk.py 的 --pressure 和 --pads，完整验收跑 --operations。

## 哈迪斯接收和改装

保留[右舷 B 改接口](../../../docs/olympus/hades.md)和原 B1 回运，允许单独复算原评审和实装。保管使用 hadesLedger.js，作业用 hadesCargo.js，几何、封门和支承输入见 hadesSpec.js。复测四原座、两列暂存、封堵抽换、断电保位、全舰时间、V1 留档与 V2 恢复。加装前检查 HX-A、HX-B、共用 G01、下层 HX-S、双岗与开口。分别复算三档弧底、冷移、下挂、K1 和两环。HAD-02 至 05 尚待建，V0.48.0 船员与生活扩建需单独评审。

## 统一界面标准

- 总装与舰内沿用 V0.21.0 的深色半透明面板、冰蓝信息和橙色主操作。复用 index.html 的 --glass、--ice、--orange、--edge、--g 和现有控件。全舰规划保留各功能层的识别色。
- 专用页面参照 workHud.js。左上角显示对象、阶段和有效读数，右上角放操作面板开关与收起键，右侧按当前任务分组，底部保留必要的导航或移动操作。避免把全部命令常驻在画面上。
- 读数来自运行中的设备或库存。区分实采与演练、本段与全程、等待确认与已完成。关闭面板及 F2 收起、展开均不得重置作业、改变速度或中断操控。Esc 优先收起当前打开的二级面板。独立对话框优先处理关闭。
- 验收时检查桌面取景、较窄窗口、长面板滚动、按键冲突和收起再展开后的状态。操作面板的滚轮不要改变三维视角。

## 项目交接

重要版本发布时同步核对仓库根目录的 HANDOFF.md，更新工程基线、已确认设计、待评审事项与体验链接。

每个新增或改装的功能区均需更新 passages.js、人员路线和验收覆盖。详情见[通行与离岗复测](../../../docs/olympus/continuous-access.md)。从仓库根目录运行 `python3 -B projects/astra/olympus/acceptance/plan.py --json` 选测，按实装补足专项。完整验收运行全套 *.test.js 和 `python3 -B projects/astra/olympus/acceptance/walk.py --operations`。保留既有实体通路、停用理由、现场与离岗证据。按[恢复规则](../../../docs/library/RECOVERY.md)分项提交并同步日志、工程包和校验结果。

撤离路径、损管或相关空间变更及完整验收时另跑 `node projects/astra/olympus/acceptance/egress.mjs`，按实装说明核查双井、G01 共同失效及各区退路。重要版本先做[云端体检](../../../docs/library/RECOVERY.md#重要版本发布前的云端体检)，记录内存、CPU、磁盘、工具与 WebGL 2，用隔离存档验证，再按原规则核对备份。

## 三个执行等级

日常讨论按核心交接定位，三维评审做专项复算和评审备份，正式施工按本页相关专项、[增量验收规则](../../../docs/olympus/acceptance/README.md)及[分级与恢复规则](../../../docs/library/RECOVERY.md#三个执行等级)执行。复用未变的成果，保留已确认设定。

## 增量验收

获准施工后默认从仓库根目录运行 [run.py](acceptance/run.py)，按[第二轮执行说明](../../../docs/olympus/acceptance/execution.md)预览范围和估时。新增专项先登记。按阶段把本次关键项列在 `--focus` 最前，检查直接测试和实际功能均排到首批。前置未通过不得启动全舰回归。所有独立检查共用本次 `--out` 与并发额度，未覆盖的现场项目另验。全检保留整次连续实走和逐场景证据。工具、依赖、实页或输入变化须重新核验。正式版完整副本、核心安全、分批留档、备份与空目录恢复要求不变。

V0.44.0 为[完整基线](../../../docs/olympus/acceptance/history.md)。V0.45.0 起先查[依赖表](../../../docs/olympus/acceptance/modules.md)，按阶段核改动、关联和新风险。正式版用 `--release` 对比上次验收版，核核心安全、无传送、离岗、成品与备份恢复。共享规则、重大结构、里程碑或影响不明以 `--risk` 升级全检，每五版全检，首次计划 V0.49.0。维护表格、实测和复用出处，未核准的记录不得沿用。

## 波塞冬固定试验管

按[试运、计量和改装边界](../../../docs/olympus/poseidon.md)检查 P-01。以 pilotSpec.js 为装配与抽换输入。固定管、B1、HAD-01 共用 W06 已入柜清单，按批隔离，由统一舰时驱动。操作岗为 shopWater 和 B1，保留支根盲板、X02 封帽及断口。复核三个库存代际、并发、留样、冲洗和故障人工复通。专项运行 acceptance/pilotClearance.py、walk.py --pilot 与 --water，正式发布检查双岗与 acceptance/pilotRelease.py，完整验收运行 --operations。原评审快照不可用实装数值覆盖。
