# 奥林匹斯号 · V0.37.0 舰腹母港 C

2026-12-22　母港 C 进入实舰验收。功能提交 `f59ee26`，接续 V0.36.0 交接基线 `4e8d0c9`。Git 标签 `v0.37.0` 与 `v0.36.0` 分别保留本次发布和上版交接状态。

[V0.37.0 母港验收](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#portC) · [短颈与 B1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#portNeck) · [L03 登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#portWalk) · [V0.36.0 原始评审](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.36.0/#harbourLoop)

固定版本使用独立路径。下方相对链接随主线更新，网页地址中的查询参数只用于刷新缓存。两版共享同一站点的浏览器存储，测试旧版库存前请先导出个人存档。

[母港实景](assets/olympus/index.html#portC) · [舰尾正视](assets/olympus/index.html#portFront) · [短颈与 B1](assets/olympus/index.html#portNeck) · [L03 登舰](assets/olympus/index.html#portWalk) · [剖视](assets/olympus/index.html#portSection) · [施工与验收记录](docs/olympus/port-c.md)

## 先读这些

仓库为 [askio78/digital-universe](https://github.com/askio78/digital-universe)。先看本页、[建造原则](projects/astra/olympus/AGENTS.md) 和上方施工记录，再按需查 [工程档案](docs/olympus/README.md)、[建造计划](docs/olympus/roadmap.html)、[命名册](docs/olympus/naming.html)、[资产目录](docs/library/README.md)、[开发记录](docs/library/LOG.md) 和 [恢复方法](docs/library/RECOVERY.md)。先核对本地与 main 的提交，保留尚未发布的本地成果。节省额度，优先复用已有组件，避免通读打包 HTML 或重复搭建。

星渊号是原型，奥林匹斯号是 680 米级深空潜航母舰。长期目标是自足跨星系探索。赫菲斯托斯工坊负责装配和改装。桌面优先，按 4 GB 显存留余量，中文折叠界面，工业风，先核实空间、动作和库存再细化材质。保留 D01、信使号、工蚁、实采加工、R02 配送和回收。舱内活动期间重力环和作业继续运行。

## 已确认的 C 方案

原始意图是一座连续的中空弧形母港。短颈接上拱，双肩承侧舰，左右下弧汇入中央泊位，中孔保持贯通。原始草图及 30° 侧倾的历史见 [V0.36.0 档案](docs/olympus/README.md#v0360-舰腹母港--共用弧形框架)。用户后续明确取消侧倾，保留中央舰居中，上抬弧底，重做侧接。切勿恢复 30° 斜挂、三座独立坞壳或贯穿中孔的吊柱。

本次已获准施工，保留 B1 回运线，短颈以前后两组承力架跨过横向货道，增加交叉加强筋、独立检修层和改装接口。01 远征探索舰长 120 米，02 左舷登陆舰 105 米，03 右舷工程资源舰 110 米，均水平。名称为功能称呼。两侧各有前后双梁、锁脚、独立登舰廊。默认弧底比 V0.36.0 上抬 24 米，可在 18、24、30 米之间换装。24 米是工程默认值，未永久定型。

## 现状与边界

- 实景随第 5 阶段总装。可单舰或依次收廊、解锁、下移 46 米、回接。按人员位置和设备状态联锁。主轴 X=318 米右舷有 L03 入口，检修层两端可登记，接驳厅沿两侧弧轨连通中央泊位，左右各有一段 25 米步行廊。每艘子舰开放接收舱。全舰规划、舱室剖视、小地图与现场同步。
- B1 继续按 M02 → D01 原轨道运行。K1 的 B1、B2 是另一组编号。默认 DK-04 保留，TK-01 和 FR-02 腹挂使用 7.5 米偏置转接座。保留 `astra-680/k1` 与 `olympus.water.v1` 格式，母港改装单独使用 `olympus.harbour.c.v1`。仅上抬量持久保存，人员位置、巡检标记和子舰位移属于当次会话。
- [挂架比选](assets/olympus/index.html#harbourLoop) 与 [D 机械挂架](assets/olympus/index.html#harbourDrive) 保留独立评审状态。上置双舷小艇机库仍为总体 B 规划。哈迪斯 X02 的 A、C 候选与现役母港空间冲突，B 仅通过初筛，用户尚未定址。波塞冬试验管在规划图中绕开 L03，尚未通液。
- 尚待验证载荷与疲劳、压差密封、喷流及独立飞行。先在一座泊位验证这些接口，再扩展子舰内舱。暂无独立子舰驾驶或任务结算。避免把演示、空间预留写成已运行的系统。

## 开发和交付

源码在 `projects/astra/olympus`。使用 Node.js 24，在 `projects/astra` 执行 `npm ci`、`node build-olympus.mjs`。从仓库根目录运行 `for t in projects/astra/olympus/*.test.js; do node "$t" || exit 1; done`。用 WebGL 2 浏览器验证以上入口与 D01、B1、实采存档。工坊支持导出整舰 GLB，在母港的「弧底改装」内还能独立导出母港外部结构。

用户长期偏好 GitHub Pages 和 Google Drive 双份归档。按当前授权执行，分别核对版本和校验值后记录发布状态。保留旧快照，公开仓库不得写入个人信息、存档或临时预览凭据。
