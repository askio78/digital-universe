# 奥林匹斯号 · 模块依赖表

**V0.53.0**　第三阶段实体通行涉及 01 至 12 号的通路及作业边界。PORT 接入 L03 车位、三泊位接收、紧急制动和原车接回。实装变化核对[车厢、门袋、人员和短颈](../../../projects/astra/olympus/acceptance/harbourMesh.mjs)、[母港联测](../../../projects/astra/olympus/acceptance/harbourRelease.py)及[跨区任务](../../../projects/astra/olympus/acceptance/fleetPassage.mjs)。保留原全检触发项。L03 上下对位改变两段里程，新路网与仅撤回这两段长度的历史签名双验。

**V0.52.1**　G01 接入 05 号通行。复验 [实舰与演练](../../../projects/astra/olympus/acceptance/bypassRelease.py)及[实际网格](../../../projects/astra/olympus/acceptance/bypassMesh.mjs)。改动共享气密、通行、舰时和供能时执行全检。

**V0.51.5**　正式采用的部件登记在各组的 `parts/` 路径。该目录沿用原外部输入的全检要求。历史评审仍为验收对照和旧版复现依据，禁止运行代码反向导入。目录内路径可传给 `--paths`。

**V0.51.4**　DRIVE 的单机报障和共用点火联锁接入 FLAG。改动任一模块或执行核心安全验收时，计划工具选取[整板与单机联测](../../../projects/astra/olympus/acceptance/moduleRelease.py)。涵盖双机、复测、失电、演练抢占与两板独立清除。

**V0.51.3**　FLAG 接入板面目录、轮廓与测绘。改动该模块或执行核心安全验收时运行 [逐板联测](../../../projects/astra/olympus/acceptance/armourRelease.py)。涉及舰体建模、公共通行或主循环时执行全检。

**V0.51.2**　FLAG 接入原舰体投影与真实遥测。改动该模块时由计划工具选取 [圆台联动测试](../../../projects/astra/olympus/acceptance/holoRelease.py)。通行、主循环或供电公共代码变更按整舰范围验收。

**V0.50.2**　ZEUS 的前轴、短闸、电热、配平与 DC、GRID、NAV、GAIA、MED、PORT、HGR、B1、TIME 联动。保留 [foreRelease.py](../../../projects/astra/olympus/acceptance/foreRelease.py) 的双向步行、实位签收和双失联就地硬停。公共实现改变时全检。

**V0.50.1 新增复验**　ZEUS / DC / NAV / MED / GRID / GAIA / TIME 联动时，运行 [closeoutRelease.py](../../../projects/astra/olympus/acceptance/closeoutRelease.py) 和原有专项。它复用 walk 的关传送实体路线及现役页面操作。双门次序、多人余氧、交回核对、短缺与断水扩编分别在 zeusBays、zeusDispatch 及 gaiaHome 测试中登记。

[增量验收规则](README.md) · [历史验收记录](history.md) · [选测工具](../../../projects/astra/olympus/acceptance/plan.py)

**按实际接口选测。** 每行是一个施工范围。改动本组时检查本组和「关联」列指定的接口，按改动方向验证。关联组只取一层，避免从供电一路扩展到全舰。直接引用变更文件的测试自动加入。仅间接引用的测试单列待核，复查接口后决定补跑或引用旧证据。仅因为某设备用电，不触发全舰供电回归。改动公共配电逻辑则立即触发。

- 表中源文件与测试文件相对 `projects/astra/olympus/`，分别省略 `.js` 与 `.test.js`。浏览器列列出本组变更的实测入口。短横线代表无独立脚本，按现场清单补验。表格由工具直接读取，列内用空格隔开，改名、拆分或新增文件时同步维护。每个文件归属唯一，跨组覆盖由关联和反向引用补足。
- 末列为必须升级的共享实现。其他文件只要实际改动公共规则、主结构或跨区安全边界，仍须声明风险，不能只凭路径缩小范围。共用模板、打包和外部依赖见表后。模块编号只用于选测，P-01 是波塞冬，P01 是气闸。
- 浏览器专项沿用 [walk.py](../../../projects/astra/olympus/acceptance/walk.py)，支持一次传入多个选项。pressure 同时复核 pads。仅 walk 默认走全路网。专项不能替代改动现场的实际操作、局部净距和真实页面的绘制检查。

