# 奥林匹斯号 V0.39.0 · 全舰通行与离岗验收

[从 L01 进入舰内导航](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#aboard) · [旋转查看全舰人员路线](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#crewRoutes) · [在线开发计划表](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule) · [下载 Excel 计划与通行清单](Olympus-V039-Plan.xlsx)

**最高建造原则**　同一名舰员能够经气闸出入母舰，在关闭快捷传送的条件下往返每个已开放功能区。人走开后，作业仍按舰上时间、资源和安全联锁继续。观察镜头、规划图和操作面板都读取同一套设备状态。每次增建都要复验去程、现场、回程和离岗后的结果。

[![主轴、双环、双舷机库与舰腹母港的人员通路](../../assets/olympus/crew-routes.jpg)](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#crewRoutes)

青线为人员步行通道，橙线为换乘，金点为隔离观察位，红色为受限位置。双环在规划图上以玻璃辐条示意。可以旋转、缩放或隐藏舰壳。进入「已建舱室」后，39 个剖视画面均可选择「引路至现场」，已经在舰内的人员会从原处出发。

## 第一次试走

1. 从 [L01 舰桥升降口](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#aboard) 进入，确认导航左上角显示「连续通行 · 直达关闭」。鼠标拖动环视，WASD 移动，Shift 加速，M 查看地图。右上「舰况」可查看舰上时间、双闸压力、双环、主机、机务、巡检与航次。
2. 按 **N** 选区域或搜索「住舱」。选 01 号住舱后可跟箭头走，也可按 **K** 让舰员沿标线步行并乘接驳舱。到站后按 E 打开个人柜。K 暂停引路，WASD 可接手。电梯和接驳舱已经启动时请先等它停稳。按「返程」可选择上一处目的地，按 K 开始返回。
3. 再按 N 搜索「左舷出舰」。K 走到 P01，待提示后按 **E** 确认泄压。外门开启后进入失重区。WASD 平移，空格上升，Q 下降。按 **T** 查看并切换到右舷目标，按 **R** 辅助返航。返航会绕开舰体并等待气闸外门。到 S01 内按 **E** 关外门、复压，待内门开启再走回主轴。也可从舱外选 S01，按 K 引路并按提示确认。
4. 前往 M02，按 E 派巡检臂后去 O2 或其他舱段。打开「舰况」核对三处装甲板的检查进度。回到原住舱，个人柜仍应保持开启。F2 只切换界面显示。
5. 从主轴 X=318 m 右舷进入 L03，乘接驳舱到弧顶再去中央 01 或左右两舰。母港改装保留 18、24、30 m 三种弧底上抬量。检修层可分别检查前后承力架。子舰只开放接收舱，离泊期间不能登舰。

![舰桥升降口的舰内导航和可选入口](../../assets/olympus/crew-nav.jpg)

开始新体验时，可用 [出舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#walk/P01-out)、[中央探索舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#walk/ship0)、[B1 接收窗](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#walk/B1) 预选目标。所有 `#walk/编号` 链接从 L01 出发。**已有作业时请在原页按 N 选站**，不要重新打开链接。旧版看样链接仍可直接进入现场，使用这类入口或启用站点直达后，请重新从 `#aboard` 开始连续验收。

## 哪些地方能到

| 分区 | 数量 | 到达方式和边界 |
|---|---:|---|
| 指挥与主轴 | 4 | L01、主轴中段、舰长席、舰首观察窗。F 入席或离席。 |
| 双舷气闸 | 4 | P01、S01 两个内侧入口和两处出舰目标。主机热态或信使号作业时受联锁保护。 |
| 前环居住 | 10 | R01 大厅、环廊、A01 八间住舱。乘辐条接驳舱进出。 |
| 后环生态与总仓 | 12 | R02 大厅、环廊、E02、总仓和 S01–S08 八个货区。 |
| 外廊与观测 | 9 | G01 三处支路，M01、M02 与各自水站，L02 到 O1，维修间到 O2。 |
| 物流与处理 | 9 | LC-01 调度、井窗、Q01、C01、B1 和下层货运廊、低温窗、H01 等。沿人员廊观察，不能踏上作业轨道。 |
| 左、右舷机库 | 14 ＋ 17 | 每舷两梯、两层候船厅、两个机务操作位置、八处泊位观察点。三处艇内外站点跟随 EX-01 转移，初始在 HR-01。 |
| 舰腹母港 | 11 | L03、检修层与承力架、弧顶、左右登舰廊、中央泊位及三处接收舱。 |
| 动力与挂载 | 7 | 主机控制、冷却、P3 检修和四个 K1 接口。P3 需停机冷却，空置锁座封闭。 |

共 10 个分区，97 个登记目的地。以标准 K1 配装、信使号停靠、主机冷态和三舰回接为准，95 处可到。另两处为 **KB1、KB2**，测试时另行在 K1 腹挂装上 TK-01、FR-02 验锁座。它们和 **B1** 浓液回运线分别编号。正式配置继续把 TK-01、FR-02 放在背部 A1、A2。DK-04 只在任务需要时选装。

## 人离开后怎样核对

| 试验 | 离岗动作 | 可检查的结果 |
|---|---|---|
| 总仓巡检 | 到 R02 的 S04 按 E 指派巡检，乘车返回主轴 | 「舰况」保留 S04 指派结果，两台工蚁继续自动巡检，区次继续累计。 |
| 双舷机务 | 走到左舷下层通高机务观察廊，派救援接收演练。断电、复电后前往右舷上层。 | 断电制动并保留进度。复电后完成演练，清洁前相邻列受限。可回左舷上层执行清洁。四个现场操作位置与总装两座机务间共用记录。 |
| 信使号改降 | 从 HR-01 选 HL-08 返航，经登艇廊上艇，驾驶返航，停稳断电后离席。 | 下艇地点变成左舷上层。N 搜 EX-01 时引路也会更新。可从主梯或备用梯回主轴。 |
| 一批水冰 | 在独立空白测试档从 M01 发起实采，离开跟踪镜头去 O2、Q01、M02。 | 抵达后环时人员留在 M02。20 kg 中 TK-01 留冰 4 kg，R02 接收净水 15 kg、固体残料 1 kg。 |
| 三舱用水与回运 | 三舱各取 5 kg。去母港时继续处理，W06 分趟回收，W05 收回空罐。M02 与 LC-01 可调度 B1。 | 此轮 2 kg 浓液经密封箱送到 LC-01。暂停后重载再恢复，运单只签收一次。管道试验段尚未通液。 |

![左舷通高机务台与演练进度](../../assets/olympus/crew-service.jpg)

![隔离人员廊中的 B1 接收窗](../../assets/olympus/crew-b1.jpg)

### 运行与保存的边界

- **离岗**指模拟正在运行时，舰员跨区、出舱、切换镜头或收起界面。由主循环推进舰上时间，任务可有自己的倍率、暂停、资源限制和确认步骤。隐藏、休眠或关闭页面时不累计离线产量。按键操纵的飞行仍需驾驶员负责。
- **存档**沿用原有库存、K1 和弧高格式。人员位置、已到站计数、柜门、机务演练、离泊动作和巡检等只保留在当前会话。实采前从 J 导出个人库存，另存 K1 并记录弧高。固定版和主入口共享同源存储，避免多页同时写入。
- **尚未交付**包括整舰能源与舱压预算、在航母舰运动、三艘子舰独立驾驶与完整内舱、地表步行以及完整生命支持。独立工坊、三维比选、地表试降和未开工模块不列为现役舱室。后续按[开发计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#schedule)逐项评审。

## 维护者复测

从仓库根目录执行。使用 Node.js 24、Python 3、Python Playwright 和 Chromium。系统已有 Chromium 时可设置环境变量 `CHROMIUM` 指向该程序。

```bash
set -e
(cd projects/astra && npm ci && node build-olympus.mjs)
for testfile in projects/astra/olympus/*.test.js; do node "$testfile"; done
python3 -B projects/astra/olympus/acceptance/walk.py --operations
```

72 个源码测试文件覆盖通路、设备、库存、模型与联锁。浏览器脚本在临时来源构建隔离测试页，驱动实际运动控制与界面，固定模拟步长，省略逐帧绘制。先连续走完 95 处并回 L01，再测两处选装与三档弧高。加 `--operations` 另开独立存档核对飞行、机务与 20 kg 交接。它不评估帧率。正式网页另行检查绘制、按键、窄屏与 GLB 导出。

程序从 [passages.js](../../projects/astra/olympus/passages.js) 读取目的地，用 [pathfinder.js](../../projects/astra/olympus/pathfinder.js) 计算同一通行面的可接入路段，再交 [walkGuide.js](../../projects/astra/olympus/walkGuide.js) 请求普通行走和换乘。设备由 [shipWatch.js](../../projects/astra/olympus/shipWatch.js) 与主循环推进。整舰 GLB 根节点的 `extras.personnel.points` 带 97 个编号、类型、参考面和面内 X、Z。环廊使用展开坐标，不能直接当世界坐标。GLB 是静态导出。

[设计规范](design-standard.md) · [双舷施工记录](twin-hangars.md) · [母港 C 记录](port-c.md) · [交接单](../../HANDOFF.md) · [恢复方法](../library/RECOVERY.md)
