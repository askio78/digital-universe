# 奥林匹斯号 · V0.38.0 上置双舷机库与舰腹母港

> **最高原则，自 V0.39.0 开始适用**　建造一艘完整、可生活和远航的母舰。关闭快捷传送，用同一名舰员经气闸自由出入，沿实体路线往返每个已开放功能区。人员离开、切换镜头或关闭面板后，各系统继续按舰上时间和安全联锁运行。后续所有施工均须按[全舰设计规范](docs/olympus/design-standard.md)验收。

[V0.38.0 五页图解验收手册](assets/olympus/Olympus-V038-Guide.pdf) · [标准泊位](assets/olympus/hangar-cell.jpg) · [通高机务间](assets/olympus/hangar-shop.jpg) · [货运剖视图](assets/olympus/hangar-cargo.jpg)

2026-12-23　基线 [v0.37.0](https://github.com/askio78/digital-universe/tree/v0.37.0)（8b012b0）。舰长批准六阶段改装。功能提交 91a36ed，正式快照使用标签 v0.38.0。下次先核对远端 main、标签和工作区，保留本地尚未发布的成果。

[舰尾看双舷 B 与舰腹 C](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarFront) · [双舷机库](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangars) · [右舷主梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarWalk) · [信使号登艇](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#dock) · [货运剖视](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarCargo) · [全舰规划](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#shipPlan)

[舰腹母港 C](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portC) · [双侧短颈与 B1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portNeck) · [L03 登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#portWalk) · [V0.37.0 单库原版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#dock) · [V0.36.0 原始评审](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.36.0/#harbourLoop)

## 先读这些

[建造原则](projects/astra/olympus/AGENTS.md) · [双舷施工、操作和回退](docs/olympus/twin-hangars.md) · [母港 C 施工记录](docs/olympus/port-c.md) · [工程档案](docs/olympus/README.md) · [建造计划](docs/olympus/roadmap.html) · [命名册](docs/olympus/naming.html) · [资产目录](docs/library/README.md) · [开发记录](docs/library/LOG.md) · [恢复方法](docs/library/RECOVERY.md)

仓库为 [askio78/digital-universe](https://github.com/askio78/digital-universe)。星渊号是技术原型，奥林匹斯号是 680 米级深空潜航母舰，长期目标是自足跨星系探索。赫菲斯托斯工坊负责装配和改装。工业风，桌面优先，按 4 GB 显存留余量。优先查已建接口与测试，避免重复开发或整份读取打包 HTML。新布局先交可旋转规划，重大变更按舰长确认的范围施工。实体通路、小地图、全舰三维规划、剖视、GLB 与实景一起验收。

## 已确认并实施的布局

- 上置双舷选用总体 B。每座长 108、宽 32、高 29 米，中心 X=316、Y=35、Z=±58。左舷 HL 为 +Z，右舷 HR 为 −Z。每舷四列两层，01–04 下层、05–08 上层。每侧一个通高工位，用于整备、救援和清洁演练。当前可运行的 EX-01 信使号只有一艘，初始停在 HR-01。V0.33 的 24 艘和 D01、D02 配对标记属于历史方案。
- 原左舷 D01 单泊位已退役。主轴 X=324.5 的主梯和 X=303.4 的备用梯均可前往两层。起降、货运、人员分路。停稳断电后，经双舷货梯和共用接收井接入 LC-01，低温仓、工蚁、检疫、加工、K01、R02 和回箱流程沿用原设备。保留 L02 与 O1。EX-01 腹部 D-01 无人机舱也保留。D01 前缀的历史静态单元文件仍可打开。
- 舰腹 C 是连续的中空弧框，短颈接上拱，双肩承侧舰，下弧汇入中央泊位，中孔贯通。原始草图中的 30° 侧倾已取消。01 远征探索舰 120 米居中，02 左舷行星登陆舰 105 米、03 右舷工程资源舰 110 米均水平。保留两侧双梁与独立登舰廊。禁止把历史示意直接套回现役模型。弧底相对最初草案默认上抬 24 米，仍可换 18、24、30 米三档。三舰可收廊、解锁、下移 46 米并回接，接收舱开放。
- 保留 M02 → LC-01 的 B1 密封箱回运轨道。短颈用两组承力架跨过原线，检修层、加强筋和快拆接口都在。主轴 X=318 右舷乘 L03，沿弧轨到三座泊位。K1 腹挂的 B1、B2 属于独立编号。默认 TK-01、FR-02 在 A1、A2，腹挂留空。DK-04 改为任务选装，原锁座、封盖、工坊模型和改装能力保留。旧配置带平台时先提示中孔遮挡，不静默替换。TK-01 与 FR-02 腹挂沿用 7.5 米偏置座。

## 本次改动与数据

| 阶段 | Git 提交 | 检查点 |
|---|---|---|
| 1 | 1cb5381 | 主轴通行、气闸与主机互锁、库存冲突、F2 和计时 |
| 2 | 27807d6 | 分离 LC-01 物流区、DK-04 任务选装 |
| 3 | 9ec7835 | HR-01 实艇、两路人员交通与首次回收 |
| 4 | f5930a5 | HL-01 跨舷备降、故障调度和隔离 |
| 5 | 1b4e110 | 双舷卸料、旧 D01 退役、实采与回运 |
| 6 | 91a36ed | 16＋2 全部启用、四类机务操作、联动图纸与导出 |

固定版本网页共享同一站点存储。切版前用 J 面板导出个人库存，另存 K1 方案，记下弧底上抬档位。不要让旧页与新版同时写入，回退时只恢复同一时期的一份快照。库存 `olympus.water.v1`、配置 `astra-680/k1` 和弧底 `olympus.harbour.c.v1` 沿用原格式。调度、演练、人员位置、巡检和子舰位移仅保留在当次会话。新页支持 Web Locks 时会排队检查冲突，旧页不能随之升级。

## 下一步

1. 用一座子舰泊位完成载荷、压差、喷流与 46 米脱离验证，先核实再扩展内舱。三舰尚无独立驾驶、任务结算或完整生命支持。
2. 双舷的机务演练不模拟真实灭火、损伤和检疫处置。多艇并行、增加实艇和扩至 24＋2 均待单独评审。保留下舷工业和舰背扩展空间。
3. 哈迪斯 X02 的 A、C 与母港空间冲突。B 只通过初筛，须按双舷现状复核再定址。波塞冬 M02 至 LC-01 试验管只在规划中，未通液。不得与 B1 重复扣料。

## 构建与交付

源码在 `projects/astra/olympus`。Node.js 24，在 `projects/astra` 执行 `npm ci` 和 `node build-olympus.mjs`。从仓库根目录执行 `for t in projects/astra/olympus/*.test.js; do node "$t" || exit 1; done`。本版 68 个测试文件。用 WebGL 2 浏览器检查上面的入口、实采 20 kg、B1、人员往返和 GLB 导出。回归须使用隔离存档。

每次改动前保存可回退基线，分项提交并写日志。发布按 [恢复方法](docs/library/RECOVERY.md) 新增 Git 标签、固定网页和 Google Drive 00、03、08 三处相应档案，核对字节数、SHA-256、线上入口和独立解压重建。旧快照保留。个人库存、凭据、私有备份地址与临时预览链接不进公开仓库。