| 编号 | 设施与职责 | 源文件 | 测试文件 | 关联 | 浏览器 | 触发完整验收的源文件 |
|---|---|---|---|---|---|---|
| FRAME | 舰体、龙骨与 K1 扩建 | hull keel keelPlan kits scale | keel kits scale | PORT HGR RING B1 | walk berth | hull keel |
| TIME | 全舰舰时与主循环 | shipWatch view runtime/loop runtime/session release | shipWatch watch session | GRID DC STOCK NAV ZEUS | energy pilot | shipWatch view runtime/loop runtime/session release |
| GRID | 普罗米修斯供能与散热 | powerDeck powerLink powerPanel powerScreen powerSpec powerView prometheus | powerBatch powerDeck powerEndurance powerLink prometheus | TIME DC DRIVE | energy | powerSpec powerLink prometheus |
| DC | 舱压、双闸与损管 | damageKit damageOps damagePanel damageView pressure pressureBoundary pressureRig pressureSpec | damageOps evacuation pressure pressureRig | NAV EVA GRID | pressure | pressure pressureSpec pressureBoundary damageOps |
| NAV | 全舰路网、换乘与工作点 | navigation passagePlot routeGeometry passages pathfinder walkGuide jumpPads travelPanel lift rescueLift rescueRail runtime/input runtime/motion runtime/transit runtime/walking | passages passagePlot navigation jumpPads lift | DC EVA RING | walk pads | routeGeometry passages pathfinder navigation walkGuide runtime/input runtime/motion runtime/transit runtime/walking |
| EVA | 气闸、换舷与回舱 | eva evaSeal evaControl evaPractice evaRig evaStation | eva evaSeal safety | GRID DC NAV | pilot | eva evaControl evaSeal |
| MED | 医疗与轮值 | passageDesk passageRig frontLimits frontCarrier frontTraffic frontSequence frontPose frontRig frontPractice frontStation medicalSpec shaftView shaftSequence shaftLimits medicalDeck medicalRoute medicalIsolation medicalLedger medicalWatch medicalPlant medicalScenes medicalDesk liftLimits liftSequence liftControl liftView liftDesk | frontTraffic medical07 shaftSequence shaftLimits medicalDeck medicalRoute medicalIsolation medicalLedger medicalWatch medicalPlant liftLimits liftSequence liftControl liftPlant liftDesk | GAIA RING HAB HGR M02 NAV DC GRID TIME B1 | walk pads pressure energy | medicalRoute medicalPlant medicalIsolation |
| GAIA | 盖亚、人员撤离与工蚁 | escape shaftTraffic rescueRig gaiaCrew gaiaPerson gaiaPeople gaiaSpec gaiaAnts gaiaLane gaiaHome gaiaDeck gaiaDesk parts/crew/equipment parts/crew/figures parts/crew/habitat parts/crew/habitatView parts/crew/rooms parts/crew/roster parts/crew/transfer parts/crew/workers | escape shaftTraffic gaiaCrew gaiaAnts gaiaLane gaiaHome | MED M02 G01 HAB RING DC NAV BOT CARGO GRID TIME R02 B1 FORGE | walk pads pressure energy | escape shaftTraffic gaiaCrew gaiaHome |
| HAB | A01 与 A02 住舱及公共段 | habitat quarters locker interior promenade capacity | locker | NAV RING DC | walk | — |
| RING | 双环、接驳与转动 | loop rotation radial transfer | loop rotation transfer | NAV R02 HAB W05 | water | rotation |
| G01 | 共用外廊、观测与操作岗 | crewWay lookout fieldDesk bypassLimits bypassCart bypassRoute bypassTraffic bypassPlant bypassRig bypassDesk | crewWay lookout fieldDesk bypassLimits bypassRoute bypassTraffic bypassPlant | NAV HAD M01 M02 DC GRID MED GAIA | x02 pilot pressure energy | — |
| M01 | 分析室和水务接口 | analysisRoom | analysisRoom | G01 W05 W06 | water | — |
| FORGE | 雅典娜与赫菲斯托斯首件 | forgeSpec forgeLedger forgeMotion forgeRig forgePlant forgeDesk | forgeSpec forgeLedger forgeRig forgePlant | M02 G01 NAV DC B1 P-01 GRID ORE STOCK BOT TIME | walk pressure pilot | — |
| M02 | 维修间与工具水站 | maintenance | maintenance | G01 W05 W06 B1 P-01 | pilot water | — |
| R02 | 后环总仓与 E02 补给 | depotHall stockWalk ringFreight warehouse stock11 stockCrew stockLedger stockStroke stockPractice stockRig stockStation stockTools | stockWalk ringFreight warehouse inbound stock11 | RING W05 CARGO STOCK GAIA | water | stock11 stockLedger stockCrew stockStroke |
| W05 | 供水、容器与回收调度 | waterStation orders delivery cyclePanel recycling | delivery waterStation recycling | W06 R02 M01 M02 B1 P-01 | water pilot | — |
| W06 | 回运设备、浓液与残料 | returnPanel returnPlan returnRoutes recovery | recovery returnRoutes | W05 B1 P-01 STOCK | water | — |
| STOCK | 公共库存、迁移与持久化 | inventoryJournal stores water | stores water | W05 B1 P-01 HAD | water pilot intake | inventoryJournal stores water |
| B1 | 密封箱轨与 LC-01 原座 | crossLine crossPanel crossRig runtime/freight | crossLine | P-01 HAD W06 STOCK | water pilot intake | runtime/freight |
| ORE | 得墨忒耳单批与下接双腔 | oreLedger oreCycle orePlant oreSpec oreRig oreDesk | oreLedger oreCycle orePlant oreRig | CARGO R02 W05 W06 FLOW FLIGHT HGR B1 GRID DC NAV STOCK | water flight | — |
| FLOW | 洁污分流与旋转接口 | flowSpec flowJobs flowLedger flowPlant flowKit flowAssembly flowRig flowDesk parts/model/flow parts/model/section | flowLedger flowJobs flowPlant flowRig | P-01 W05 W06 R02 RING M01 B1 GRID DC STOCK NAV | pilot water | — |
| P-01 | 波塞冬试验管与预留接口 | pilotDesk pilotFlow pilotLedger pilotRig pilotSpec pilotView pipePlan poseidon parts/model/pipeLayout | pilotFlow pilotLedger pilotRig pilotSequence poseidon | B1 HAD W05 STOCK | pilot | — |
| HAD | 哈迪斯 X02 与侧取 | hades hadesCargo hadesDesk hadesInterior hadesLedger hadesModel hadesPlan hadesRig hadesSpec hadesTransit hadesView refugeSupply refugeRoute refugePlant refugeDrill refugeRig refugeDesk trafficStyle parts/model/annotations parts/model/cargo parts/model/intake parts/model/intakeLayout parts/model/structure parts/model/surface | hades hadesLedger hadesRig hadesTransit refugeSupply refugeLift refugePlant refugeDrill | B1 P-01 DC G01 GAIA MED GRID | intake x02 | — |
| PORT | 中空母港 C、短颈、三舰与 10 号接驳 | port portCabins portConsole portStructure portTransit fleet fleetModel fleetPlan harbour harbourModel harbourPlan runtime/portView boarding10 shuttle10 shaftHousing harbourPractice harbourRig harbourStation | portStructure portTransit fleet harbour boarding10 | B1 BERTH FRAME NAV DC GRID TIME GAIA DRIVE | berth pressure pads walk | portStructure runtime/portView portTransit portCabins boarding10 shuttle10 shaftHousing |
| BERTH | 中央 01 泊位与试载 | berthControl berthDisplay berthEnvelope berthPanel berthRig berthSpec berthStudy | berthControl berthEnvelope berthRig | PORT B1 GRID | berth | — |
| HGR | 上置双舷机库与机务 | hangarCabin hangarCargo hangarCrew hangarHud hangarModel hangars dock yard | hangarCargo hangarOps hangarWorks hangars | FLIGHT CARGO GRID | flight | hangars |
| FLIGHT | EX-01、采集与返舰 | airframe attitude belly cabin equipment jets sortie surface terrain thrust voyage transferBay ice manipulator | attitude sortie terrain voyage transferBay | HGR CARGO BOT | flight water | — |
| BOT | 工蚁、工具与检修 | arm ballDrive biped face jetDrive legDrive myrmidon reaction robotView workshop | arm ballDrive biped face jetDrive legDrive myrmidon reaction workshop | CARGO HGR | flight | — |
| CARGO | 物流、加工、检疫与卸料 | backhaul cargoCell cargoDeck cargoView fold09 inspection09 inspectionRig inspectionStation dispatch feeder freight isolation logisticsHull processWing quarantine receiving refining supply | backhaul cargoCell cargoDeck dispatch fold09 freight isolation processWing quarantine receiving refining | R02 STOCK FLIGHT | water | fold09 processWing |
| DRIVE | 推进、点火、设备间和 P3 检修廊 | engineering service serviceDrive service12 serviceHardware servicePractice serviceRig serviceStation nozzles propulsion p3Panel pulse | engineering propulsion pulse service12 | GRID EVA FLAG G01 GAIA MED R02 NAV DC | energy walk pads | service12 serviceDrive serviceHardware engineering propulsion |
| FLAG | D++ 全景指挥、双层承压、独立接应、态势台 | flagSpec flagFrame flagGlass flagWindows flagRig flagRescue foreCustody bridgePractice bridgeRig bridgeStation flagDeck flagFloor flagRoom flagWall flagDesk holoSignals holoControl holoMesh holoRig holoModules armourShape armourPlates armourField armourWatch armourContour armourViewer armourDesk armourPlot armourConsole parts/bridge/consoles parts/bridge/instruments parts/bridge/panes parts/bridge/pressure parts/bridge/seating parts/bridge/stations parts/bridge/wall | flagSpec flagWindows flagRescue foreCustody flagFloor crewLift holoSignals holoControl armourPlates armourField armourWatch | FRAME GRID DC NAV GAIA ZEUS UI | walk pressure energy pads | flagSpec flagWindows flagRescue flagDeck flagFloor |
| UI | 界面、三维规划与剖视 | atlas bridge hud shipPlan workHud parts/model/primitives runtime/assembly runtime/modelExport runtime/links runtime/stations | hud shipPlan workHud | NAV | — | runtime/assembly runtime/modelExport runtime/links runtime/stations |
| ZEUS | 宙斯调度与雅典娜监督 | zeusPolicy zeusBays zeusRig zeusSignals zeusDispatch athena zeusRelief zeusDesk foreStructure forePressure foreRig forePower shortRescue shipBalance parts/fore/airlocks parts/fore/computing parts/fore/fixtures parts/fore/interfaces | zeusPolicy zeusBays zeusSignals zeusDispatch foreStructure forePressure forePower shortRescue shipBalance | TIME GRID DC NAV GAIA R02 MED BOT FORGE B1 STOCK | walk pressure energy | zeusPolicy zeusBays zeusDispatch athena zeusRelief foreStructure forePressure foreRig forePower shortRescue shipBalance |
| LOOK | 局部照明与材质 | lighting | — | — | — | — |

