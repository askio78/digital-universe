# 数字宇宙 · 资产总目录

2026-12-21　｜　奥林匹斯号 V0.32.0　｜　[全舰命名册](https://askio78.github.io/digital-universe/docs/olympus/naming.html) · [全舰建造计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html) · [开发记录与下一步](LOG.md) · [备份和恢复](RECOVERY.md) · [世界观与工程档案](../olympus/README.md)

新会话先读本页和开发记录。按模块打开源码，避免一次读取合并后的 HTML、GLB 和所有历史档案。目录编号用于检索，模型和游戏内仍沿用原有编号。

## 独立作品与工具

| 编号 | 资产与基线 | 源码与复用范围 | 成果 |
|---|---|---|---|
| YL-001 | 游鳞 · 已发布 | [生成器、材质、骨骼、分镜及配乐](../../projects/youlin/README.md) | [网页、GLB、Blender、正片和音轨](../../assets/youlin) |
| AST-001 | 星渊号 · V1.1 技术验证原型 | [分层建模与启动交互](../../projects/astra) | [Astra.html 与演示](../../assets/astra) |
| HEP-001 | 赫菲斯托斯工坊 · V2.0 龙骨 | [工作台、共享船体、K1 方案导入导出](../../projects/astra/workbench/README.md) | [Keel.html](../../assets/astra/Keel.html) |
| OLY-001 | 奥林匹斯号 · V0.32.0 在建 | [总装、舱内行走、重力环和系统](../../projects/astra/olympus) | [离线体验、静态 GLB 与截图](../../assets/olympus) |
| MYR-001 | 工蚁 MYR-01 · 通用上身与五种底盘 | [底盘、伸缩臂与动作](../../projects/astra/olympus/myrmidon.js) 使用 three、terrain.ease，freight 驱动 D01 交接 | [W01](../../assets/olympus/MYR-01.glb) · [W01 重载](../../assets/olympus/MYR-01-H02.glb) · [B01](../../assets/olympus/MYR-01-B01.glb) · [T01](../../assets/olympus/MYR-01-T01.glb) · [L04](../../assets/olympus/MYR-01-L04.glb) · [L02](../../assets/olympus/MYR-01-L02.glb) · [检视与演练](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#myr) · [球轮演练](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#ball) · [舰外检修演练](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#jet) · [四足越障](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#legs) · [双足作业](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#biped) · [表情面屏](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#face) · [三指手](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#arms) |
| 赫菲斯托斯 · 换装台 | [转盘与夹具](../../projects/astra/olympus/workshop.js) | [静态 GLB](../../assets/olympus/Hephaestus-01.glb) | [五位换装台](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#forge) |
| D01 · 标准货箱交接 | [货箱、机械臂与交接动作](../../projects/astra/olympus/cargoCell.js) | [静态 GLB](../../assets/olympus/D01-C01.glb) | [交接试验](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#cargo) |
| D01 · Q01 检疫分类 | [扫描舱与分流](../../projects/astra/olympus/quarantine.js) | [完整交接单元 GLB](../../assets/olympus/D01-Q01.glb) | [检疫试验](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#qc) |
| D01 · C 线隔离处理 | [封装与分选](../../projects/astra/olympus/isolation.js) | [三箱暂存 GLB](../../assets/olympus/D01-C02.glb) · [预览](../../assets/olympus/c-isolation.jpg) | [异常样本](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#isolate) |
| D01 · A/B 加工平台 | [融冰与选矿](../../projects/astra/olympus/refining.js) | [双线 GLB](../../assets/olympus/D01-AB.glb) · [预览](../../assets/olympus/refining.jpg) | [融冰](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#ice) · [选矿](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#ore) |
| D01 · W02 工蚁转运 | [交接区与动作](../../projects/astra/olympus/dispatch.js) | [GLB](../../assets/olympus/D01-W02.glb) · [预览](../../assets/olympus/dispatch.jpg) | [净水转运](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#waterRun) · [精矿转运](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#oreRun) |
| K01 · 龙骨物流干线 | [磁轨车与接驳站](../../projects/astra/olympus/keel.js) | [GLB](../../assets/olympus/D01-K01.glb) · [预览](../../assets/olympus/keel.jpg) | [净水列车](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#keel) · [精矿列车](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#keelOre) |
| R02 · 同步货运接驳舱 | [接驳舱与辐条](../../projects/astra/olympus/ringFreight.js) | [GLB](../../assets/olympus/R02-Cargo.glb) · [预览](../../assets/olympus/ring-freight.jpg) | [净水入环](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#sync) · [精矿入环](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#syncOre) |
| R02 · 后环总仓 | [货架和分仓机构](../../projects/astra/olympus/warehouse.js) | [GLB](../../assets/olympus/R02-Warehouse.glb) · [预览](../../assets/olympus/warehouse.jpg) | [净水入库](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#warehouse) · [精矿入库](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#warehouseOre) |
| R02 · 总仓巡检廊 | [八区货架与巡检工蚁](../../projects/astra/olympus/depotHall.js) | [测试库存实景](../../assets/olympus/depot-hall.jpg) | [第一人称巡检](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#depot) |
| D01 → R02 · 连续联运 | [运输控制](../../projects/astra/olympus/cargoView.js) | [实采入库测试](../../assets/olympus/inbound.jpg) | [水冰全程](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#inbound) · [矿石全程](https://askio78.github.io/digital-universe/assets/olympus/?v=0260-ore#inboundOre) |
| S01 → D01 → R02 · 实采联运 | [自动飞行](../../projects/astra/olympus/voyage.js) · [总仓接收](../../projects/astra/olympus/receiving.js) | [航次实测](../../assets/olympus/voyage.jpg) | [从总仓发起实采](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#voyage) |
| D01 · 泊位观景廊 | [舱体与侧窗](../../projects/astra/olympus/dock.js) · [航次控制](../../projects/astra/olympus/supply.js) | [观景廊与总仓实测](../../assets/olympus/watch.jpg) | [在舰内发航](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#watch) |
| D01 · 货运甲板与扩建船坞 | [结构](../../projects/astra/olympus/yard.js) · [升降机](../../projects/astra/olympus/cargoDeck.js) | [实测截图](../../assets/olympus/freight-deck.jpg) | [看外形](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#drydock) · [乘梯](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#liftD01) · [卸货窗](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#freightDeck) · [设备间](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#works) |
| D01 · 资源处理翼与龙骨外廊规划 | [巡检通道](../../projects/astra/olympus/processWing.js) · [布局](../../projects/astra/olympus/keelPlan.js) | [实测图](../../assets/olympus/process-wing.jpg) | [巡检廊](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#processWing) · [候船区](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#wingEntry) · [三维规划](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#keelPlan) |
| 奥林匹斯号 · 全舰三维规划 | [空间布局](../../projects/astra/olympus/shipPlan.js) | [整舰与舱段](../../assets/olympus/ship-plan.jpg) | [全舰规划](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#shipPlan) · [龙骨规划](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#keelPlan) |
| 哈迪斯 · X02 挂载比选 | [方案与净距](../../projects/astra/olympus/hades.js) · [甲板与外壳](../../projects/astra/olympus/hadesModel.js) · [交互](../../projects/astra/olympus/hadesPlan.js) | [三案对照](../../assets/olympus/hades.jpg) | [三维比选](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#hades) · [三层甲板](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#hadesDeck) |
| 波塞冬 · 全舰管网 | [管线与接口](../../projects/astra/olympus/poseidon.js) · [三维规划](../../projects/astra/olympus/pipePlan.js) | [规划截图](../../assets/olympus/poseidon.jpg) | [全舰管网](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#poseidon) · [M02 试验段](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#poseidonPilot) |
| B1 跨舱回运 | [运输及签收](../../projects/astra/olympus/crossLine.js) · [运载车与接收间](../../projects/astra/olympus/crossRig.js) | [实测图](../../assets/olympus/cross-line.jpg) | [单箱演练](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#crossLine) · [实采调度](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#crossLive) · [观察窗](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#crossWindow) |
| 全舰回运规划 | [候选线路](../../projects/astra/olympus/returnRoutes.js) · [三维交互](../../projects/astra/olympus/returnPlan.js) | [规划截图](../../assets/olympus/return-plan.jpg) | [对比 A / B 方案](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#returnPlan) |
| 工蚁回运与空罐复用 | [回运调度](../../projects/astra/olympus/recovery.js) · [设备](../../projects/astra/olympus/waterStation.js) | [实测图](../../assets/olympus/returns.jpg) | [W06](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#returnShop) · [W05](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#returnTank) · [实采](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#returnDesk) |
| 舱内用水与回收 | [水量核算](../../projects/astra/olympus/recycling.js) · [设备](../../projects/astra/olympus/waterStation.js) | [实测图](../../assets/olympus/recycling.jpg) | [育苗](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#irrigation) · [分析](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#labWash) · [维修](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#toolWash) |
| R02 按需净水配送 | [调度](../../projects/astra/olympus/delivery.js) · [取罐与接收设备](../../projects/astra/olympus/waterStation.js) | [实测图](../../assets/olympus/delivery.jpg) | [演练](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#delivery) · [实采](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#supplyDesk) |
| D01 回箱吊机与 K01 空车返程 | [吊机与联锁](../../projects/astra/olympus/backhaul.js) | [实测图](../../assets/olympus/backhaul.jpg) | [回箱](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#backhaul) · [空车](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#returnCar) · [观察廊](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#intake) |
| O1 坞顶起降观察台 | [升降机与观察台](../../projects/astra/olympus/lookout.js) | [实测图](../../assets/olympus/lookout.jpg) | [上行](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#o1Lift) · [观察台](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#o1) |
| G01 全廊与 M01 分析室 | [任务终端与舱室](../../projects/astra/olympus/analysisRoom.js) | [实测图](../../assets/olympus/analysis-room.jpg) | [全舰规划](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#shipPlan) · [前联络廊](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#g01Fore) · [分析室](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#m01) · [冰体投影](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#briefing) |
| 专用操作面板 | [控制](../../projects/astra/olympus/workHud.js) · [界面标准](../../projects/astra/olympus/AGENTS.md) | [实测图](../../assets/olympus/work-hud.jpg) | [工蚁](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#ball) · [换装](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#forge) · [物流](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#cargo) |
| 舰载界面 · F2 展开与收起 | [控制与舰况](../../projects/astra/olympus/hud.js) | [界面实测](../../assets/olympus/hud.jpg) | [总装](https://askio78.github.io/digital-universe/assets/olympus/?v=0260) · [巡检](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#o2) · [点火](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#aft) |
| M02 · 工程维修间与 O2 观景平台 | [模型和巡检臂](../../projects/astra/olympus/maintenance.js) | [实测图](../../assets/olympus/maintenance.jpg) | [步行入口](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#m02Entry) · [工作间](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#m02) · [观景平台](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#o2) |
| G01 · 外廊一期与舱室剖视 | [外廊机构](../../projects/astra/olympus/crewWay.js) · [剖视](../../projects/astra/olympus/atlas.js) | [实测图](../../assets/olympus/crew-way.jpg) | [外廊](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#crewWay) · [主轴入口](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#g01) · [舱室剖视](https://askio78.github.io/digital-universe/assets/olympus/?v=0260#insidePlan) |

## 奥林匹斯号可复用组件

下表各项随 OLY-001 发布，共用 [Three.js 工程](../../projects/astra/package.json) 与 [构建脚本](../../projects/astra/build-olympus.mjs)。目前没有分别导出独立模型。动态交互需要网页代码。

| 编号 | 组件 | 源码入口与依赖 |
|---|---|---|
| EX-001 | 信使号 EX-01，六座、折叠翼、起降 | [dock](../../projects/astra/olympus/dock.js) 集成 cabin、airframe、sortie、attitude、pulse、terrain、surface |
| EVA-001 | 六人装备柜与托盘 | [kits](../../projects/astra/olympus/kits.js) 使用座位表，equipment 建柜，supply 处理检视 |
| DR-001 | I–01 采样无人机 | [belly](../../projects/astra/olympus/belly.js) 与 manipulator、transferBay、ice 协作 |
| DR-002 | I–02 测绘机 | [belly](../../projects/astra/olympus/belly.js) 共用托架和出动时序 |
| DR-003 | I–03 照明机 | [belly](../../projects/astra/olympus/belly.js) 共用托架，提供作业照明 |
| LOG-001 | D01 低温仓与接收支线 | [freight](../../projects/astra/olympus/freight.js) 管理货运车、气闸和仓储，supply 提供监视视角 |
| RES-001 | 水冰库存与循环 | [water](../../projects/astra/olympus/water.js) 负责质量守恒，stores 在收货结束后入账，依赖 K1 |
| RING-001 | 双环、同步接驳与通行 | [rotation](../../projects/astra/olympus/rotation.js)、transfer、radial、loop，R02 货运接驳尚未实现 |

## 文件索引

- [发布文件 SHA-256](../../SHA256SUMS) 按路径列出全部现有发布文件。新增、替换或移除发布文件时同步更新。
- [源码许可](../../LICENSE) 与 [素材授权](../../LICENSE-ASSETS.md) 分开管理。保留第三方许可。
- 云盘按 00 工程档案、01 工坊、02 星渊号、03 奥林匹斯号、04 通用资产、05 材质、06 概念图、07 影片、08 历史版本归档。个人云盘链接和核对明细仅放在私人归档中。