## 表外输入与现场检查

- 全舰入口 `view.js`、公共库存与迁移、统一舰时、主电热控、全舰气密边界、主通路及主结构变更需立即完整验收。修改构建脚本或包锁、被运行版引用的星渊号工作台或原评审共用几何时，先按共享输入处理。单纯修改历史评审说明不改变实装。界面模板 `index.html` 需复核按钮、键位、窄屏、收放和现场操作。只改外观也要确认未改变尺寸、碰撞体、状态或可读性。
- 水务与物流核查实采和演练隔离、领用与回收、计量、断点和唯一签收。M02、P-01、B1、HAD 共用 W06 柜，禁止一批两用。支根盲板、X02 封帽及断口保持原状。改动空间时查原位、抽换、移动包络和人员通路。母港 C 保留双侧短颈、加强筋、中央居中和侧舰水平。上置机库 B 保留人员、货运和直出分路。
- G01、双井、通行面和密封边界涉及真实绕行与待援。HX-A 与 HX-B 共用上层，G01 全段隔离时下层到 HX-S。保留 R01 生活预留、A02 扩舱、工作面和检修位。新增人员后另核多人负荷，不能复用单人结论。
- **V0.50.0 起**　双舱实体通行、备用电热、四级权限、独立直报与人工交回。另跑 acceptance/zeusRelease.py。改动授权、调度或跨区边界须全检。复查实采与演练隔离、舰长接管、B1 唯一签收、首件验零和双人护送。
- **V0.45.0 起**　M01 固定分管、R02 / E02 旋转接口、W05 洁净罐、W06 回收、B1 和 P-01。核污物隔离、旋转扫掠、接驳与候车、罐号、清洗与复用、托盘及残料去向。新接口须新建专项。沿用原环驱动与改动全舰转动控制有不同风险，后者必须升级。已确认部分见[实装](../flow.md)，运行 acceptance/flowRelease.py。新布局仍须三维评审。
- **V0.46.0 起**　ORE 在 LC-01 座下，实采单批。复用 C01、Q01、K01、R02 与货运支路。对 W05 锁轨、S04 顶口和 W06 首枚样件核原批、保位、读档、行程和人员侧操作。执行 [oreRelease.py](../../../projects/astra/olympus/acceptance/oreRelease.py)。B1 与 P-01 不收矿料。左舷工业舱保留。
