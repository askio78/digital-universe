# 数字宇宙 · 长期开发记录

## 2026-12-31 · 2.24 · V0.52.1 05 号主轴绕行

从 7685e74 的轻量工作区接续，沿用 2.23 模型。先核前灯突出量、门框和停车余量，分批接入绕行路线、交通停用、实舰集结、供电与操作台。撤回和待援均在原图实走。补测外廊单独停用后借道 07、集结路径全断、原位停车再起步和集结与编队交接帧。全舰共用接口改动触发完整验收。第 98 页提供参数复算。[操作与复验](../olympus/bypass-521.md) · [增量验收](../olympus/acceptance/README.md) · [恢复](RECOVERY.md)。

## 2026-12-31 · 2.23 · 05 号主轴绕行二级动态评审

基于 3df2894 默认轻量工作区和 V0.52.0。复用原母舰、现役 296 节点通行图、两名舰员及 G01 原门组。[三维评审](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/) · [边界与复算](../olympus/bypass-223/README.md)。正常 216 m，X313 绕行 259 m，指定 X245 分流 395 m。双断撤至 DC-01，不能记作抵达。按假设人车宽度与三处间距，门框会车差 310 mm，建议损管组先行，队尾过线再反放。

核对 19,004 个状态、双向断路、门序、止线和 DC 保留位。完成六种镜头、11 个锚点、五种视窗、门宽边界、离线与存储复核。Node 24、Chromium 156 软件 WebGL 2，4 核配额、16 GiB、余约 8.5 GiB。修正单精度门位识别和剖面横栏，原 GLB 无缓存重建逐字节一致。二级资料和恢复增量单列。未改现役、存档与标签，等待舰长确认。

## 2026-12-31 · 2.22 · 07 号发布与恢复复验

正式运行提交 [82d94ab](https://github.com/askio78/digital-universe/commit/82d94abe3c126fb75f5defe6fe6f57ac21a0363d)，现役页与固定版 SHA-256 均为 `f46f98056dfcf66e7288eb0b130eb2a470043ead9c3215d7d8b8f658963e469b`。完整副本与轻量工作区同版构建一致。[验收记录](../olympus/acceptance/history/v0.52.0.json)收录选测、实际输出摘要及限制。139 个源码测试文件、10 组航次、15 项浏览器专项、双向转运与无传送往返通过。现役整舰导出与上一版同舰时对照，站点一致，三角面增加 32。

发布体检时间为 Thu Dec 31 04:18:41 UTC 2026。内存上限 16 GiB，当时占用 7.08 GiB，实例累计峰值 8.88 GiB，无内存耗尽或强制终止。磁盘剩余 5.6G。构建与 WebGL 2 正常。浏览器限制直接导航本地文件，复验包在断网隔离来源验证。

完整工程 1258 件，9 卷。云盘 00、03、08 按同一运行提交追加，逐件核对独享权限、字节数及原件摘要。本地和回读共重建 14 个入口，完整包与六批源码各一组。恢复后另跑 07 专项。登记增量只涉及交接状态、记录和校验表。保留 v0.51.5 和 86c2567 两个回退参照。

## 2026-12-31 · 2.22 · V0.52.0 · 07 号短井出口

舰长确认 2.21 后进入三级施工。从 86c2567 的轻量工作区出发，先核回转握持、门位与制动，再接入原有两井、共桥、实舰班表、工蚁和医疗台。独立演练与航次分开。[07 号操作与分批记录](../olympus/shaft-520.md) · [原设计](../olympus/shaft-221/README.md) · [计划表第 97 页](../olympus/Olympus-V0520-Plan.xlsx)。

实装网格复测发现端握时鞋尖曾伸出保护长度。缩短步幅，按前后轮接地修正坡面握姿，主轴最后两米一并限速。两向三档共查 6,096 帧，端部最远约 1.724 m。门前制动余量按当前仿真假设为 70.25 mm。保留 1.36 m 喉口和三轮单列，不允许人车并行。

正式检查采用完整工作树。4 核配额，16 GiB，余约 11 GiB，Node 24.22.3、esbuild 0.25.11、Chromium 156 软件 WebGL 2。共享通行与五版计数触发全检。运行提交、验收和双端恢复分别登记在[验收历史](../olympus/acceptance/history.md)。07 待舰长复验，未扩展到其他通行点。

## 2026-12-31 · 2.21 · 07 号短井出口二级动态评审

从 5069929 复用轻量工作区、现役门位和医疗转运模型，以及同一母舰 GLB。交付[独立三维页](https://askio78.github.io/digital-universe/docs/olympus/shaft-221/)和[专项复算](../olympus/shaft-221/README.md)。按 0.01 s 间隔检查 65,008 个状态，另核原门和共桥同断时六岗无路。双向三轮各 66 s，保护带差 40 mm，居中回转单侧余 58.51 mm。反向三轮、B01 退让、失联复核和偏心禁行仅供评审。

浏览器实测正反六轮、清场、闸心失联与复核、六岗待援、偏心标红、七种视角及窄屏。隔离单页无外部请求，未写存储。Node 24、Chromium 156 软件 WebGL 2，4 核配额、16 GiB 内存、工作区余约 12 GiB，未发生内存耗尽。运行输入与 v0.51.5 一致。按二级规则保留独立展示、日志和可恢复增量。未动现役、标签与个人存档。等待舰长复验及确认。

## 2026-12-31 · 2.20 交接补充 · 轻量工作区优先

按舰长确认更新[新会话入口](../../HANDOFF.md)、[当前状态](../../CURRENT.md)、[项目指引](../../AGENTS.md)及[交接维护](RECOVERY.md#交接维护)。一级规则落档。日常开发默认优先复用已核对的轻量工作区，仅按任务补读。原有验收、备份和施工授权边界不变。现役仍为 V0.51.5，第 03 阶段待舰长复验。

以 a3a1d4a 为前置提交。复核两份入口、工作区选择、相对链接、文件校验及运行输入差异。按 00 和 08 追加交接资料、增量及校验报告。恢复时在干净副本上接续原验收增量，详见[恢复说明](RECOVERY.md)。

## 2026-12-30 · 2.20 · V0.51.5 工程瘦身与架构整理

三级工作，按[六批记录](../olympus/maintenance-220.md)执行。以 e34c121 和已核备份冻结原版。使用独立日常工作树，解除通行循环引用，拆开已采用部件和评审快照，按职责整理运行入口。保留同一艘舰、同一人物、舰时、联锁、全息台、实装模型和旧航次。入口缩至 69 行，现役少 664 行，成品增加 8,810 字节。维护原案与固定页，未启动第 03 阶段或自动诊断。

Wed Dec 30 12:19:03 UTC 2026，CPU 配额 4 核，内存上限 16 GiB，交换空间 0。用量从 3.41 到 2.08 GiB，实例累计峰值 11.0 GiB，内存耗尽和强制终止计数未增加。可用磁盘从 16G 到 13G。Node 24、esbuild 0.25.11、Chromium 156、WebGL 2，Mesa llvmpipe 软件绘制。 全舰完整验收覆盖 434 个输入、135 个源码测试文件、10 组航次和 14 项浏览器专项。另核实页导出、离岗、真实读数与演练隔离。同一时刻的模型变换一致。修正 J 物资把 V5 或 V6 显示为 V2 的旧提示，六代存档双向验证通过。标牌贴图的像素差异、软件绘制和本地文件环境限制见[记录](../olympus/maintenance-220.md)。工作区与源码先独立复建。正式包与回读结果另记。

### 2.20 发布验收与回退

[01 5d81cf7](https://github.com/askio78/digital-universe/commit/5d81cf7f1da0c3bc416937283b3909be58c833a4) · [02 c570e32](https://github.com/askio78/digital-universe/commit/c570e32c723b4986c274ffb921b1e97fdac45297) · [03 cacba67](https://github.com/askio78/digital-universe/commit/cacba674be473295159d47ce6246e1d8a56efcef) · [04 de4bac1](https://github.com/askio78/digital-universe/commit/de4bac1515a67eb63d8ee4f77986022476aa4bd3) · [05 0aa4680](https://github.com/askio78/digital-universe/commit/0aa46806a662968a296f49d548659023d16203fa) · [06 7152b65](https://github.com/askio78/digital-universe/commit/7152b650ac7dc40191fa21332c3b0da5f6863674)

运行提交 [7152b65](https://github.com/askio78/digital-universe/commit/7152b650ac7dc40191fa21332c3b0da5f6863674) · [验收输入和实测](../olympus/acceptance/history/v0.51.5.json)。核对线上现役与固定页、上一版、交接索引、计划表、旧操作手册和 2.19 评审入口。

按序复核 9 卷、XZ、ZIP、提交注释、CRC 和 1,229 个工程文件摘要。完整包及六个源码检查点分别在本地和云盘回读两组独立目录中，用锁文件离线安装、重建和核对网页。七个入口均与相应批次逐字节相同。两次完整包均复跑 135 个源码测试文件、依赖图、工作区检查、选测与路网。回读完整包另跑全套 162 条验收命令，含 10 组浏览器航次和 14 项浏览器专项。13 个历史入口另在断网浏览器中逐一复开，与发布版一致。运行提交还实建独立工作区，575 个受控文件、7.025 MiB，可按需补回模型、固定页和全量 1,285 个文件。

从原网址核对 22 个旧固定版及 28 个历史工程页面，HTML 均与整理前一致。回读复建后，实例累计峰值 11.33 GiB，磁盘余 7.4G，无新增内存耗尽或强制终止记录。

复验日志中，142 份完全一致，19 份仅测试耗时不同，1 份仅自由步行累计距离末位不同。复走 D++ 两侧与中央阶梯，原版、发布版及两次回读版各 1,067 帧。坐标分量最大差约 5.33 × 10⁻¹⁵ 米，视点高度和终点相同。原始数值见验收记录。

软件全检不代替舰长复验。保留个人存档。第 03 阶段 B 方案已确认，复验前不施工。

## 2026-12-30 · 2.19 · 第 03 阶段全舰实体通行二级评审

舰长已确认 2.18 行动方针，批准第 03 阶段二级评审。D++ 仍待舰长复验。第三阶段方案待确认，未施工。基线 6f433f4 与 v0.51.4，旧清单 707 项。复用原 GLB 和现役路网，新增[独立三维评审](https://askio78.github.io/digital-universe/docs/olympus/transit-219/)、[专项复算](../olympus/transit-219/checks.json)与评审源码。12 点和 17 组任务。19,044 组起终代价比对、48 种配装的 6,624 组往返、80 种医疗方向与六岗三轮过闸，限原仿真与路网。修正评审播放状态及弧长计量。Chromium 核全部现场和路线、选装、反向、检索、图层与桌面及手机布局。08:11 UTC 初检 4 核、16 GiB、17 GiB 磁盘余量，未见内存耗尽。原运行标签、代码、存档均不变。本次只验评审与增量恢复，未执行三级全舰施工。

## 2026-12-30 · 工程档案 2.18 · 开发总计划与行动方针

一级规划归档。依舰长指示记录[自动诊断待施工项目](https://askio78.github.io/digital-universe/docs/olympus/plan-218/#diagnosis)。复核 V0.51.4 运行提交 706c01a、2.17 验收提交 25a3c4c 和旧清单 703 项。沿用原板件、主推和全息台，未改源码、模型、存档、固定体验或运行版本。第 02 阶段待复验，第 03 阶段尚未开工。

[总计划](../olympus/plan-218/README.md)核对七项长期能力、建造历程、八阶段顺序、原十组排查和 20 项收尾。第 08 阶段贯穿自检，自动诊断建议依次覆盖三联主推、逐板、全舰及维修复测。原六批收尾另列，不混用升级阶段号。保留试住上限、扩编条件及暂缓的机务、子舰与远航。

[网页](https://askio78.github.io/digital-universe/docs/olympus/plan-218/)支持按优先级、状态与收尾批次查找。复用 V0.51.4 实录图，按 320、390、768、1000、1440 像素复核导航和筛选。带筛选打印仍含 20 项。[阅读版](../olympus/plan-218/Olympus-Plan-2.18.pdf)共 12 页。[工程表](../olympus/plan-218/Olympus-Plan-2.18.xlsx)继承 89 页签，补 90–95 六页，更新总览、阶段与归档索引。校验公式、引用和页签，保留原表与验收凭证。

06:45 UTC 初检 4 核、内存上限 16 GiB、盘余 18 GiB，Node 24.22.3、esbuild 0.25.11、Chromium 156。07:06 UTC 出表与排版复核后，环境累计内存峰值约 11.0 GiB，内存耗尽及强制终止 0，盘余 18 GiB。仅核文档与恢复增量，未重建运行版、未重跑全舰验收。按[恢复规则](RECOVERY.md)保留原 2.17 恢复点，新增档案按提交短号追加，回读和恢复结果以私有校验报告为准。

## 2026-12-30 · V0.51.4 · 三级施工 2.17

舰长确认整板和单台推进器红色缓闪方案，授权按原规则使用私人云盘。自 413cbb3 接续，运行基线 v0.51.3 指向 b52221d。开工核对 674 项发布清单、固定页、上版备份和 Git 对象。初检 05:14 UTC，4 核、16 GiB 上限、22 GiB 盘余，未见内存耗尽。沿用六阶段提交、完整工程分卷、源码检查点和验收增量。

[整板与单机告警](../olympus/flagship-514.md)按实际几何拆分三台 P3。整件红光随舰钟明暗变化，每轮 1.25 秒。测绘台和舰外保留板内轮廓。机务登记和全息演练分开，真实告警优先。共用试车台依照原流程冷却，逐台确认维修和复测。航次无预置损伤。保留原 0.60 m 横向展示、功耗、舰长席、双列撤离、原有路网和个人存档。

共用显示循环变化触发全检。先核对单机报障、两台同时故障、两块板分别解除、轮廓回看、透视和收起。跨缝测试首次给 7 m 宽的 F05-P 输入了越界轮廓，系统按原规则拒绝。改为相邻板各自边缘内的有效坐标后复验通过。根据手机实页调远整板演练的竖屏视角，复核舰首与舰尾均在画面内。新版机务面板包含两层标题，旧能源专项一次匹配到两个目标。限定外层试车标题并补查三台按钮，保留原有满载热保护断言。工程计划增补第 88、89 页。第三阶段全舰实体通行工程仍待舰长决定。

### 2.17 发布验收

运行提交 [706c01a](https://github.com/askio78/digital-universe/commit/706c01aad2039d159a95362e05663ec863ab5e98) · [验收输入与范围](../olympus/acceptance/history/v0.51.4.json)。2026-12-30 06:14:57 UTC，4 核限额、16 GiB 上限、交换 0，累计峰值 11.00 GiB，内存不足和强制终止均为 0，磁盘余 20G。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。实页报障初测在确认后等候联锁时超时。同一构建用浏览器双击复测，间隔约 93 ms，报障、切镜、复测和联锁通过。未改变 5 秒确认窗口。能源专项旧选择器匹配两层标题，改为定位原外层并补查三台按钮后，同版满功率、热保护及冷却专项通过。
自由步行首轮在并发软件渲染下超过浏览器默认 30 秒载入时限。维持脚本、网页与所有断言，仅将页面载入等待设为 240 秒复跑，1,067 帧、146.97 米、侧梯与中央阶梯均通过。
断网平板首轮在重新导入后的复测步骤超时。同版页面使用原触控入口复跑，记录两次触控间隔 1.53 秒。导出、空白页恢复、单板复测及收起通过，未发起外部请求，未改原 8 秒窗口。断网触屏测试仅向浏览器提供本版单页，核对导入导出、重复读数拦截和复测。本环境的浏览器管理策略禁止直接访问本地 HTML，未验证双击打开。

共用显示循环改动触发全检。413 项输入、134 个源码测试文件、13 项验收工具测试、10 组航次工况与专项浏览器验收通过。三台 P3 各含 5,648 个投影三角面。复测 01 与 03 同时报障、逐台解除、冷却和点火联锁、收起和失电、演练与实况抢占。三种弧高每次各装配 676 块。现役弧高复测 676 个板号，另两种弧高各复测 160 个替换板号，共 996 个不同板号。跨缝分别标红，换板复测保留邻板与旧轮廓。无探针成品验证 P3 报障、同页舰长席与圆台，另验旋转、透视、单板、手机横竖屏和装甲导入导出。按固定帧间隔逐帧核对，故障单机缓闪周期 1.25 秒，其余两机保持蓝色。单板暗相保留红边并透出舰体。

关闭传送实走至圆台。无探针单页核对 K、E、X、H、R、Esc 与触控收起，退出仍在原位。工作 120 W、收起 4 W、断电 0 W。火警、失压和共用供电不会推断单机故障或板内破口。48 种配装、6,624 组圆台往返、914,112 对有向路线。核查 33 项净空、192 组配平、61,513 个可走采样点，无人体相交和悬空。

完整工程包 1,151 个文件，9 卷按序合并后核对 XZ 和 ZIP、提交注释、CRC 和独立清单。核对六个阶段 ZIP、提交和摘要。完整包和第六阶段分别还原，按锁离线安装重建，HTML 与固定版本逐字节一致。主推、板面登记、轮廓、巡检、遥测和控制复测通过。完整包踏面、净空与配平输出逐字节相同。 同版验收资料在运行标签之后增补。V0.51.1 自由通行、V0.51.2 圆台、V0.51.3 测绘与 V0.51.4 告警留待舰长亲自复验。

## 2026-12-30 · V0.51.3 · 三级施工 2.16

舰长要求把装甲损伤精确到各板的局部轮廓，确认 676 个实装板面方案并授权发布。基于 19dcce0 接续，复核 v0.51.2 标签 835f4c3、固定页与私有备份，开工时全库 634 项摘要一致。4 核、16 GiB、无交换区，开工可用磁盘 26 GiB。构建使用 Node 24.22.3、esbuild 0.25.11、Three.js 0.180.0。

[逐板施工](../olympus/flagship-513.md)沿用原席位、通道、圆台和母舰。三档配型每档 676 面，保留 21 个区域的独立损管信息。实页七点跨缝测试、单板复测、回看、保存与恢复分开验收。模型合批和主循环改动触发全检。通行、圆台与逐板测绘均留待舰长本人复验。

### 2.16 发布验收

运行提交 [b52221d](https://github.com/askio78/digital-universe/commit/b52221d1dc8e7f0c2d27337a75d96049cc9cbda4) · [验收输入与范围](../olympus/acceptance/history/v0.51.3.json)。2026-12-30 04:39:37 UTC，4 核限额、16 GiB 上限、交换 0，累计峰值 7.41 GiB，内存不足和强制终止均为 0，磁盘余 24G。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。并发运行时自由步行首轮载入超过 30 秒，同一脚本和同一成品单独复跑通过，保留全部断言。断网触屏测试只向浏览器提供单页字节，核对导入导出、重复读数拦截和复测。受管浏览器禁用 file 协议，未核验直接双击打开。

改动涉及装配几何、视图和主循环，按增量规则触发全检。410 项输入，134 个源码测试文件、13 项验收工具测试、10 组航次工况与专门浏览器验收。三档配装各登记 676 面、4,204 个有效三角面，跨配装共 996 个独立板号。另在隔离浏览器对全部 996 号逐板施加单格测试轮廓，分批导出和还原，逐个核对精确格址、面积、损失、复测和旧掩模。单板 0.500 m²、七点跨缝描边、板缝与井口、重叠并集、跨缝演练、重力环随动、复测与回看、导入导出和演练隔离均通过。

关闭传送实走至圆台约 19.6 舰秒。无探针单页用 K、E、X、H、R、Esc 与触控收起，退出仍在原位。运行 120 W、收起 4 W、断电 0 W。O2 巡检只记录到访，HL2 火警不写破口。自由步行 146.97 m，61,513 个站位无缺底或穿身。48 种配装覆盖圆台和 138 个目的地的 6,624 组往返。21 区损管、410,400 次撤离路径试算、288 次就地避险、33 项净空与 192 组配平试算通过。

完整工程包 1,124 个文件，9 卷按序合并后核对 XZ 和 ZIP、提交注释、CRC 和独立清单。核对六个阶段 ZIP、提交和摘要。完整包和第六阶段分别还原，按锁离线安装重建，HTML 与固定版本逐字节一致。板面登记、轮廓、巡检、遥测和控制复测通过。完整包踏面、净空与配平输出逐字节相同。 同版档案增量在运行标签之后增补。V0.51.1 自由通行、V0.51.2 圆台视线和 V0.51.3 逐板测绘留待舰长亲自复验。

## 2026-12-29 · V0.51.2 · 三级施工 2.15

舰长选定 2.14 的横向高位方案。施工从 3b9d05c 接续，保留 V0.51.1 的通行修复。开发前核对 Git 基线、旧固定版、备份和校验表，识别出 2.14 历史评审的两份目录变更。4 核，16 GiB，WebGL 2 软件绘制。六阶段见 [全息态势台](../olympus/flagship-512.md)。

按增量规则，变更涉及主循环、供电与通行，升级为全舰完整验收。新增圆台站点后重新核算撤离与双向通行范围。修复 H 键重复响应，关闭圆台传送，近看时让告警圈完整显示。保留上版复验要求和 V0.54.0 周期，不提前推进第三阶段。

### 2.15 发布验收

运行提交 [835f4c3](https://github.com/askio78/digital-universe/commit/835f4c3904dcaf0949976431b8719b291c54de01) · [验收输入与范围](../olympus/acceptance/history/v0.51.2.json)。2026-12-29 10:02:15 UTC，4 核限额、16 GiB 上限、交换 0，累计峰值 7.37 GiB，OOM 和强制终止 0，磁盘余 28G。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染，SwiftShader 与 Mesa llvmpipe。首轮查出快捷点范围、旧标题断言和 H 键冲突。修正后将十组浏览器工况在干净会话分组跑完，盖亚、医疗、全息专项独立复跑。 早期撤离基数按新增一个实走点修正，保持全体覆盖。页面按键与窄屏在最终构建复查。21 区 × 3 档 × 3 类事件为 189 组。真实测试航次检查外片失效、二次确认、装甲、检漏、双层贯穿、机库火警及主梯故障并存。120 W、4 W、失电 0 W 和恢复保持。实走 19.6 舰秒到圆台，关闭观察后位置不变。离线成品另验 K、E、X、H、R 和退出。自由走 146.97 m，61,513 个实体站位无缺底或穿身。410,400 次撤离路径、288 次就地避险，双列独立接应。33 处净空与 192 组配平试算。

整包 1,090 个文件，9 卷按序合并后核对 XZ 和 ZIP、提交注释、CRC 和独立清单。六个阶段分别核对 ZIP、注释和摘要。完整包和第六阶段分开还原，按锁离线安装重建，两份 HTML 与固定版本完全相同，遥测和控制复测通过。完整包复算的踏面、净空与配平输出逐字节相同。 原目录追加同版资源与独立校验报告，验收记录在运行标签之后增补。V0.51.1 通行和本版的署名复验留给舰长。

## 2026-12-29 · 二级评审 2.14 · D++ 中央全息态势台

[评审稿及复算](../olympus/holo-214/README.md)沿用 490656d 舰桥和整舰 GLB。正常、HL2 故障和结构透视可切换。原舰长席对照发现 0.30 m 受控制台遮挡，增加 0.60 m 与横向展示。保留运行标签和个人档。仅评审分支留档，未批准正式施工。

## 2026-12-29 · V0.51.1 修复发布复验

[V0.51.1](https://github.com/askio78/digital-universe/tree/v0.51.1) · [ccac30e](https://github.com/askio78/digital-universe/commit/ccac30ea778f897bcbfa71c71d4c1c044c1b5945)　[验收证据](../olympus/acceptance/history/v0.51.1.json) · [工程边界](../olympus/flagship-511.md)

共享通行逻辑触发全检。129 个源码测试文件、13 个验收工具测试、10 组运行场景、4 项几何命令、P-01 与分流、矿料、首件、盖亚、医疗、宙斯、主轴、收尾和舰首实页。检查 21 区、137 目的地、48 组配置的 6,576 组双向可达、192 组配平、33 处净空。另在 1350 和 402 像素页面从总装实走登舰、入座离席。正式页渲染阶梯和全闭装甲，导出两份 GLB 并检查实装与嵌装后的 PM-E 坐标。

原版梯脚受阻且踏步旁透空。2 cm 取样 547,200 点，246,333 个可站点属于同一连通区，486,180 对邻接最大相差 17 cm。4 cm 取样 61,513 处站位，未检出脚底缺失或静态躯干碰撞。132,848 处内底取样无缺口，6,929 个起点可重接线路。浏览器在关闭快捷传送时经左右梯、中央梯和两侧坡道按键实走 146.97 m，1,067 帧，随后返梯再沿线走至舰首。保持 L01 预约与同舱门槛、双列出入互锁、X100 隔离时 X154／158 独立交接，B1 运行复验通过。 另测未编入探针的正式页面。从阶梯视角使用实走按钮，沿同一角色到达舰首观察窗，点击“步行至梯口”返回 L01 上层，两个终点均显示已到达。快捷传送始终关闭。第一次全帧软件渲染在剩 6 m 时超过 410 秒的测试上限，状态仍在行走。复测将途中 WebGL 绘制降至每 24 帧绘制 1 帧，保留控制器、门禁、仿真时钟和碰撞，两个终点均恢复完整绘制并留图。该测法只确认可通行，不能代表用户设备帧率。

六个阶段 ZIP 按提交校验，末阶段从空目录重建网页与固定页相同。完整 ZIP 注释匹配 v0.51.1，XZ 无损回解，空目录重建后网页、三维表面和配平复算逐字节一致。工程包不包含个人浏览器存档。 GitHub 运行标签 v0.51.1 与五文件验收增量分开。按原 00、03、08 私有目录追加，保留所有历史文件。分卷顺序、哈希、云端回读及恢复结果见同版独享校验报告。

## V0.51.1 · 2026-12-29 · 舰桥梯口与自由通行

保留 D++ 旗舰布局和全部岗位。原有引导线路能通，但靠梯座椅与护栏使手动通道被截断，台阶旁还可透见星空。改为以同一组尺寸生成走道、护栏、台阶高度及碰撞，补齐梯下封板、坡侧和内底。出入口保留压力与升降门联锁。新增离线实走、网格连通、设备净空和回程检查。

[修复报告](../olympus/flagship-511.md) · [固定视角](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.1/#flagship/stairs) · [两版对照](https://github.com/askio78/digital-universe/compare/v0.51.0...v0.51.1)。历史标签、评审和开工前档案 f9cab9b 保留。

## 2026-12-29 · V0.51.0 发布复验

[V0.51.0](https://github.com/askio78/digital-universe/tree/v0.51.0) · [05463f2](https://github.com/askio78/digital-universe/commit/05463f22aef26f1befb01499cc7b4f3eaa869eba)　[验收证据](../olympus/acceptance/history/v0.51.0.json) · [工程边界](../olympus/flagship.md)

按共享系统、重大结构触发全检。128 个源码测试文件、13 个验收工具测试、10 个操作场景、4 项几何命令，专项覆盖试验管、洁污、矿料、制造、舰员、医疗、指挥、前轴及 D++。135 个常设点和两个选装点关闭传送实走。48 种配置共 6576 组往返图搜索。检查 21 区、128 个巡视落点、407376 组撤离组合和 288 组 G01 避难。192 组试配平、整舰及母港 GLB。延伸检查实页、桌面和手机、三窗装甲全闭、四叶闸位、33 处几何净空、检修和故障拒绝。

L01 与 L01-B 三种步频下实员往返，过门必须平层全开。三窗逐片全压、故障失信、断电保位、装甲避让和 BR 贯穿隔离。双室各一人离网 1800 秒，右接收失信不阻碍左侧。两列真实到达后分别清点并空返，失电 4800 秒耗尽。原定 X170／174 穿入前环，改为 X154／158，核对舱底与地面净空和正负舷对应。关闭传送从主轴上舰桥，隔断 X100，经双侧分别转运，每 0.1 秒位移至多 0.18 m。未更改个人存档、舰长权限或 B1 回运。

六阶段 ZIP 依提交逐一校验，末阶段从空目录离线重建一致。正式 ZIP 注释与 v0.51.0 一致，XZ 无损还原并校验 ZIP。空目录核 568 份对应文件，离线重建网页及整舰扫描、配平 JSON 均逐字节一致。全库标签核 575 份。保留旧页及 2.11 评审。 GitHub 运行标签 v0.51.0 与后续验收记录分开。按原 00、03、08 私有目录追加，完整工程 8 卷、六段源码、五文件增量及恢复说明。最终上传、回读和发布结果以同版私有校验报告为准。

## 2026-12-29 · V0.51.0 · 档案 2.12

**现役 V0.51.0　·　档案 2.12　·　D++ 全景式旗舰指挥中心**　已按 B 方案接入母舰，待舰长验收。三段双层承压窗、双列短闸、双侧待援室与 L01 实位门禁共用同一艘船的运行状态。X100 隔断时分别接往 X154 和 X158。

[全景](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.0/#flagship/hall) · [舰长席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.0/#flagship/capt) · [短闸](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.0/#flagship/gate) · [待援室](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.0/#flagship/hold) · [验收手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0510-Guide.pdf) · [工程计划表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0510-Plan.xlsx) · [工程记录](../olympus/flagship.md)

|阶段|交付|变更|提交|
|---|---|---|---|
| 1 | 结构让位与取数 | 切除旧壳冲突面，外绕深箱梁上下分担，八处向原肋框回接。六片窗体、梁、短闸与轨道加入配平预算。 | [f493c79](https://github.com/askio78/digital-universe/commit/f493c79fd5ca4bfeef72e720edc65cdc0527cc3b) |
| 2 | L01 门禁与随动 | 升降机由舰长、舰员共用。先到层开门，再跨门槛。预约、占位、防夹和备用井随动按实体位置判断。 | [43250b8](https://github.com/askio78/digital-universe/commit/43250b8c4095af07e3b7e1d9c482ff99b0c5371b) |
| 3 | 三窗与失压隔离 | 每段配两片独立承压窗、夹层测压、分区装甲。贯穿触发 BR 隔离，封堵检漏后才可进入损管修复。 | [0bc1bff](https://github.com/askio78/digital-universe/commit/0bc1bff8c8fd561fca961db2605ac0bdabe5a74b) |
| 4 | 双闸与双侧待援 | 每侧独立跟压、补气、储电与热容量。接应和清点分开。此阶段 X170／174 为候选位，已在第六段撤销。 | [676134e](https://github.com/askio78/digital-universe/commit/676134ed91aebb249749c195fabdbd2e416d9328) |
| 5 | 同舰接入 | 保留十六岗、三级甲板、舷壁屏和舰长席。连通双井、步道、PM-E、指挥直报和现场安全台。 | [f34a1a2](https://github.com/askio78/digital-universe/commit/f34a1a22595de42d9a276e2ef3067a247036e8d2) |
| 6 | 避让与全舰复验 | 接应端前移至 X154／158，避开前环。核对整舰模型、事故通行、实页、配平预算、六次提交与恢复。 | [d747f78](https://github.com/askio78/digital-universe/commit/d747f785d21e4ba048e9259b5b86da1f0beb526a) |

只确认软件模型。材料、气密、热容量和载荷均为仿真假定，未取得实物认证。逐人接应不代表担架、满编疏散或 320 人长期入住获准。

## 2026-12-29 · 档案 2.11 · D++ 舰首安全专项

**档案 2.11 · D++ 布局确定，舰首安全专项待审**　舰长正式确定 2.10 全景式布局。仅评审结构承力、双层气密和失电救援。现役 V0.50.2 未改，未获施工授权。

[承力框](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#frame/deep) · [原壳叠合](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#skin/deep) · [双层气密](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#seal/outer/1) · [失电手动](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#lane/manual) · [X100 隔离](https://askio78.github.io/digital-universe/docs/olympus/safety-211/#plan/hold) · [九页图册](https://askio78.github.io/digital-universe/docs/olympus/safety-211/review.pdf) · [工作表](https://askio78.github.io/digital-universe/docs/olympus/safety-211/Olympus-Review-2.11.xlsx)

固定 D++ 三段窗 2.4 / 9 / 2.4 米、两道 0.30 米分隔框、舷壁双屏、16 岗和 1.50 米三级高差。舰长眼高 1.18 米，距前壁 13.62 米。 建议 B 外绕深箱梁、三段独立双层承压与原 BR 位双列短闸。X100 失压时只进侧室待援。装甲不止漏，到达前室或暂避均不计救援签收。 新增 A / B 载荷比选、原壳叠合、三段五工况气密及九种通行与救援情景。下部接头改为先下折后回接。新增九页图册、复算和三张工作表。下梁、回接与原壳仍有交叠。34 毫米仅占位。须核强度、漏率、独立供气与续航、临时隔离、异地接应、伤员转运和无传送实走。 第二级独立评审，旧版、现役与存档均保留。

## 2026-12-29 · 档案 2.10 · D++ 全景式旗舰指挥中心

**档案 2.10 · D++ 全景式旗舰指挥中心评审**　现役 V0.50.2 未改。保留 D+ 布局与双舷壁屏，只评审三段宽景窗、外装甲和失压隔离。待舰长确认，未施工。

[舰长开闭演示](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/capt/demo) · [同镜头](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#wipe/capt) · [大厅纵深](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/hall) · [双闸回放](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/#D++/lock/breach) · [九页图册](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/review.pdf) · [工作表](https://askio78.github.io/digital-universe/docs/olympus/panorama-210/Olympus-Review-2.10.xlsx)

中央 9 米、翼窗各 2.4 米，分隔框各 0.30 米。D+ 舰长原位水平开口角约 22.3°，D++ 三窗合计约 53.3°。双层独立承压为设计目标，三组装甲仅作遮护。 新增三段独立开合、分解、外部影像模拟、故障与双闸回放，附总图、九页图册、复算及三张新表。按 101 kPa 估算总推力 3.955 MN。装甲盒与原舰首表面交叠，承力、气密未放行。BR 失电可封闸但样例未脱险。须补独立救援、占闸与多区故障、L01 闭门、X100 共因、PM-E 操作及宽件无传送实走。 按第二级增量归档，保留全部历史。

## 2026-12-29 · 档案 2.09 · D+ 舷壁式旗舰指挥中心

**档案 2.09 · D+ 舷壁式旗舰指挥中心评审**　现役 V0.50.2 未动。舰长认可 D 的整体布局，D+ 改为左右舷壁嵌屏。待确认，未施工。

[舰长同镜头](https://askio78.github.io/digital-universe/docs/olympus/bulkhead-209/#wipe/capt) · [大厅对照](https://askio78.github.io/digital-universe/docs/olympus/bulkhead-209/#all/hall) · [D+ 全景](https://askio78.github.io/digital-universe/docs/olympus/bulkhead-209/#D+/hall) · [九页图册](https://askio78.github.io/digital-universe/docs/olympus/bulkhead-209/review.pdf) · [工作表 70–72](https://askio78.github.io/digital-universe/docs/olympus/bulkhead-209/Olympus-Review-2.09.xlsx)

沿用 2.08 的 D 方案、16 岗、三级甲板及中央前窗。两侧显示面各 4.72 × 2.25 米，沿舰体纵向平装。前窗两翼封闭收边，保留顶部状态条。 新增共用相机的滑动和双画面对照、两侧坐姿观察、两舷近景及检修范围。以短行程 0.24 米比较整屏前抽 0.42 米，静态余宽从 0.8125 米改善至 0.9925 米。舷壁屏框初筛未触及原舰壳。前窗内衬、下沉区与拱顶仍命中原舰首表面。L01、X100、PM-E 与宽件转运未解决，严禁据此放行。 复用 2.08，按[追加归档规则](RECOVERY.md)保留原案与历次备份。

## 2026-12-29 · 档案 2.08 · 旗舰指挥中心

**档案 2.08 · 旗舰指挥中心三案评审**　现役 V0.50.2 未动。对照 B、B+ 与 D，D 为重点候选。待舰长确认，未施工。

[三案同屏](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#all/hall) · [D 全景](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/hall) · [侧廊](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/#D/side) · [十四页图册](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/review.pdf) · [工作表 66–69](https://askio78.github.io/digital-universe/docs/olympus/flagship-208/Olympus-Review-2.08.xlsx)

原 B 高差 0.40 m，B+ 高台 0.60 m，D 从井前平层进入指挥台，综合与两翼下沉 0.85 m、航行下沉 1.50 m。保留独立任务层和原有 16 岗设定。D 的下沉区与拱顶仍命中原舰首表面，须先核承压结构。 补入原位封堵后，B 旧绕行线冲突，B+ 单人最窄余量 20 mm。D 下层转运仍受限。L01 闭门穿越、X100 共因与 PM-E 高度、救援尚未放行。 复用原 B、岗位模型与盖亚人模。增加九视角同步对照、隔离演练显示、结构占位及前区接驳样线。按[恢复流程](RECOVERY.md)追加，私有校验结果另存。

勘误　从云端回读本次增量并在空目录恢复 955 个文件后，修正了源码重建说明漏写 2.07 的问题。评审包 07a9be7 和旧版均保留。勘误仅涉及说明、日志、恢复指引与校验表，不改模型、图册、网页或现役工程。

## 2026-12-29 · 档案 2.07 · 舰首指挥中心

**档案 2.07 · 舰首指挥中心专项三维评审**　现役 V0.50.2 未动。推荐 B 环抱浅阶，待舰长确认。保留 2.06 总体规划及八阶段顺序，尚未授权施工。

[四案同屏](https://askio78.github.io/digital-universe/docs/olympus/command-207/#all/top) · [B 案](https://askio78.github.io/digital-universe/docs/olympus/command-207/#B/iso) · [舰长落座](https://askio78.github.io/digital-universe/docs/olympus/command-207/#B/capt) · [十二页图册](https://askio78.github.io/digital-universe/docs/olympus/command-207/review.pdf) · [工作表 62–65](https://askio78.github.io/digital-universe/docs/olympus/command-207/Olympus-Review-2.07.xlsx)

本轮 A 直列、B 环抱、C 挑空均按 16 席对比。B 采用 4 前排、6 中排、4 侧翼、2 指挥，升高 0 / 0.20 / 0.40 m。优先收起中央投影，保留独立任务层 8 席的候选空间。16 席是未来容量，现役 12 名国际舰员加舰长。2.06 的 C 是任务层选址，与本轮 C 布局分开。 先修 L01 闭门穿越，再核双井共用 X100、PM-E 操作和宽件转运。全舰一体化与无缝通行优先。保留 B1、母港 C、上置双舷机库、改装边界和现役权限。 复用原舰桥、盖亚人模、2.06 空间取数及 2.02 运行基线。修订评审稿中的投影座、屏幕角度、平台避让和井前通路。按[恢复流程](RECOVERY.md)追加增量，云端校验结果另记私有报告。

## 2026-12-28 · 档案 2.06 · 全舰空间与多层舰首

**档案 2.06 · 全舰空间与多层舰首**　八阶段升级计划已定。第一阶段方案待舰长确认，未施工。现役 V0.50.2。320 人含舰长为设计目标，现役试住上限 13 人。

[三维评审](https://askio78.github.io/digital-universe/docs/olympus/space-206/) · [舰首选址](https://askio78.github.io/digital-universe/docs/olympus/space-206/#fit) · [八页图册](https://askio78.github.io/digital-universe/docs/olympus/space-206/review.pdf) · [工作表 57–61](https://askio78.github.io/digital-universe/docs/olympus/space-206/Olympus-Review-2.06.xlsx)

基线 ff240c4。登记八阶段与统一通行、交互、灯具标准，新增 8 章 24 视图、8 页图册和 57–61 页签。优先在原壳内布置。保留 A02 三间预留，拟用一段机动位增设八间，常住 320、周转 5。舰桥下移任务层 C 仅为 208 m² 候选。先修 L01 穿门，核双井 X100 共同失效。现役、试算和已验收能力分记。

10:44–10:55 UTC 体检，4 核上限、16 GiB，内存约 0.60 → 0.83 GiB，累计峰值 7.89 GiB，磁盘约 5.49 → 5.47 GiB 空闲，无交换，OOM 与强制终止 0。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 SwiftShader。8 项关联测试、133 个目的地图往返、静态几何及 24 视图专项通过，具备独立评审发布条件。无运行版修改。按原 00、03、08 增量留档，最终状态以独享报告为准。

## 2026-12-28 · 档案 2.05　阿波罗舰尾与外部获取比选

**档案 2.05 · 阿波罗第二轮比选**　建议舰尾上层内置双舱，舰背展开分瓣式光电帆。外形与能力均待评审。保留 2.04 外挂稿，现役 V0.50.2 未施工改装。

[新版三维](https://askio78.github.io/digital-universe/docs/olympus/apollo-205/) · [图册](https://askio78.github.io/digital-universe/docs/olympus/apollo-205/review.pdf) · [工作表 54–56](https://askio78.github.io/digital-universe/docs/olympus/apollo-205/Olympus-Review-2.05.xlsx)

复用 2.04 原稿和现役几何。比较原壳内置、半埋、扩壳，复核双舱余量、登降与失压、组件抽换、分瓣收展、同效率受光和散热上限。新增支座间距假设并重查 24 个辐射板外框。原供电和试住限制不变。二级评审不计入施工版本。

## 2026-12-28 · 档案 2.04　阿波罗能源系统总体三维评审

**档案 2.04 · 阿波罗 APOLLO**　舰长已确定内部自产与外部获取统一管理。双核聚变能源舱归内部，恒星采集翼归外部。普罗米修斯负责受电、配电、储能、整舰热控与保安，保留现役 G1、G2。布局待确认，未施工。

[三维评审](https://askio78.github.io/digital-universe/docs/olympus/apollo-204/) · [图册](https://askio78.github.io/digital-universe/docs/olympus/apollo-204/review.pdf) · [计划表 51–53](https://askio78.github.io/digital-universe/docs/olympus/apollo-204/Olympus-Review-2.04.xlsx)

更新工程档案、规范、命名、接口、建造表、决定、交接和恢复说明。复用现役机电层、舰体、通路图及 2.03 负荷。定位四个穿壳点，比较五组电量情景。复核 26 个视图，12 个关联测试通过。按二级方案记录并追加备份。未更新运行版。

## 2026-12-28 · 档案 2.03　母舰收尾第三阶段三维评审

[第三阶段三维评审](https://askio78.github.io/digital-universe/docs/olympus/life-203/) · [图册](https://askio78.github.io/digital-universe/docs/olympus/life-203/review.pdf) · [计划表 48–50](https://askio78.github.io/digital-universe/docs/olympus/life-203/Olympus-Review-2.03.xlsx) · [评审依据](../olympus/life-203/README.md)。沿用 V0.50.2，施工和签收待确认。先按原包字节核对，清除 14 处临时恢复目录中 7,674 份解压副本，约 2.91 GiB。可用盘 2.68 → 5.60 GiB。原工程包、历史标签、用户存档和云盘备份不变。

#09 双环双舱主供约 137.61 h。计作业及辅泵后 134.45 h。#14 密封交接、待验与封存各自守恒，原水务和生活账独立。八章 27 状态、24 组九日工况、14 个关联测试文件。保留 47 个既有页签和 160 个公式缓存。共享系统正式改动仍须全检，周期不变。备份增量和回读结果以同版本独享报告为准。

## 2026-12-28 · V0.50.2 · 档案 2.02　母舰收尾第二阶段

发布 [81d5f57](https://github.com/askio78/digital-universe/commit/81d5f57a1ae939caf70c599d642331d1cbf9bcf7) · [验收输入](../olympus/acceptance/history/v0.50.2.json)。公共结构全检，369 项输入、34 项交付指纹。最末修正短闸地板编号、静态剖面重绘，复核门序、界面和模型。独立重建 863 个文件与正式版相同，重跑 35 个关键测试文件及医疗交班。旧版本保留。云盘回读取同版本私有报告。

云端体检（UTC）　施工基线 b0de6a4，05:18 开始，06:05 复查，06:13 终检。4 核、16 GiB，终检使用 2.27 GiB，峰值 7.89 GiB。未出现内存耗尽，交换 0，可用盘从 4.75 到 3.52 GiB。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。固定管窄屏首轮超时，分组独立复跑桌面、窄屏和两个步行入口均通过。允许发布。

舰长确认[双侧独立短闸](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/)。从 [2.01 / b0de6a4](https://github.com/askio78/digital-universe/commit/b0de6a4ffb0311c62d5d59146e7f10d9b7d0bc66) 分六次施工。双侧独立短闸已接通，等待舰长体验与签收。#08 只复验前轴两舱，#10 采用可替换的质量预算。桥端共因、实测质量和机动许可仍待核定。

[Z3 前接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus/rescue) · [A3 后接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#athena/rescue) · [电热与防火](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#athena/power) · [全舰配平](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.2/#zeus/trim) · [四页手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0502-Guide.pdf) · [47 页签计划表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0502-Plan.xlsx)

1. [3863d39](https://github.com/askio78/digital-universe/commit/3863d392763bc8bd3913b874a90897eb2c8a67c3)　独立门框与支座校核、线束称量预算和 K1 锁座取数
2. [795dac2](https://github.com/askio78/digital-universe/commit/795dac29611d1d6b2e6c88bdd8433a6665022263)　前轴双区失压与排烟、实际储气扣减及复通双确认
3. [cbd1781](https://github.com/askio78/digital-universe/commit/cbd1781cf04d58a27cb099fe7e6d352db53ed796)　接通 Z3 和 A3、独立补氧与接收复核，舰员排队和双护送联动
4. [a40b25a](https://github.com/askio78/digital-universe/commit/a40b25a20547c2c53f2afc9799a037394600ea90)　雅典娜隔离保安岛、双闸蓄电与热控、分舷防火光路和就地硬停
5. [8df04a0](https://github.com/askio78/digital-universe/commit/8df04a026e9371ea1bf0a4d3c9fd8a48587ca305)　全舰质量与惯量台账、192 种装卸工况、三机推力线分配模拟
6. [96b8206](https://github.com/askio78/digital-universe/commit/96b8206baca91728326f2b0a7cee9d0edcc87433)　并发接收与火区降级、门槛边界、跨系统联锁和全舰复验入口

[施工记录、全检与限制](../olympus/closeout-2.md)。保留第一阶段四项 P0、B1 原线、P-01、母港 C 和上置机库。复测时收紧端墙外步行边界，切除面板不再写零缩放矩阵，损管泵计入共享用电。12 人受困不能重复分配一位接收员。初次试验管窄屏点击超时，按独立成品重测。原归档不变。

## 2026-12-28 · 档案 2.01 · 收尾第二阶段三维评审

[第二阶段三维评审](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/) · [八页图册](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/review.pdf) · [方案与限制](../olympus/rescue-201/README.md) · [计划表第 41–43 页](https://askio78.github.io/digital-universe/docs/olympus/rescue-201/Olympus-Review-2.01.xlsx)

从 2.00 的 53c6830 复用现役舱、路网和验收记录。新建独立视图、说明、图册、工作表副本与复算脚本。保留 X110.5 / X153.5 双侧接应候选，排除撞壳的 X157。校核 15 组拒绝条件、两条分向路线、电热上限、两侧火区穿舱点和 192 组单位质量工况。清单 #05–08、#10 保持未施工，未形成实装验收。

13 项相关现役测试通过。独立网页在 1440、820 和 390 宽度检查，遍历八页 25 状态，未读取个人存档。云端 4 核、16 GiB，无 OOM。二级评审按[恢复说明](RECOVERY.md)保存 00、03、08 增量与回读记录。现役标签、验收周期、最高指挥权和历史文件保持。

## 2026-12-28 · 档案 2.00 · V0.50.1 母舰收尾第一阶段

[四项修复与复验](../olympus/closeout-1.md) · [排查原案](https://askio78.github.io/digital-universe/docs/olympus/audit-199/) · [操作手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0501-Guide.pdf) · [工作表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0501-Plan.xlsx) · [体验版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/#zeus/plants)

云端体检（UTC）　从 dc81459 开始，03:42 启动，04:05 复查，04:18 完成发布前终检。4 核配额、16 GiB，终检时用量 3.03 GiB，累计峰值 7.89 GiB，交换为零，无内存耗尽。可用磁盘 7.36 → 5.64 GiB。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件绘制。补记计划表发布页后重新打包并从空目录复核，允许发布。

正式发布 [4f5c4d7](https://github.com/askio78/digital-universe/commit/4f5c4d77947d9aa059ca36869ff07e60b435fee6)，已登记[验收快照](../olympus/acceptance/history/v0.50.1.json)。357 项输入、17 项交付物，10 项浏览器场景及专项通过。32 组隔离组合、12 组保安临界值和 8,910 个混合供给时点复核相符。完整工程在空目录核对 828 个文件，离线重建与固定网页相同，重跑 30 个关联测试文件和医疗交班通过。

舰长批准先修 #01–04。从 [dc81459](https://github.com/askio78/digital-universe/commit/dc81459677a22dbfa51005927b98225e638d91c4) 分为六个施工提交，末段 [aeda8ac](https://github.com/askio78/digital-universe/commit/aeda8ac9db5a967b855ab33ff72451282318d0f6)。双门断路按人计氧，撤出清点后核账确认交回。生活水务停供拒绝扩编，复电作废旧结果。短缺按实际舰时分别计量并保留合格旧档。回退 v0.50.0，保留旧页、模型版本和 1.99 取证原稿。未推进其余 16 项。

## 2026-12-28 · 档案 1.99 · 母舰全舰排查

[十组报告](https://askio78.github.io/digital-universe/docs/olympus/audit-199/) · [11 页审阅版](../olympus/audit-199/Olympus-Audit-1.99.pdf) · [排查表](../olympus/audit-199/Olympus-Audit-1.99.xlsx) · [问题与证据](../olympus/audit-199/) · [恢复](RECOVERY.md)

现役 [8fce506](https://github.com/askio78/digital-universe/commit/8fce506df1999efcf5341179007f98cc15c6ac9d)，起始档案 [58d816a](https://github.com/askio78/digital-universe/commit/58d816aee27004c41a9f3288fbbebfe52acba0f8)。对照原案七项技术目标、13 条通行验收、32 组输入和 ZEUS 自身依赖。复用同版全检，增补正常双向路网、双舱隔离与交权、供电热控、断水扩编与七日储备。第 26 页签更新十组，新增 11 页证据，保留旧表。

四项复现故障为双门断路漏报、未脱险交回、断水扩编、短缺停账。另列十项安全和能力问题、六项完善和复验。建议先修四项，共用主轴接应、全舰配平及供电冷却线束另审。保留 B1、母港 C、上置双舷机库及预留空间。仅更新档案，修复待确认，未签收。运行、存档、正式标签及全检周期不变。

## 2026-12-28 · 档案 1.98 · V0.50.0 宙斯与雅典娜

[进入指挥台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#zeus) · [独立直报](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#athena) · [权责与实装](../olympus/zeus.md) · [计划表](../olympus/Olympus-V050-Plan.xlsx) · [恢复](RECOVERY.md#档案-198)

舰长批准 B 双舱。六段提交止于 [7cdb4fc](https://github.com/askio78/digital-universe/commit/7cdb4fc9cf3207a7a218717e45f798970bf98296)。新增三处工作点，四座前室，供电支路共 16 条。保留 B1、P-01、双机库、医疗、工蚁、母港 C 与历次版本。两套系统由舰时驱动，撤权不重发。实走双停接管与主轴共因待援，记录舱口与救援限制。119 份 Node 测试，13 项选测规则，395,280 次路由和 288 次避难分列。公共系统按全检处理。六个源码包验 CRC 后在空目录重建，成品一致。

正式发布 [8fce506](https://github.com/askio78/digital-universe/commit/8fce506df1999efcf5341179007f98cc15c6ac9d) 已登记[验收快照](../olympus/acceptance/history/v0.50.0.json)。357 项输入、12 项交付物。10 项浏览器全检及专项通过。完整工程在空目录离线重建后与固定网页一致。客户机上的重型三维加载需留足时间，验收脚本的导航等待上限调至 150 秒。

按舰长指示，下一阶段为[全舰排查与母舰收尾](../olympus/mother-audit.md)，十组逐项登记。版本全检不等同母舰收尾验收。

## 2026-12-28 · V0.50.0 · 6/6 指挥台、人工交回、版本接入与联验

Shift+Z 打开双舱、舰桥和直报，保留三维取景、F2、步行与独立记录。测试覆盖自动排程、回执、拒绝代签、单停双停、就地接管和对账。登记 33 个验收组与评审模型依赖。版本联验、离线恢复、校验摘要及母舰排查顺序见发行档案。

## 2026-12-28 · V0.50.0 · 5/6 雅典娜独立取证、争议拦截与双停保护

雅典娜通过专业系统直读证据。预留 G04 救援时暂停 L04，支持人工驳回或消除冲突后复核。双停实测步行到 X118 就地接管，经 Z2 绕行及主轴全封待援后复核交回。任一历史证据文件损坏不屏蔽另一份。

## 2026-12-28 · V0.50.0 · 4/6 限额派工与原设备唯一回执

核验监护人、岗位、补休、路线、负荷和现场许可。巡库使用原车回执，工蚁由盖亚实名调度。修复巡库报告完工时更换对象导致的误判。空库存隔离实测 02 号板取证止于人工验零，领料为零；储备冷却错单、重签及中央 01 出航均拒绝。

## 2026-12-28 · V0.50.0 · 3/6 32 组现场只读信号与资料时效

从现场原账和设备取标量，关联实采 B1、首件、医疗和供电，演练不混账。隔离浏览器读取 32 个现役状态，连续采样一致。缺失、逆时及满三秒的旧样本不可用于派工。

## 2026-12-28 · V0.50.0 · 2/6 主轴双舱、四座前室与舰桥双台

复用 B 方案机柜、门袋、抽轨，分段拆改 X114 / 122 / 142 / 150 壁板，增加支座、封边及右舷可卸配重。两条独立支路接入主电和舰时。两舱仅允许步行进出。隔离浏览器已步行穿过双舱、就地台和舰桥，395,280 次疏散路径核查通过。门框与配平为模拟局部载荷，整舰仍待收尾核算。

## 2026-12-28 · V0.50.0 · 1/6 舰长专属权与按单授权

舰长确认 B 方案，接续档案 1.97 的 32 组接口。策略按动作锁定等级，二级限对象、次数和舰时，三级绑定具体单号，失联不升级。中央 01 仍禁出航。已测失效、撤销、时限、伪造级别、代签及错单。

## 2026-12-27 · 档案 1.97 · V0.50.0 宙斯与雅典娜三维评审

[三维评审](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html) · [八页图册](../olympus/zeus-050.pdf) · [接口与方案](../olympus/zeus-050.md) · [复算](../../projects/astra/reviews/zeus-050/README.md) · [母舰收尾清单](../olympus/mother-audit.md) · [恢复](RECOVERY.md#档案-197)

- 舰长确认先推进宙斯与雅典娜，取代 [1.96 机务优先排期](https://github.com/askio78/digital-universe/commit/9398443a598e12f82a76d4e654e7cbb22c50afa4)。工程完成后，先全舰排查、修复、复验及舰长确认，再恢复 V0.51 双舷机务与地表往返、V0.52–54 子舰和后续计划。排查尚未启动。
- 第 1 段清点 32 组现役模块，独立核 20 个权限判例。第 2 段比较舰桥原区、主轴邻接和独立外挂。建议 B 双舱。四处入口均有壁板，共用主轴与 BR 仍需独立保护。无设备或运行接入。名册按现役源码修正含试载的 14 条供电支路及赫菲斯托斯首件已验状态。
- 调整评审模型抽盘灯面与伸缩轨，核 222 个抽换位置、4 座前室共 5,604 个门序采样和 20 种通路。保留 V0.49.0 的运行版、用户存档和第五版全检证据。15 份关联测试通过。浏览器检查 25 种状态、9 种尺寸及后备入口。独立评审不占五版周期，公共调度实装时全检。
- 09:29–09:47 UTC 体检，16 GiB / 4 核，磁盘可用约 9.85 GiB，累计峰值 6.76 GiB，无内存耗尽。Node 24、esbuild 0.25、Chromium 156、WebGL 2 软件渲染可用。允许发布评审资料。26 页签计划表新增接口清单和母舰收尾工作表，保留旧表。00 存档案，03 存评审页、总图及图册，08 存增量、摘要清单和私有核验报告。


## 2026-12-27 · 档案 1.96 · 宙斯与雅典娜职责定案

[设计决定](../../DECISIONS.md#指挥与授权) · [专项档案](../olympus/zeus.md) · [规范](../olympus/design-standard.md#全舰指挥与独立监督) · [计划表](../olympus/Olympus-Plan-1.96.xlsx) · [恢复](RECOVERY.md#档案-196)

- 舰长确认最高指挥权、宙斯统一管理与有限自主、雅典娜独立诊断与监督。命名册将 ZEUS 从候选改为正式系统，标明未施工。补记四级授权、离舰与失联、现场独立保护、分歧直报、故障接管和恢复对账。
- 计划在 V0.50 之后完成宙斯六阶段基础建设，再全面接通 01、02、03。保留现有运行编号和布局，三维评审与施工均须另行推进。未改运行代码、存档、模型、版本标签或验收周期。
- 1.96 计划表副本按原口径重算首页“已验证”汇总，缓存由 5 更正为 8。各项验收状态未改动，原表保留。
- 对照 [1.95](https://github.com/askio78/digital-universe/commit/3dbfdfd74d75719ca982c2b8a3a1c1ee9f0b611b) 核对命名检索、排期、24 页签计划、交接入口、链接、资产摘要和增量恢复。沿用 [V0.49.0 周期全检](../olympus/acceptance/history/v0.49.0.json)。08 另存增量与私有校验报告，00 同步档案，03 存两页摘要。

## 2026-12-27 · V0.49.0 · 档案 1.95 · 阿斯克勒庇俄斯医疗与轮值

[固定体验](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.49.0/#medical) · [实装范围](../olympus/medical.md) · [全检](https://github.com/askio78/digital-universe/blob/main/docs/olympus/acceptance/history/v0.49.0.json) · [施工提交](https://github.com/askio78/digital-universe/commit/00ba9c9ff23e4490f993795e08559f2bfe43db2a) · [恢复](RECOVERY.md)

1. 前环 B 方案 40–60 m 落位，增四站、双梁及配平、人员旁路和备用出口。
2. 两舷双梯换位，M02 与 O2 短井按前护送员、车和后护送员分次点名。
3. AS 隔离双闸、压差与专排接入，保安支路和独立 400 Wh 可用电量。
4. AS–01 腕带双签、洁净补给与封存分账。保留 B1、P-01 与 V6 原批。
5. G11 跟岗授权，G04 保护睡眠、G08 延值、实际补休、换班和监护。
6. 合并周期全检。修正隔离床禁传送、模式按钮稳定性、剖视登记和快速推演闭门等待。默认 128 + 2 站，保留旧版、两套 GLB、六阶段源码、手册、23 页签和恢复包。后续 V0.50.0 先评审。

云端体检　2026-12-27 07:28 UTC 启动，基线 496b1fa，08:20 UTC 复查。4 核配额、16 GiB，起始占用 0.51 GiB，复查占用 4.61 GiB，环境累计峰值 6.06 GiB，交换占用为零，磁盘剩余 11.98 GiB。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。无内存耗尽或强制终止，分组完成浏览器全检。

验收补记　矿料、首件的隔离测试改为等待实际库存写入，不把待写期间的模拟步数当作加工时间。新增[医疗交班联测](../../projects/astra/olympus/acceptance/medicalHandover.mjs)，检查带教、补休、生活恢复及新旧档兼容。

发布留档　[运行提交 3378ccf](https://github.com/askio78/digital-universe/commit/3378ccf7bef03cda201ec38a22cb3a4294cbd885) 已用空目录恢复，源文件与分卷前工程包逐一相符。离线重建后复核医疗交班和关联专项，Pages 回读 11 项一致。[完整验收快照](../olympus/acceptance/history/v0.49.0.json)单列档案增量，恢复时覆盖在运行包副本上。云盘回读状态见同版私有校验报告。

## 2026-12-27 · 档案 1.94 · V0.49.0 医疗与轮值评审

[三维视图](https://askio78.github.io/digital-universe/docs/olympus/med-049.html) · [方案](../olympus/med-049.md) · [复核](../../projects/astra/reviews/med-049/README.md) · [计划](../olympus/Olympus-Plan-1.94.xlsx)

- 以 V0.48.0 为基线，比较原区、邻接与独立模块。提议 R01 负弧接收和隔离，保留 B1、原旋转接口及三间备用舱。
- 复核双舷转运、两人换位、窄闸、医疗双签、缺包与补休。现役、存档、版本标签不变。等待舰长确认。

## 2026-12-26　V0.48.0 · 盖亚与人机协作　/　档案 1.93

[体验](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.48.0/#gaia) · [六阶段与限制](../olympus/gaia.md) · [验收](../olympus/acceptance/history/v0.48.0.json)。保留 1.91、1.92 评审、v0.47.0 和旧存档。住舱 16 间，5 → 8 → 13 人，五种底盘。M02 与 O2 分闸，共段失效待援。七日满编 35 次在岗协作。普通补能失电切除，生活收支独立。医疗与轮值进入下一轮设计。

- [8e45695](https://github.com/askio78/digital-universe/commit/8e456957149b8204de6196c6ff7cd71849cf857e)　V0.48.0 1/6 · M02 与 O2 独立双闸、跨廊短井、手摇回收和断桥待援
- [f03ae47](https://github.com/askio78/digital-universe/commit/f03ae470552d207b8ac7dc216e2ab2709ca92e5c)　V0.48.0 2/6 · 国际名册、四类服装、交接班与实体路网通勤
- [9dcfc51](https://github.com/askio78/digital-universe/commit/9dcfc5175606914cba17d167c3f47aa9e9bbe73c)　V0.48.0 3/6 · MYR 本体台账、五类任务、核签与检疫交接
- [32e4d85](https://github.com/askio78/digital-universe/commit/32e4d85221417525e5f79b3db699129754d37a28)　V0.48.0 4/6 · 人行优先、双条件放行、补能排队与电热消防联锁
- [ed21ff1](https://github.com/askio78/digital-universe/commit/ed21ff1bc6e514c01a58ccdc9655e212ad8c8e6e)　V0.48.0 5/6 · A01 试住、A02 八舱、餐厨卫浴与独立生活保障
- [2c8af07](https://github.com/askio78/digital-universe/commit/2c8af0793912e5d23b6e072fc2fbc7e036e19956)　V0.48.0 6/6 · 盖亚值班台、七日人机联验、独立交班与分批准入

## 2026-12-26 · 档案 1.92 · 盖亚与舰员生活及人机协作

- [第二轮三维评审](../olympus/crew-048.md)采用国际舰员中文姓名，保留原席位。复用五种工蚁底盘、交接与换装机构。新增前环日常、泊位、应急让行和故障扣留演示。
- 计划表第 20 页签为现行名册。更新[增量验收记录](../olympus/acceptance/history.md)。原 B1、母港、现役代码与标签不变。待舰长确认，未施工。

## 2026-12-26 · 档案 1.91 · 盖亚与舰员日常三维评审

- [方案](../olympus/gaia-048.md)比较原门、后门和分闸越廊。记录六工位距离、共享段故障待援和主轴受限喉口。保留 B1 与改装面。
- 三班 12 人另计舰长，四套服装、前环扩舱与七日保障。记录回水延迟和应急缺口。计划表第 19 页签列每人岗位、班次、体貌与住舱。
- 按舰长要求将[常规云盘归档](RECOVERY.md#云盘归档)纳入交接。原独享目录按版本追加，回读校验并保留旧档，无需逐次确认上传。方案确认与施工分开。
- 现役 V0.47.0 不动，未生成新版存档或运行标签。[增量记录](../olympus/acceptance/history.md)与 1.90 完整副本配套，等待舰长确认。

## 2026-12-26 · 档案 1.90 · V0.47.0 赫菲斯托斯与雅典娜

[首件实装](../olympus/forge.md) · [演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.47.0/#forgeDrill) · [计划](../olympus/Olympus-V047-Plan.xlsx) · [验收快照](../olympus/acceptance/history/v0.47.0.json)

- 舰长批准后，基于 6815d9a 分六段提交，a78cb07 → 9fa22ee → 4230c46 → 83dd3c4 → 3300656 → 147cf23。M02 移开工具板，双闸穿壁、支座加强，保留 B1 与后部实墙。单门堵塞救援另议。
- 02 号板同载最低 21.5 → 23.8 V，翘起 1.80 → 0.16 mm。原批余 10.60 kg，旧件隔离。V6 独立存储。保留人员和改装空间。下一步 V0.48.0 先评审。
- 104 个 Node 测试文件、12 项选测规则、5 组几何与撤离、2 次评审复算、10 个全舰浏览器场景和 pilot、flow、ore、forge 四个专项。产品 1350 与 390 两种宽度，计划和命名 1440、390、320 三种宽度。关闭传送，出舱换舷回舰、三岗签认和离岗制件。原批 V5 保留，V6 签收重读。21 区、340848 条撤离组合。P-01 4 kg 与 B1 2 kg 并行。
- 2026-12-26 04:53 至 05:20 UTC，4 核配额，16 GiB，当前 0.86 GiB，峰值 6.16 GiB，余盘 16.80 GiB，交换 0.00 GiB，未发生 OOM。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。六阶段源码解包及七项摘要通过，末段离线重建逐字节比对通过。完整工程恢复见 08 同版报告。

[全舰建造计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html) · [资产目录](README.md) · [恢复与版本规则](RECOVERY.md)

## 2026-12-26 · V0.47.0 赫菲斯托斯与雅典娜 · 施工记录

1. **工具迁移、补强框与撤离带**　后端工具移上侧壁。按 101 kPa、1.5 倍压差及 2 g 假设核一维梁、双支承和销组。新增三岗，核原门、三档高度、四梯故障及担架净空。原门物理堵死仍不能独立逃生。
2. **诊断、同批领料与 V6 分代**　按三板取样分辨上游掉压和缺测。D–01 复秤后原批分账，1.6 kg 经制坯和加工出 1.2 kg 新盖、0.1 kg 留样与 0.3 kg 屑。旧件独称。保留 V5，核错批、假回执与重复操作。
3. **双闸传件、工蚁托架与横桥**　沿用评审坐标。两格错位退让，闸门按压差互锁。16,301 个时刻检查跨板、留距、门位与连续性，327 组装配采样，夹具距工蚁最近约 99 mm。
4. **舰时联动、机务供能与故障保位**　接入机务负载和原巡检臂。隔离、失电与读档停机，复验 8 舰秒后到岗人工复通。实采携匣禁传送，演练独立。两类告警反例、持件失压、原批续办、旧件签收和 B1 供电复测。
5. **现场控制台、七视图与持匣步行**　现场 Shift + G。实采逐项复核，演练独立，七视图跟随同一台机具。保留旧换装台及其他工序入口，窄屏和桌面实机取景。
6. **首件实测、复验入口与承力撤离边界**　三岗关闭传送往返。隔离实采验证原批 V5、独立 V6、离岗制件、旧件签收和重读。1350 与 390 两宽度实页验证。登记 FORGE 及共用出区门限制。

## 2026-12-26 · 档案 1.89 · V0.47.0 首件评审

[三维图](https://askio78.github.io/digital-universe/docs/olympus/forge-047.html#overview) · [方案与限制](../olympus/forge-047.md) · [复算](../../projects/astra/reviews/forge-047/survey.json) · [计划](../olympus/Olympus-Plan-1.89.xlsx)

- 雅典娜跟踪 02 板压降，赫菲斯托斯只制一块压线护盖。保留原批、B1、P-01、W06、母港 C、双机库和船员空间。原工具背板与筒体冲突，后端实墙不算退路。等舰长确认。
- 复用 beedb71 的完整记录。15 组关联测试、现役 20 站及离岗扫描通过。独立模型检查 16,301 个时刻、三档高度、三种电力工况、21 视图、9 种窗口和离线回退。4 核、16 GiB，余盘 17.57 GiB，零 OOM。保留 V0.46.0 和所有旧档。
- 备份按 1.88 全量叠加 1.89 增量，00 存档，03 图件，08 增量及独立校验报告。远端核验结果以报告为准。

## 2026-12-26 · 档案 1.88 · V0.46.0 得墨忒耳

[实装边界](../olympus/demeter.md) · [单批演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.46.0/#oreDrill) · [计划](../olympus/Olympus-V046-Plan.xlsx) · [验收快照](../olympus/acceptance/history/v0.46.0.json)

- 舰长批准 1.87 下接双腔。基于 b4aea87 分六段提交，6c76c7f → 993d164 → 8675f5b → 553b14a → 2e87547 → da5c20b。从 EX-01 实采到 S04 两趟出库，净载 16.0 kg。E02 样件独立封存，B1 原路。左舷独立舱仅规划。
- 共享库存、电热、入口和舰时触发全检。100 个 Node 文件、12 项选测规则、10 个浏览器场景、5 组几何与撤离验算。修正物流相机图层和水务验收脚本读取旧代的问题。复跑十岗、两次实采航次、B1 与 P-01 并行和读档。
- 2026-12-26 03:02 至 03:31 UTC，4 核配额，16 GiB，当前 0.42 GiB，峰值 4.72 GiB，余盘 18.24 GiB，交换 0.00 GiB，未发生 OOM。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。六段源码归档解压、七项校验和空目录末段重建通过。旧版保留，完整包与私有端结果见 08 同版报告。下一步 M02 首件评审。

## 2026-12-25 · 档案 1.87 · 全舰扩建与接口规划

[全舰三维图](https://askio78.github.io/digital-universe/docs/olympus/expansion-046.html#atlas) · [规划与决策](../olympus/expansion-046.md) · [四视图](../olympus/expansion-046.jpg) · [九页图册](../olympus/expansion-046.pdf) · [台账](../olympus/Olympus-Plan-1.87.xlsx) · [复算](../../projects/astra/reviews/expansion-046/README.md)

- 舰长确认大型功能区先评估独立模块，按同一条件比较原区和邻接。补交接、设计规范、计划、分区图与第 15 页签 16 项登记，保留既有 160 个公式和缓存。V0.46.0 单批、V0.47.0 工坊首件、V0.48.0 船员计划不提前合并。
- 原拟议左舷双腔与 W05 两趟回程相交，撤销该位置，改为回送座下接候选。现役 B1、短颈、上置双舷机库、母港 C 和水冰账均不动。左舷连续工业舱仅预留，人员与货运接口均未贯通。待舰长确认修订方案再施工。
- 三档弧框、三条冷移、八个 K1 选装、机库直线与转弯中心、六处导航往返和六组电热复算。满推叠加两试载，第 48 秒触发热保护。七个关联测试文件和 12 项验收规则通过。关传送走 16 站，实测途经备用梯出口。三维页 23 个视角、九种尺寸和无 WebGL 降级。修正本稿窄屏旧版号后另核六种宽度。
- 09:22 至 09:44 UTC，4 核、16 GiB、余盘 19.00 GiB，未发生 OOM，WebGL 2 可用。现役 V0.45.0 及正式版本标签不变。按[累计增量恢复](RECOVERY.md)留档。远端回读证据归 08 私有报告。

## 2026-12-25 · 档案 1.86 · V0.46.0 得墨忒耳矿石与残料独立三维评审

[三维页](https://askio78.github.io/digital-universe/docs/olympus/demeter-046.html#mill) · [设计与边界](../olympus/demeter-046.md) · [总图](../olympus/demeter-046.jpg) · [图册](../olympus/demeter-046.pdf) · [计划](../olympus/Olympus-Plan-1.86.xlsx)

复用 3dc6753 的机械演练和通道。S04 提议后抽，LC-01 回送座向左舷转接复秤与拆解双腔，直列位因侵入后承力架排除。保留 B1、P-01、母港 C、生活区和扩建位。现役仍为 V0.45.0，未变更库存、主入口或运行标签。待舰长确认。

08:23 与 08:37 UTC 体检，4 核、16 GiB、余盘约 19.6 GiB，无内存耗尽，WebGL 2 可用。按增量规则核对 240 个静态包围盒、12 个关联测试文件、无传送往返及 26 个状态、9 种视口。未模拟新设备实际载荷。旧备份保留，按 1.85 完整包加本次评审增量恢复，校验见 08 同版报告。

## 2026-12-25 · 档案 1.85 · V0.45.0 洁污分流与旋转接口

按舰长确认的 1.84 方案施工。[六岗实装](../olympus/flow.md) · [运行版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.45.0/#flowDrill) · [第 13 页签](../olympus/Olympus-V045-Plan.xlsx) · [验收](../olympus/acceptance/history.md)。六阶段提交 fb20535 → 0d93776 → 3eb467c → 7ce4ca4 → 0cd5e5e → 963f9e0（保留第六阶段初检 f1d5c2b）。

M01 领用及分管、E02 转送与 V4、统一舰时及失电保位、双环及回程顶口、现场操作与全舰图、六岗与成品核验。保留 B1、双机库、母港、生活与改装净空。转送不重复入账，残料仅待验。发现旧规划把已批准的三通当成碰撞，测试只接受第 4 段 X 326.60 指定接面，其余继续检查。

启动与发布前体检为 07:33 / 07:52 UTC。4 核、16 GiB，已用 1.10 → 4.13，峰值 4.60 GiB，余盘 20.28 GiB，无 OOM。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染。并行绘制时加载超时，拆分剩余用例并放宽浏览器等待时间。96 个 Node 文件、12 项选测规则、固定管和实装包络复算、六岗无传送往返、V3 原字节及 V4 断点、双盘和离岗完成。六阶段第六份源码离线复建网页一致。共享库存、电热和主入口触发完整范围。GitHub 标签与私人 00 / 03 / 08 备份、恢复及摘要以同版校验报告为准。下一步先评审 V0.46.0。


复核时把非 S04 货位的提升点统一至指定顶口，八区各 12 个地址完成穿口检查，K01 沿原制动曲线反向运行。补测 15 个关联文件、六岗和成品。十组浏览器场景已按完整范围分批通过。复验后同步 275 项运行输入，正式发布版本以标签定位。

## 2026-12-25 · 档案 1.84 · V0.45.0 洁污分流与旋转接口三维评审

**等级 2 · 待舰长确认**　[可旋转模型](https://askio78.github.io/digital-universe/docs/olympus/flow-045.html#joint) · [总图](../olympus/flow-045.jpg) · [九页图册](../olympus/flow-045.pdf) · [边界与数据](../olympus/flow-045.md) · [计划表](../olympus/Olympus-Plan-1.84.xlsx)。上次档案 `b191e35`。现役和完整基线均为 V0.44.0（`72ca795`）。只交方案，不动运行输入、库存、版本目录和标签。未新增 0.45 运行版。
- **评审内容**　M01 新三通拟移至 X 326.60，绕开 X02 盲板。距 B1 静件 0.66 m。R02 拟将原示意半径 5.80 m 移到轴壳外，净水与 E02 废水分环。W05 拟设两处独立提升口、分时专盘和独立残料待验位。保留上置双舷 B、母港 C、双侧短颈、四座 B1、船员工作与生活预留。
- **专项修正**　初稿两根动管在 45° 与中央桁架相交。先轴向绕过 X 442，再沿 X 443.90 与 445.00 向外引，复验整圈相对现役固定网格的保守净距为 0.79 / 0.65 m。顶管按总仓局部高度重定位。早期空罐横移与清洗座相交，改为先下放再移出。残料匣先抬 45 mm 后抽。两路单件离座后最小静态余量 78 / 32.5 mm。夹具、舱口和动件另验。
- **增量复核**　`acceptance/plan.py --json` 对运行输入返回 `no-runtime-change`。沿用[完整记录](../olympus/acceptance/history.md)，没有重跑整套 92 组脚本与 10 项场景。对照评审引用主动复跑 analysisRoom、crossLine、poseidon、pilotRig、pilotLedger、water、waterStation、recovery、receiving、returnRoutes、ringFreight、rotation、loop、stockWalk、recycling、warehouse 共 16 组现役测试，通过。
- **几何与通行**　[专项脚本](../../projects/astra/reviews/flow-045/README.md)复核接头半径和长度各 720 相位、整圈扫掠、9 对路线、人员预留、货架、16 kg 原批与重复签收。隔离会话关闭传送，从 A01 经 P01 出舱、S01 回舰，依次到 M01、M02、LC-01、E02、总仓、S04 并返舱。后环持续转动，离开后巡检完成。只验证现役单人。穿板、轮毂和顶板接触单列，未验新管液压、反向货运与多人。
- **页面与表格**　修复手机横屏高度分配并补齐桁架对照。独立网页 7 章 26 视图、9 种窗口、拖放、缩放、相位、键盘、无 WebGL 2 或禁用脚本时的图册入口均复查。核对 142 个相关链接和 206 条资产摘要。隔离加载无外部请求或存储写入。计划表增加 20 项，保留原 160 条公式与缓存值。三维渲染仅用项目模型和本次提案图元，沿用既有许可。
- **云端体检**　06:31 至 07:19 UTC，4 核配额，内存上限 16 GiB，使用量含缓存 1.08 → 0.62 GiB，环境累计峰值 3.97 GiB。余盘 20.88 → 20.73 GiB，无交换占用、内存耗尽或强制终止。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 软件渲染可用。
- **备份与下一步**　按[同提交恢复规则](RECOVERY.md)追加 00、03 和 08。增量自 `72ca795` 累计，已包含 1.83。上传、回读、线上字节与空目录复建查 08 同提交校验报告。待确认后才从 M01 干态复核开始，按实改重算依赖和全检触发项。

## 2026-12-25 · 档案 1.83 · 增量验收

[规则与工具](../olympus/acceptance/README.md) · [模块依赖表](../olympus/acceptance/modules.md) · [历史验收记录](../olympus/acceptance/history.md) · [恢复说明](RECOVERY.md#档案-183--增量验收与恢复)

- **适用范围**　按已确认的规则更新档案和验收工具。以 [V0.44.0 / 72ca795](https://github.com/askio78/digital-universe/tree/v0.44.0) 为完整基线。V0.45.0 起阶段按改动与关联验收，正式版合并各段、核核心安全和恢复。每五个正式运行版全检，首次计划 V0.49.0。公共系统、重大结构、里程碑或风险不明时立即全检。保留三级执行、重要发布体检、无传送往返、离岗和双端备份要求。
- **交接**　同步设计规范、工程档案、维护入口与恢复步骤。修订维护者清单中旧的 88 项计数、计划表链接和存档读取顺序，按现役 V3、V2、V1 记录。历史发布说明保留原时点结论。
- **工具**　[只读选测](../../projects/astra/olympus/acceptance/plan.py)直接读取 27 组依赖，覆盖 162 个源码文件和 92 个测试文件。核对基线 263 项输入和 6 项原验收脚本指纹。直接引用必测，间接引用单列待核。正式记录需补实测、复用、限制与恢复依据。浏览器选项可合并、去重，保留原场景和完整入口。
- **本次实测**　[12 组离线测试](../../projects/astra/olympus/acceptance/test_plan.py)通过。隔离副本验证跨阶段汇总、未知文件、缺件、公共系统和第五版升级。隔离浏览器合跑 `--pilot --pilot --intake`，P-01 无传送双岗、干式抽换、HAD-01 与 B1 联动通过，重复项只运行一次。核对链接、归属和历史指纹。未重复运行整舰或重建网页。
- **版本与留档**　现役入口及固定页不变。没有改动设备、存档、历史运行标签或推进 V0.45.0。GitHub 以本次档案提交定位。00 追加修订文档和快照，03 沿用原资源，08 保存档案增量包和私有校验报告。空目录恢复、远端状态及上传校验按 08 同提交报告核对。

## 2026-12-25 · 档案 1.82 与 V0.44.0 正式发布

**波塞冬 P-01 固定试验管**　[在舰上定位](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.44.0/#poseidonFit) · [隔离演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.44.0/#poseidonDrill) · [双端实操](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.44.0/#poseidonRun) · [步行去水站](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.44.0/#walk/shopWater) · [实装和限制](../olympus/poseidon.md) · [图解](../../assets/olympus/Olympus-V044-Guide.pdf) · [验收表](../olympus/Olympus-V044-Plan.xlsx)

- **范围**　从 23c1b35 和 v0.43.0（7e73cd8）恢复，按已批准的 1.81 原案建成 M02 → LC-01 的 67.19 m 固定试验管。B1 原轨和四座照常工作。X02 支根锁盲，21.80 m 预留未通液。保留上置双舷 B、母港 C、船员工作生活和检修扩建位置。当前仍为单人。下一步按计划先评审 V0.45.0 洁污分流与旋转接口。
- **执行等级**　[交接](../../HANDOFF.md#三个执行等级)、[工程档案](../olympus/README.md#三个执行等级)、[恢复规则](RECOVERY.md#三个执行等级)均登记日常讨论、三维评审、正式版本施工。此次按第三级。只重建本期受影响资产。六次源码提交依次为 892e5a6、75384b1、a8f37c5、19a7a4c、5ed12bf、663bac2。六包均经提交号、CRC 和 SHA-256 核对，终阶段从独立目录离线重建与正式网页逐字节相同。
- **验收**　92 个 Node 测试文件、331,776 组撤离路由、两套评审与实装净距、三档母港、9 条冷移、16 条直出及 K1 通过。隔离浏览器完成 110 个默认点、2 个选装点、换舷、双舷跨库转场、01、供能、损管、暂存、联运与离岗操作。P-01 测试从住舱出发，在 M02 和密封窗往返，全程停用传送。实采 4 kg 管送和 2 kg 另发 B1，重载后复验与人工复通，旧代保留。21,110 个状态重放无质量差。演练不写个人库存。
- **处理记录**　修正 W06 柜与箱轨货物显示、面板取景与复验中止提示，补核第 41 项剖视。第二次实采候验按工单完成信号检查。仪表导出长度统一到 0.01 m。正式页与下载、320 至 1360 像素控件、两处步行入口、计划和命名册搜索复测通过。GLB 回读 112 个导航点、14 支路、P-01 与盲板，排除产品与库存。保留原 160 个公式及其缓存。
- **边界**　额定 50 g/s，8 kg 接收盒，32 kg 独立冲洗剂最多 16 批，未开实采补给。两端工具行程仅供设备。静态设计余量最小 16 mm，封闭柜内设备运动间隙 1.722 m。未来改装须核查热变形和制造公差。V3 首次实采操作时独立写入，旧键留档。切换前单独导出个人库存、K1 和弧高。
- **发布体检**　04:39 至 05:25 UTC。4 核配额，16 GiB 上限，使用量含缓存约 1.05 GiB，累计峰值 3.67 GiB，交换占用 0，磁盘余量 21.75 GiB，内存耗尽与强杀事件均为 0。Node 24.22.3、esbuild 0.25.11、Chromium 156、WebGL 2 采用 SwiftShader。体检通过，可发布。新模型和图册来自本工程程序及隔离演练，无新增第三方素材或依赖。
- **留档**　当前主入口和固定版 HTML 的 SHA-256 为 `3a055ca965d801abfcef4e5f675c6a104d62b8bc254cc52cd5133101868cf8f9`。V0.36.0 至 V0.43.0 原网页与原标签保留。使用 [v0.44.0](https://github.com/askio78/digital-universe/tree/v0.44.0) 正式提交导出工程包。00 存文档，03 存运行资源，08 存完整包、六阶段包、发布资产校验表与私有报告。远端状态、完整工程包恢复及上传校验以 08 同提交报告为准。[恢复步骤](RECOVERY.md#波塞冬固定试验管与库存恢复)

## 2026-12-25 · V0.44.0 波塞冬固定试验管　06 / 06

新增 144 组按序领用与重放，21,110 个快照核验中 2,214 个涉及三机构同时作业。92 个测试文件和 331,776 个路由组合通过。剖视增至 41 项，补核 P-01 位置与尺寸。抽查独立构建的故障隔离、导出、窄屏及双岗引路，修正导出长度的小数尾差。原评审与实装几何分别复算。固定管操作、箱管互斥、有限冲洗剂、试压、检修、封帽与后续接口见[实装说明](../olympus/poseidon.md)。正式包与全舰验收在发布条目登记。

## 2026-12-25 · V0.44.0 波塞冬固定试验管　05 / 06

工具水站与密封接收窗共用同一套仪表和工单。支持 V 键就地操作、6 个观察角度、双确认实采、16 kg 隔离演练、工单导出、故障与复通。实走 A01 至 P01 舱外，经 S01 回舱，M02 与 LC-01 双向通行。复测第二次采冰、R02 转送、三轮用水、W06 入柜、管送 4 kg 与 B1 另送 2 kg、重载保位和唯一签收。修正旧柜体显示，演练不写实采。补测复验按停、停机保位和 320 至 1360 像素界面。

## 2026-12-25 · V0.44.0 波塞冬固定试验管　04 / 06

按 1.81 复用原九段、泵组及偏置接收盒。五处预开孔、补强套管、下抽夹具与指示器进同一母舰。全舰规划、管网、剖视和 GLB 增补。几何复验通过。B1 固定部分到设计包络 2.016 m，吊座 2.1936 m，夹具至运动包络 2.2033 m。M02 封闭柜内解锁运动间隙 1.722 m，穿舱管至原柜件最窄 10.5 mm，只供设备。保留 X02 断口、K1、三档弧底、双舷直出和船员空间。实物公差不在仿真结论内。

## 2026-12-25 · V0.44.0 波塞冬固定试验管　03 / 06

由 shipWatch 驱动，普罗米修斯二级支路泵组峰值 60 kW，88% 入热。堵塞、满罐、泄漏、阀位、供电、热控和舱区故障均双端保位。检漏试压、断电及黑启动、G01/M02/LC、检修中断、读档保位和复验复通通过。修正 HAD-01 计量使独立管输计入全数。90 个节点测试文件通过。数值为仿真设置，未交付运行页。

## 2026-12-25 · V0.44.0 波塞冬固定试验管　02 / 06

共用 M02 已入柜清单。用整千克起号隔开 B1 与固定管，箱运原座、途中、侧取与暂存均计入占用。验证 1 至 4 kg 各两种取样方式的每 0.125 舰秒断点，按克核对在管、待收、样品、收残与已签收。另计闭式冲洗剂。拒绝重复、超容及错误批次。V3 首次写入时保留 V1 和 V2，并发写入检查、旧档、B1、HAD-01 通过。此阶段尚未接通设备。

## 2026-12-25 · V0.44.0 波塞冬固定试验管　01 / 06

确认日常讨论、三维方案评审、正式版本施工三个等级，写入交接、工程档案、工作指引和恢复规则。批准按 1.81 方案施工，预留船员两岗、居住扩容及封帽支段。核对 23c1b35、v0.43.0 及其工程包、评审增量包和全库校验表。基线体检 4 核配额、16 GiB、剩余磁盘 21.92 GiB，WebGL 2 以 SwiftShader 可用。本阶段不改运行版。

## 2026-12-25 · 档案 1.81 波塞冬固定试验管三维评审

02 · 评审内容 b3e475d。更新当前状态、索引、建造计划、命名册与恢复方法。运行标签保持 v0.43.0。8 个三维视图、桌面操作、320 至 1440 像素宽度、禁用 WebGL 回退和浏览器存储隔离通过。88 个现役测试文件、撤离矩阵、3 档母港、9 条冷移、16 条机库直出、K1、双端抽换和 7 组往返路网复核。计划表保留 160 个原公式与缓存结果，新增 18 个评审项。此前实走沿用 V0.43.0 验收，未实施管输功能测试。

03:14 至 03:35 UTC 云端体检。内存限额 16 GiB，复查时约 0.56 GiB，环境累计峰值约 1.87 GiB，无内存耗尽记录。CPU 配额相当于 4 核，余盘 22.38 GiB。Node 24.22.3、esbuild 0.25.11、Chromium 156 和软件 WebGL 2 可用。普通受限进程未能启动浏览器，改用获准的隔离无头浏览器加载同一份本地 HTML。按 1.81 评审规则归档。

01 · 以档案 1.80（9d0d1e0）和现役 V0.43.0（7e73cd8）为基线。提交[独立三维稿](https://askio78.github.io/digital-universe/docs/olympus/poseidon-044.html#branch)、[八页评审图册](../olympus/poseidon-044.pdf)、[方案说明](../olympus/poseidon-044.md)、[计划表第 10 页签](../olympus/Olympus-Plan-1.81.xlsx)和[复算源稿](../../projects/astra/reviews/poseidon-044/README.md)。待舰长确认。没有施工、通液或运行版本变更。

先看 21.8 米封帽预留，再核 M02 → LC-01 的 67.19 米固定段。保留 B1 轨迹与原座签收，建议支根断开、双端下抽和收端向舰尾偏置。单批互斥与失电保位只做记账推演。整套外包至 B1 最小 2.016 米。短颈窄段、M02 穿舱与其他介质接口需另核，详见专项记录。前环居住、交班、双井、母港 C、双库与扩容位置保留。

## 2026-12-25 · 档案 1.80 快速交接

02 · 接续 65aba2c。首页、资产目录和工程档案统一指向最新交接，保留历版入口和原始设定。原稿 23,956 字节，新会话先读的两份文档共 2,356 字节，减少约 90%。该数字只比较首次读取的 UTF-8 文本量，不等同于对话成本或耗时。

按 11 个设计主题检查关键决定、源码与复测入口。原交接 84 个链接保留，归档相对路径还原后正文与 7e73cd8 一致。运行代码、构建产物、历史版本和发布校验清单未变。88 个源码测试文件和 191 项发布文件校验通过。沿用 V0.43.0 已复验的三维与通行结果。档案按 00 分件、08 增量包与校验记录归档，离线恢复从 V0.43.0 原工程包开始。

01 · 基线 [V0.43.0](https://github.com/askio78/digital-universe/tree/v0.43.0)（7e73cd8）。08 已补齐原完整工程包、六阶段源码包及发布报告。各文件 SHA-256 与发布原件一致，原有 95 项未变。保留当时报告，不再把其中的待授权状态当成现状。

[交接入口](../../HANDOFF.md)负责导航，[当前状态](../../CURRENT.md)记录进度，[设计决定](../../DECISIONS.md)按主题定位已建、待审和预留。仓库级 AGENTS.md 仅引导奥林匹斯号任务。[原交接长稿](../olympus/archive/HANDOFF-v0.43.0.md)归档，附原始标签链接。[恢复方法](RECOVERY.md#交接维护)补入交接维护和新根文件。保留运行标签、存档、界面与全部既有资产。V0.44.0 未启动。

## 2026-12-24 · V0.43.0 右舷哈迪斯施工记录

06 · [V0.43.0 固定版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.43.0/#hades)　[六页验收手册](../../assets/olympus/Olympus-V043-Guide.pdf) · [接口与边界](../olympus/hades.md) · [九页签计划表](../olympus/Olympus-V043-Plan.xlsx) · [恢复](RECOVERY.md)。同步实装图、模型、路线、剖视、命名、设计规则、分区和供电。回程 L01 保留实走，按唯一编号统计目的地。前五项提交依次为 872d01c、2d30b65、3e4331c、8d3f50a、a3be57a。原评审和 V0.42.0 固定版保留。

**发布前体检 · 2026-12-24 14:29 UTC**　基线 fe5ffb2。云端 cgroup 上限 16 GiB，构建、实景与导出后当前约 0.35 GiB，累计峰值 5.06 GiB，OOM 和强制终止 0，CPU 配额 4 核，无交换空间，工作区余量约 24 GiB。Node 24.22.3，npm 11.19.1，esbuild 0.25.11，Three.js r180，Chromium 156.0.8078.79，WebGL 2 由 ANGLE / SwiftShader 软件渲染，最大贴图边长 8192。首次总装导出遇软件绘制等待，编码时暂停外景重绘后两份下载均通过，舰时继续。内存与磁盘满足本次发布。工程包恢复、GitHub、Pages 与云盘文件逐项复核结果登记在 08 私有报告。

下一步先评审 V0.44.0 波塞冬固定试验段。HAD-02 至 05、船员入驻、多人救援与完整生活设施仍按阶段计划推进。

05 · 全舰浏览器 15 组通过。保留 104 处旧站，新增 8 处，110 处默认通行，另验 2 处换装。21 区单故障结合四主梯停用，三档 × 16 艇位以路网计算复核 331,776 条退路和 288 条就地待援。导出处理贴图时停绘同一外景，舰上时钟继续。整舰和母港 GLB 已在隔离浏览器下载、对比原始字节并读取元数据。

04 · 现场检修岗退出抽换面，密封件改为向上抽出 0.84 米，至 B1 原轨 2.0343 米。空轨自检全程双端封堵，原吊具可继续签收。复通 G01 时保留自动互锁。88 项 Node 测试通过。浏览器演练核实 20 kg 守恒、跨区补发、断电、舱压制动与离岗。独立实采试验核实 V1 留档、V2 在轨恢复及 2 kg 唯一锁位。

03 · 接入同场右舷实装、观察岗、检修与待援空间、跟箱镜头及手动联锁。按实装重算三档母港、各三条冷移路径及 16 条出航线。补齐原座底托下方净空和 3 毫米密封垫，复核箱体、转运笼与收回夹爪，88 项测试通过。

02 · 872d01c 后接通 G01 两处井口与 HAD-01 六处工作点，登记到路网、剖面、小地图和全舰图。HAD 与 G01 纳入损管，独立个人氧、备用梯与下层四人待援分开验算。三档 225 次双闸试验和无传送浏览器往返通过，已从 R01 返回查箱岗、经避难位等待 G01 修复后返回 L01。

01 · 以档案 1.78 的 fe5ffb2 为回退点。舰长批准右舷 B 改首期。B1 第 40 秒唯一签收，第 64 秒归位，HAD-01 在其后侧取。实采首次转交另存第二代库存，保留旧数据。四座、双闸、两类各六个位、补发、读档保护、失电与密封等制动通过测试。新增二级支路。现有 86 组测试通过，施工中尚未发布。

## 交接摘要

奥林匹斯号是面向跨星系自足探索的深空潜航母舰。星渊号保留为技术原型。当前优先实现结构、交互和工程逻辑，后续再统一电影级材质。桌面体验优先，移动端用于看进度。预留 4 GB 显存级设备的性能余量。

| 阶段 | Git 基线 | 结果 |
|---|---|---|
| 原型与工坊 | a5ea77a、96272ef | 星渊号拆解、赫菲斯托斯工坊、680 米龙骨与 K1 |
| V0.6 | f3836f1 | 轴向通道、舰桥、双舷气闸与舱外巡检 |
| V0.7.6 | 8daca5b | 双环连续转动、居住样舱与同步接驳 |
| V0.8.1 | 87db6b1 | K1 检修、三联主机、热控与点火联锁 |
| V0.9.0 | a39a40b | D01 泊位与信使号离舰回收 |
| V0.10.1 | dc4d5c1 | 冰体采集、水循环、非增压机库及双闸 |
| V0.11.3 | 7584eb8 | 地表试降、采冰臂、背腹姿控与脉冲微调 |
| V0.12.0 | c6ea46c | 六座、三机协作、独立水冰货道和低温仓 |
| V0.12.1 | bfb8a3b | 六套折叠舱外装备和联动托盘 |

## 2026-12-18 工程维护

游戏基线仍为 bfb8a3b。发布文件与 Git 历史完整性检查通过。核对云盘 94 份文件的目录位置和 SHA-256。当前奥林匹斯工程包中 129 个文件逐份比对通过。移除工作区中 20 份已另存且校验通过的旧工程 ZIP 副本，以及游鳞 563 张可重绘的中间帧。保留 13 张代表帧、源工程、成片、音轨和最近两版工程包。未修改游戏功能或重写历史。

## V0.13.0 工蚁 · D01 首次接货

MYR-01 已接入 D01 低温仓。增设磁轨、充电座、独立检视、动作时间条和单机静态 GLB 导出。18 个测试文件通过，浏览器完整采冰、回坞、卸货测试确认 20 kg 入仓。飞船更新和工蚁模型采用 Git 与云盘版本归档。模拟载荷用于动画校验，未验证实际负载能力。

## V0.13.1 工蚁 · 2026-12-18

基于 6c8a451 拆分 CORE-01 与 W01，增加 B01 滚珠底盘、支脚、眨眼、转头、腰部拆解与独立导出。19 个测试文件通过，浏览器验证切换、演练、导出及 D01 水冰入库。B01 仅作预设动作演示，暂不载货。发布备份按提交号在 GitHub 和 Drive 对照。

## V0.13.2 工蚁 · 2026-12-18

基于 7d7624f 移除 B01 三点支脚，加入陀螺仪驱动座和轻推自稳演示。19 个测试文件通过，浏览器验证轻推、拆解、绕行和切换，核对导出模型节点。轻推采用简化倒立摆反馈，绕行仍按预设轨迹。GitHub 和 Drive 按提交号归档，W01 与母舰模型沿用上一版。

## V0.13.3 工蚁 · 2026-12-18

基于 0b203de 重做 B01 包覆式轮舱，增加防尘唇口、检修带与散热格栅。直立时球轮露出四分之一，轻推和绕行测试中轮舱最低离地约 44.7 毫米。19 个测试文件通过，浏览器核对侧视、轻推、拆解、切换和 GLB 导出。自稳仍为简化模拟。GitHub 和 Drive 按提交号归档，W01 与母舰模型不变。

## V0.13.4 工蚁 · 2026-12-18

基于 a744e1a 增加 T01 底盘、12 个喷口、检修试验架与 13 秒检修演练。20 个测试文件通过，浏览器核对切换、离座、双臂接触、回座和导出。当前仅提供检视台模拟，尚未接入舰外任务。GitHub 和 Drive 按提交号归档，母舰与既有底盘模型沿用上一版。

## V0.13.5 工蚁 · 2026-12-18

基于 7823a6d 加入 L04 四足底盘、阶梯试验台、单足迈步与机身重心转移演示。21 个测试文件通过，检查了支撑三角形、足垫边缘、连杆长度、时间回放及模型导出。仅在已知阶梯演示，未接入地表自主行走。GitHub 和 Drive 按提交号归档，其他独立模型保持不变。

## V0.13.6 工蚁 · 2026-12-18

基于 a9e5041 增加 L02 双足底盘和检修台复位演练，五款底盘按型号切换。22 个测试文件通过，验证了足底支撑、关节连杆、夹爪行程、时间轴回放和独立模型导出。当前采用预设动作，未接入舰内自主检修。GitHub 和 Drive 按提交号归档，其他独立模型沿用上一版。

## V0.13.7 工蚁 · 2026-12-18

基于 0662935 将凸出眼部替换为动态面屏，新增自动反应、五种手动表情与面屏特写。23 个测试文件通过，验证五款底盘切换，核对五个独立模型与母舰 GLB 内嵌的静态面屏纹理。GitHub 和 Drive 按提交号归档，换装工作台待建。

## V0.13.8 赫菲斯托斯 · 2026-12-18

基于 b7ee9b8 增加五位旋转换装台、夹持升降、快锁对接、暂停与取消、静态资产导出。24 个测试文件通过，覆盖 20 种有向换装组合。浏览器验证 W01 换 L04、确认后进入越障演练和取消回退。当前在工蚁检视场景运行，尚未接入舰内步行区域。GitHub 和 Drive 按提交号归档。

## V0.13.9 工蚁 · 2026-12-18

基于 85ce45a 完成机械臂、H01 及动作联动的首版。25 个测试文件通过，验证独立屈指、腕肘连杆、按键检测、重载交接和换装。浏览器核对挥手、握拳、球轮纠偏和五种底盘演练。五款独立 GLB 和换装台展示 H01，母舰静态模型保留物流夹爪。自由抓取、H02 专用工具升级及机械换手尚待开发。GitHub 和 Drive 按提交号归档。

## V0.13.10 工蚁 · 2026-12-18

基于 d8ba870 延长轻推反应，统一头部、面屏与手臂的动作时间，增加 H02 及提离、屈肘和放回流程。26 个测试文件通过。浏览器复查轻推、搬运和 20 千克水冰实际入库。母舰与 W01 重载 GLB 已更新，H01 系列静态模型沿用前版。GitHub 和 Drive 按提交号归档。

## V0.14.0 母舰物流 · 2026-12-18

基于 6b77d82 增加 D01 标准货箱试验单元、A01 固定臂与 W01 双阶段交接。27 个测试文件通过，检查七个关节限位、吊锁、承托与侧夹对位，浏览器复核人工确认、跟随、导出及原支线 20 千克水冰入库。导出 GLB 包含九个带物理参数的节点。工程和资产在 GitHub 与 Drive 按提交号归档。当前演练不记库存。

## V0.14.1 Q01 检疫分类 · 2026-12-18

基于 8e47f3a 将 C01 待检位接入封闭扫描舱，新增双门互锁、模拟读数、人工处置和分流。28 个测试文件通过。浏览器核对三种样本、放行、隔离、重置、交接衔接、模型导出和原支线 20 千克水冰入库。检疫演练不入账。GitHub 和 Drive 按提交号归档。

## V0.14.2 C 线隔离与处理 · 2026-12-18

基于 fd32a02 新增伸缩封套、侧闸、三位隔离轨道、分选与压封机。29 个测试文件通过。浏览器验证连续三箱、满位等候后再转入、两种处理的质量平衡、A/B 分流和 GLB 导出。原水冰支线仍可入库 20 kg。C 线只记演练累计，后续再接总仓与废料管理。

## V0.14.3 D01 融冰与选矿 · 2026-12-18

基于 9833fc2 新增 A、B 加工设备、托盘轨道、接料头、料匣与单箱质量核算。30 个测试文件通过。浏览器核对直达入口、两线加工、暂停回放、导出与 C 线演练。单箱演练不写库存。按提交号同步 GitHub 与 Drive。

## V0.14.4 D01 工蚁转运 · 2026-12-18

基于 5f7eccd 增加 W02、升降接料台、回收转台和三类接收座。31 个测试文件通过。逐帧校验夹持位置、签收和质量，浏览器核对双线交接、回放、重置和 GLB 导出。演练不写正式库存。按提交号同步 GitHub 和 Drive。

## V0.15.0 K01 龙骨物流干线 · 2026-12-18

基于 b5d1152 将成品和残料接收座装上双座磁轨车。D01 至 R02 固定接收台全程 115 m。32 个测试文件通过。浏览器检查双线发车、停车签收、进度回放和模型导出。库存保持不变。按提交号同步 GitHub 与 Drive。

## V0.15.1 R02 后环同步货运 · 2026-12-18

基于 031c513，接入固定台、同步轨、八根辐条和外环接收位。33 个测试文件通过。验证两条货线的货盘位置、选定辐条、暂停与恢复、签收等待、回看、俯瞰和 GLB 导出。本段演练只确认后环站收货，库存不变。按提交号同步 GitHub 和 Drive。

## V0.15.2 R02 后环总仓 · 2026-12-18

基于 97f0277，新增八区货位分配、双盘调平、分仓升降机和本机演练台账。34 个测试文件通过。核对净水与精矿入库、残料分架、接驳连续性、满区改道、回放去重、重新加载和模型导出。未改动正式库存。按提交号同步 GitHub 与 Drive。

## V0.15.3 R02 总仓巡检廊 · 2026-12-19

基于 61c148a，后环大厅接入总仓自动门。八区货架、工蚁巡检与小地图共用本机演练台账。35 个测试文件通过，覆盖进出、碰撞、分区边界、台账去重和巡检返回。浏览器检查空仓、测试库存、呼叫和返回大厅。截图使用测试数据。正式库存及出库流程未改动。按提交号同步 GitHub 与 Drive。

## V0.15.4 D01 至 R02 连续联运 · 2026-12-19

基于 2ce20f1，打通水冰和矿石演练，实采水冰可通过低温仓联运入库。自动定位最近货架并点亮两处货位。36 个测试文件通过。浏览器验证卸货后中断、重试、暂停、双线演练、切换仓区、刷新与再次发运。截图来自以旧版 20 kg 采样存档启动的实采路径测试。按提交号同步 GitHub 与 Drive。

## V0.16.0 水冰实采至总仓 · 2026-12-19

基于 7faf4b7，串联自动航次、回收、低温仓定量装料、标准箱转运和 R02 背面入库。38 个测试文件通过，覆盖空载召回、封装后回收、质量守恒、双线货盘轨迹及视角交接。浏览器实测从空存档到入库和工蚁巡检。物资按本机存档保存。按提交号同步 GitHub 与 Drive。

## V0.16.1 舰内自由活动与船坞观景廊 · 2026-12-19

基于 4e35fa3，自动驾驶与人员步行分开，航次期间可切换跟踪视角、步行或直达观察点。建成 D01 登艇廊侧面密封观景廊。39 个测试文件通过。浏览器连续实测两次实采，首趟在仓内查看，第二趟在船坞等待后台签收，仓内共两批，低温仓余 8 kg。页面隐藏时暂停，不支持离线推进。按提交号同步 GitHub 与 Drive。

## V0.17.0 D01 货运甲板与船坞扩建 · 2026-12-19

基于 63fd31c。新增密封货运观察廊、升降机、设备间、分层小地图与船坞外观镜头。40 个测试文件通过。浏览器实走上下层往返，观察实采卸货，确认首批签收入库后低温仓余 4 kg。H01 为静态设备，H02 为预留区。长期建造原则已纳入工程目录。

## V0.18.0 D01 资源处理翼与龙骨外廊规划 · 2026-12-19

基于 b7052ba。候船区连通处理翼楼梯和双面巡检窗，现场与跟踪使用同一组作业设备。K01 横向内移 3.35 米，调整 TK-01 输送管。增加龙骨外廊、工作间与两个平台的三维规划视图。41 个测试文件通过。浏览器检查上下层往返、实采水冰作业及签收、切换规划图层。规划体块尚未施工。

## V0.19.0 G01 中段与舱室剖视 · 2026-12-19

基于 c1fa1ed。建成 52 米外廊中段、313 米联络廊、双感应门和导航。新增 17 个实景剖视选区。42 个测试文件通过。浏览器验证主轴往返、剖切高度、俯视、规划图与剖视切换。工作间、观景平台和压力模拟待建。

## V0.19.1 全舰三维规划 · 2026-12-19

基于 3078ef7。新增全舰规划独立入口，将已建空间与计划中的外廊、工作间和观景平台叠加到全舰。七类功能图层支持高亮和状态筛选。保留龙骨局部规划和舱室剖视。43 个测试文件通过，浏览器验证整舰、隐藏舰壳、船坞聚焦及视图往返。

## V0.20.0 · 2026-12-19

基于 d804a3d。G01 接通 M02 与 O2，加入两道滑门与三块装甲的轨道巡检。同步全舰规划、龙骨规划、舱室剖视和小地图。44 个测试文件通过，浏览器验证往返步行和跨房间巡检进度。工具暂为静态，尚未接入损伤和维修耗材。工程与实测图随版本归档。

## V0.21.0 · 2026-12-19

基于 4ea0a04。总装和舰内菜单分组，接入实时舰况、站点和艇载控制。F2 或点击展开与收起。45 个测试文件通过。浏览器验证规划切换、导航、巡检计时、点火输出与离舰飞行。物资、工蚁和物流等专用界面保留各自操作布局。工程与实测图随版本归档。

## V0.22.0 · 2026-12-19

基于 eed8ad5。将 V0.21.0 设为全舰界面标准。统一工蚁、换装、装备、货箱、检疫、跟踪、试验场、规划和弹窗。46 个测试文件通过，浏览器验证工蚁调试、换装确认、物流暂停与恢复、检疫和舱室选择。专业操作仍按设备条件联锁。工程与实测图随版本归档。

## V0.23.0 · 2026-12-19

基于 54de52f。G01 三段及三处联络廊贯通，新增 M01 任务准备与样本分析室、实采派航和分仓数据屏。同步全舰与龙骨规划、剖视和小地图。47 个测试文件通过。浏览器走通前后联络廊、M01、M02、O2 和中段，验证离室后 S02 签收净水 15 kg、残料 1 kg，低温仓余冰 4 kg。O1 仍为预留。工程与截图随版本归档。

## V0.24.0 · 2026-12-21

基于 f0e8188。L02 升降舱、坞顶通道和 O1 贯通。D01 顶盖开窗，接入实时注视、防护窗和采集任务。同步规划与小地图。48 个测试文件通过。浏览器验证步行往返、升降、开闭防护窗、出坞与回泊，S02 签收净水 15 kg，余冰 4 kg，残料 1 kg。尚未模拟舱压。

## V0.24.1 · 2026-12-21

基于 2527d23。修复物资菜单卸货时强制接管行走输入、接收完成后再次弹窗和尾门提示被装备提示覆盖。登艇廊通行与驾驶动力分别联锁。49 个测试文件通过。浏览器验证 O1 后台卸货、跟踪返回、驾驶位离席经尾门步行回候船区、自动返航与 S02 签收。

## V0.24.2 · 2026-12-21

基于 fe693f0。校正 O1 前进与侧移方向，统一小地图位置和朝向的坐标换算，补充环廊横向位置。50 个测试文件通过，新增 23 处位置各 6 种朝向检查。在浏览器中验证 O1、D01 与 R02 直行、倒退、横移、转向与地图放大。

## V0.25.0 · 2026-12-21

基于 43174ac。新增双线共用回箱吊机和 K01 空车返程，同步全舰规划、处理翼剖视说明、小地图及跟踪镜头。51 个测试文件通过。两条线均验证原箱回位和空车制动。实采水冰 20 kg，最终净水 15 kg，残料 1 kg，余冰 4 kg。随版本归档源码、离线网页、截图和文档。

## V0.26.0 · 2026-12-21

基于 afa4375。R02 新增 W05 取罐工蚁、泵站、三处接收罐和按需净水配送。实采沿用 water.v1 存档，新增各批次签收量和待发订单。演练库存仅本页有效。同步全舰规划、剖视、小地图和实测图。52 个测试文件通过，浏览器分别验证三路签收、自由走动与刷新恢复。发布至 GitHub Pages，工程及网页等六项沿用 Google Drive 分区备份。

## V0.26.1 · 2026-12-21

基于 1bf0882。修复 W05 随高架托盘横移时磁吸轮空转的问题。新增两侧货架往返与地面轮组对照测试。53 个测试文件通过，浏览器演练完成 5 kg 配送和归位。

## V0.27.0 · 2026-12-21

基于 501385b。E02、M01、M02 增设独立用水与回收设备，支持每批 5 kg 并行处理、废水隔离和净水回注。接收罐按可用余量补给，出库签收保留原记录。水站位置同步至全舰规划、舱室剖视及小地图。54 个测试文件通过，浏览器核验演练、实采、刷新恢复和并行处理。GitHub 与 Google Drive 沿用版本归档规则。

## V0.28.0 · 2026-12-21

基于 7b8aa6a。E02、M01 和 M02 接入 W06 浓液、废滤芯回运。W05 接入空罐清洗与验收，保留原始水量、残料和历史货位，复用洁净罐。同步全舰规划、剖视、小地图及实测图。55 个测试文件通过，浏览器验证全舰七趟、实采中途停止、刷新恢复和跟随退出。GitHub 与 Google Drive 继续按版本归档。

## V0.29.0 · 2026-12-21

基于 0ae22aa。[全舰回运规划](https://askio78.github.io/digital-universe/assets/olympus/?v=0290#returnPlan)接入总装和全舰规划。M02、M01、E02 三个 W06 柜可对比 K01 共用与独立支线，后环旋转端跟随实际环相位。56 个测试文件通过，浏览器检查方案切换、取景、收起恢复、窄屏和返回总装。仅为布局评审。下一步选线后先试 M02 至 D01 单箱回运。

## V0.30.0 · 2026-12-21

基于 22d24e7。B 方案首条 [M02 → D01 浓液运输线](https://askio78.github.io/digital-universe/assets/olympus/?v=0300#crossLine) 开通，含发车井、横轨、下送井、吊具、四个暂存位和巡检梯下层观察窗。同步规划、剖视、小地图和库存存档。57 个测试文件通过，浏览器以独立测试库存验证 W06 入柜 6 kg 后分两箱发运、暂停与签收后刷新、退出跟随、总装后台返空、演练库存隔离和窄屏操作。

## V0.31.0 · 2026-12-21

基于 6a56b6c。[波塞冬全舰管网](https://askio78.github.io/digital-universe/assets/olympus/?v=0310#poseidon)已接入全舰规划。七类介质可单独查看，可检查前后环接头并在 [M02 至 D01 试验段](https://askio78.github.io/digital-universe/assets/olympus/?v=0310#poseidonPilot) 叠加物流线路与检修范围。58 个测试文件通过。浏览器检查全舰、接头、拟建管线、现有供水、窄屏、面板收放与返回回运规划。本次只交付规划，未改变库存或 B1 箱运。

## 工程档案 1.65 · 2026-12-21

整理[全舰命名册](https://askio78.github.io/digital-universe/docs/olympus/naming.html)，保留初始七项职责，补录波塞冬、哈迪斯及塔尔塔罗斯的从属关系。区分船坞与工蚁的 H01 / H02。HAD 分区为提案。仅更新档案，运行版本保持 V0.31.0。

## V0.32.0 · 2026-12-21

基于 dd98ba2。[哈迪斯三维挂载比选](https://askio78.github.io/digital-universe/assets/olympus/?v=0320#hades)支持三案同角切换、甲板分层、12 / 24 位封存预览及船员、物流、波塞冬联合检查。检查了默认 K1 外廓、起降和重力环预留区，调整 A 和 C 位置。59 个测试文件通过。浏览器检查各视角、切案、面板收起、窄屏与切回原规划。仅用于评审，未选址或开工。

## V0.33.0 · 2026-12-21

- 母港布局比选加入全舰规划。左右机库可水平、上置或下沉，复用信使号折翼外壳。增加三档泊位、七种舰腹排列、三个 X02 纵向位置及同机位对照图。
- 可指定单舰观察登舰廊回收、解锁、脱离与回接。支持收纳、旧挂件和通道叠加。只用于规划，保留 D01 及原有任务状态。
- 60 个测试文件通过，覆盖 189 组主体净距初查及接驳顺序。浏览器验证切换、舱门联动、脱离回接和返回总装。

## V0.34.0 · 2026-12-21

- 舰腹母港四案比选沿用上置双舷机库。加入 120、105、110 米三舰，支持三叉、错层、弧形、可变挂架和同机位对照。C 配 30° 为初始视图，布局待选。
- 加入前后错位、下移、分档横滚、登舰路线、包围盒净空、收放联锁、单舰及顺序释放和回接。原 D01、K1 与实采链路保持原状。
- 61 个测试文件通过，检查 4875 组展开几何参数与 D 挂架运动采样。浏览器验证控件、F2、窄屏、收放和退出恢复。

## V0.35.0 · 2026-12-21

- 修正舰腹母港规划与设计说明的差异。C 增加三座弧形坞壳、侧向维护导轨与可隐藏对照。D 两舷各增加前后双折臂、肩肘腕轴、调角联动及收放演示。
- 61 个测试文件通过。检查 44,622 个关节采样点的臂长与端点，并在浏览器验证空坞、自动演示、收放联锁和退出恢复。工程仍属规划。

## V0.36.0 · 2026-12-21

- 根据舰尾布局草图将 C 方案改成一座中空弧形母港。两肩连接左右侧舰，下斜梁共同承托中央舰，人员路线沿两侧汇入底部。保留 D 可变机械臂。
- 61 个测试文件通过。覆盖双侧通廊连续性、侧舰与固定主框采样、收放联锁和三舰回接。浏览器验证舰尾正视、三舰离舰后取景、窄屏和总装恢复。仍属三维规划。

## V0.37.0 · 2026-12-22

- 从 main 4e8d0c9 接续 C 水平评审。保留中空共用框和居中探索舰，三舰水平。采用双侧承力短颈、交叉肋、可拆外甲、两端巡检位及 18、24、30 米三档弧底。默认 24 米。
- L03 接入主轴。两侧经过 25 米通廊，中央由两侧弧轨抵达。三舰接收舱、乘车、站台门、调度、改装和人员联锁投入运行。全舰规划、剖视、小地图、静态分组 GLB 与 [工程说明](../olympus/port-c.md) 同步。
- B1 路径、时序与库存格式保留，局部重排龙骨支撑。K1 腹挂的两款长设备采用 7.5 米偏置转接座。波塞冬拟建试验管绕开 L03，哈迪斯 A、C 候选标出母港冲突。上置机库和独立子舰任务仍为规划。
- 63 个测试文件通过。额外验证三档模型、60 Hz 四座回运采样、封存浓液签收与刷新恢复、舱外避让、窄屏、F2、换装存储和 GLB 节点。功能提交 `f59ee26`。Git 标签 `v0.37.0` 记录发布快照，`v0.36.0` 保留上版交接基线。
- [V0.37.0 母港验收](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#portC) · [短颈与 B1](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#portNeck) · [L03 登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.37.0/#portWalk) · [V0.36.0 原始评审](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.36.0/#harbourLoop)。Drive 按版本追加归档，工程包和私有校验记录存放在 08。

## V0.38.0 · 2026-12-23

[V0.38.0 五页图解验收手册](../../assets/olympus/Olympus-V038-Guide.pdf) · [标准泊位](../../assets/olympus/hangar-cell.jpg) · [通高机务间](../../assets/olympus/hangar-shop.jpg) · [货运剖视图](../../assets/olympus/hangar-cargo.jpg)

[V0.38.0 上置双舷机库](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangars) · [B 与 C 舰尾正视](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarFront) · [机库拆盖](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarSection) · [跨舷货运](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarCargo) · [主梯入库](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#hangarWalk) · [登艇](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.38.0/#dock)

- 从 v0.37.0（8b012b0）接续。1cb5381 修主轴、P3 与气闸、跨页写入、F2 和计时。27807d6 独立 LC-01 并将 DK-04 改为选装。9ec7835 右舷试飞。f5930a5 左舷备降与隔离。1b4e110 迁移货运并撤销单泊位。91a36ed 扩至 16＋2，同步规划、舱室剖视、小地图和导出。详见[六阶段记录](../olympus/twin-hangars.md)。
- 68 份自动测试通过。另测 896 个折翼位置、74 个收廊位置及 11 个开锁位置。HR-01 起飞、HL-08 回收、机务断复电、自动实采、W05、W06 与 B1 均已复核。20 kg 水冰 = TK-01 4 + 回注 9 + E02 基质 2 + 三站浓液 4 + R02 残料 1。浓液中的 2 kg 由 M02 经 B1 交 LC-01，未重复加总。
- 保留库存、K1 配装及 C 弧底原格式，旧页须关闭后再写入。仅本地库存和改装设置按各自存档机制保留。机库调度、人员与演练每次重置。个人存档未随工程上传。
- Git 标签 v0.38.0 对应正式快照，保留 v0.37.0 与 v0.36.0 两条独立页面。每阶段单独保留源码。工程包、模型、离线网页、档案与远端逐项校验结果按[恢复规则](RECOVERY.md)另存私有归档。

## 下一阶段建议，尚未实现

1. 在现有 C 方案上验证单泊位气密、锁座载荷、喷流与安全脱离。另复核 X02 选址和 B1 接收分类区，待用户确认后施工。
2. 库存只在目的地确认接收后入账。实采水冰已接入总仓，矿石仍待接入实采。装备可以检视，穿戴、地表步行仍待实现。

后续每次发布记录日期、版本、代码基线、变化、测试、未完成事项和备份状态。新设计先注明提案，实装后再调整状态。

## V0.39.0 · 2026-12-24 · 全舰一体化与无缝通行

基线 v0.38.0（98bf9cb）。保留旧标签、固定网页、旧存档格式与 00、03、08 历史备份。下列阶段按 Git 提交分别保存源码。

1. **确立全舰一体化最高原则**　在设计规范、工程档案、建造细则与根交接单写入连续通行、离岗运行和安全验收要求。已比对 GitHub 标签、主入口、固定网页和 Drive 工程包。基线 68 个测试文件通过。
2. **统一舰上计时并保留离岗巡检记录**　气闸、接驳、升降、双环、主机、货运、机务与巡检在选取镜头前推进。总仓两台工蚁脱离渲染回调，舰况保留最近指派。实测离开 S04 后工蚁继续巡检，M02 三处扫描后归位，切回总装期间气闸完成抽气。69 个测试文件及 7 项浏览器回归通过。页面暂停和关闭期间不产生收益。
3. **登记现役人员通路与换乘关系**　按主轴、两环、机库、短颈、处理翼和货运层分别计算通路，区分观察与现场。路网测试覆盖三档弧高和 16 个实艇停泊位置。默认停艇配置逐对计算 97 个目的地的路径，实体移动仍须分别验证。
4. **在主视图、全舰规划和剖视共用连续通行引导**　N 查找目的地，K 沿现有碰撞通路行走和换乘，WASD 接手，气闸保留本人确认。默认关闭站点直达。修正处理翼折返梯上下层判定与 EX-01 双门操作。实测同一人往返 95 个默认开放点，另测 2 个选装锁座。逐个核对 39 个剖视入口不改变人员位置和旧回运规划按键。71 个测试文件通过。
5. **接通现场机务和回运操作，加入可重复的全舰通行验收**　两舷上下层观察廊接入同一机务台，M02 和 LC-01 接入 B1。沿线行走到站时朝向现场设备。72 个源码测试文件、隔离浏览器默认 95 处与换装 2 处、三档母港、HR-01 → HL-08、机务断电续办和 20 kg 实采至 B1 单次签收均已验证。
6. **交接通行规范、长期开发计划与验收资料**　工程档案升至 1.73，更新设计规范、建造细则、交接单、命名册、资产目录及恢复办法。补充可筛选的通行目录、15 项建议排期、四页签工作簿与五页图解手册。纠正 R02 货运接驳仍列为未建的过期记录。正式网页验证 N、K、手动接手、固定引路和导出，97 项 GLB 人员信息与源码一致。

### V0.39.0 发布记录

- 2026-12-24。基线 v0.38.0（98bf9cb）。本版六次阶段提交依次为 79aecec、cff169f、7291bf5、a74311f、41773da、6cbc836。完整工程以标签 v0.39.0 为准。每阶段独立备份源码，正式网页、模型、计划和档案按[恢复办法](RECOVERY.md)发布。
- [L01 起步](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#aboard) · [全舰人员通路](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.39.0/#crewRoutes) · [通行手册](../../assets/olympus/Olympus-V039-Guide.pdf) · [计划与复测表](../olympus/Olympus-V039-Plan.xlsx) · [复验步骤和边界](../olympus/continuous-access.md)
- 72 个源码测试文件通过。浏览器按固定步长和变化步长各完成 95 处实走、两处换装、三档 C 方案往返。主机热态、离泊、空位和作业中的信使号继续受限。16 个起点与 16 个终点按三种时步模拟，共 768 组回收通过。正式版网页未包含测试探针。
- 20 kg 实采测试从 M01 发航，在其他舱段完成签收。TK-01 留 4 kg，后环入账净水 15 kg、残料 1 kg。三舱各取 5 kg，回收后 B1 单箱 2 kg 在暂停、重载并恢复后只交付一次。
- 旧库存、K1 方案和弧高格式不变。人员、巡检、演练与快捷开关为会话状态。隐藏、休眠和关闭页面不生成离线产量。旧版与新版共用同源存储。历史固定网页 v0.36.0、v0.37.0、v0.38.0 与发布前一致。
- 建议下一步先评审中央 01 单泊位载荷、气密、喷流和脱离，再做能源、舱压、应急通路。后续发展为建议顺序，独立子舰内舱、母舰航行和自足远航仍待施工。工程包、阶段压缩档、Google Drive 三目录、网页、重建与校验明细另存 08 私有发布记录。

## V0.40.0 · 2026-12-24 · 母港中央 01 泊位安全工程

基线 v0.39.0（fb04bde）。保留旧标签、固定网页、旧存档格式与 00、03、08 历史备份。下列阶段按 Git 提交分别保存源码。

1. **建立 01 试载、全行程及双喷口净空模型**　核对 V0.39.0 主线、原固定版与 Drive 工程包。复用 120 m 舰体、前后锁座、双侧短颈、两环扫掠区和 B1 实际路径，增加可换试载与双喷口有限锥体检查。当前模拟包络与 R02 在泊时相交，冷态移出 46 m 后三档分别余 24.02、18.02、12.02 m。参数供游戏验收，非实舰额定值。保留历史比选和侧舰控制。
2. **中央双闸、双锁与故障恢复**　01 单舰与编队调度共用离泊、复压和回接联锁。保护人员、EVA、配装与飞行，停机后原位复核。验证三档弧高、不同帧步、泄漏、卡滞、占用、偏位、超载和 243 个中止点。74 个测试文件通过。
3. **双锁实装与 L03 现场安全台**　中央座装入分体锁脚、滑动隔离闸、五节伸缩登舰廊和母舰侧仪表。实装动作由同一组反馈驱动，剖视、规划、导航、小地图及 GLB 联动。复检收拢净空、K1、B1、98 处通行图和三档接驳。75 个测试文件通过。
4. **冷移预测视图与双端安全控制**　01 全程、双锁、喷流三视角沿用实舰机构。现场与调度共用试载、联锁、停机复核及回接，记录 B1 签收状态。实走至安全台并检查 320–1440 像素窗口、长面板、收起与复开。75 个测试文件通过。
5. **全舰往返、B1 并行与恢复验收**　在一次实采链中暂停、重载、恢复 B1，01 离泊暂停时运箱继续，回接途中 LC-01 唯一签收 2 kg，归位重载库存无变化。复测 96＋2 处、三档实走及冷移、接收舱人员联锁、双向泄漏、卡滞回稳、隔离视图及 768 组 EX-01 路线。检查 75 个测试文件、两环旋转边界与两份 GLB。
6. **工程档案 1.74、验收手册与后续计划**　更新最高原则下的施工要求、交接、资产目录、恢复说明、命名册与 15 项发展计划。新增 01 验收说明、五页实景手册、五页签工作簿，包含试载计算、98 个通行目的地和 16 组复测。V0.41 能源与散热保留待评审状态。

### V0.40.0 发布记录

[三维安全台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#berth01) · [从 L01 到台前](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.40.0/#walk/safety01) · [试验与恢复](../olympus/berth-01.md) · [图解](../../assets/olympus/Olympus-V040-Guide.pdf) · [试载与通路表](../olympus/Olympus-V040-Plan.xlsx)

- 分项提交依次为 258647d、2dea77e、f1415b5、cdd88f2、f8cd30c、59246fc。六份阶段源码已按提交逐文件校验。正式快照标记 v0.40.0，回退基线 v0.39.0（fb04bde）。V0.36–0.39 固定网页保持原字节。
- 01 仍居中。上抬 18、24、30 m 时，46 m 冷移终点预测净距约 24.02、18.02、12.02 m。默认上抬 24 m，标准居中试载 1 600 kN，双锁各承担 800 kN。停靠时预测与 R02 相交。仅作冷态试验，尚未验证点火、动态载荷、热流和整舰供能。
- 正式网页和两份 GLB 从本版源码生成。两份模型均含中央座机械快照，整舰含 98 个通行点。发布资产登记 145 项 SHA-256。工程包和阶段归档、00/03/08 对照表与线上核验结果单列在私有备份中。旧版与个人库存、配装和弧高格式均保留，人员位置及 01 试验状态不跨刷新保存。
- 后续建议先评审普罗米修斯的用电、余热与黑启动。02 和 03 沿用原调度，扩大安全工程前按各自尺寸、承力与喷口重新测算。

## V0.41.0 · 2026-12-24 · 普罗米修斯能源与散热

基线 v0.40.0（bbc4c47）。保留其固定网页、个人存档格式与 01 泊位冷态试验边界。

1. **双机、储能与热量收支**　采用两台 12 MW 主发电机、240 MJ 主储能和单独计量的 48 MJ 应急储能与 4.8 MW 应急机。主备燃料、效率损失、用电、做功、P3 滞后余热和辐射放热纳入同一收支。验证两路冷却切换、低电保底、负载分级、两次中断重启及有限燃料。额定量为游戏试验输入。
2. **接通现役设备与应急返舱**　沿用 shipWatch 舰上时间，优先维持生命保障基础负载、人员接驳、返航、双环及热控。接入 P3、01、两侧泊位、转运、H03、M02、巡检、水站和 B1。01 失电保位，复电后人工确认。J 面板原有三项小批量处理改为 4 或 8 秒带电工序，完成后核对库存并唯一结算。沿用旧库存格式。
3. **动力舱安装与双站通行**　沿用现役舰体、P3 密封廊及两舷总管。动力舱内安装双机、主储能、独立应急机与 UPS，保留两处 9 × 8 × 8 米改装净空。三角面与通道、预留体积无穿插。PM-01 和舰桥 PM-E 纳入全舰规划、剖视、小地图和 K 引导。浏览器通过 98 个默认目的地、2 个选装位与三档母港往返。
4. **普罗米修斯三维观测与能源调度**　动力舱、应急段、改装位和两舷散热阵列复用实装，供电、支路、热控和记录共用现场与远程读数。PM-01、PM-E 现场按 E 操作，沿用 P3 静态试车控件。双机失电、末机解列与最后一泵停运二次确认。桌面、窄屏、停泵、黑启动与满推力叠加试载实测，修正现场遮挡、设备接口和剖视数量校验。
5. **联调、长时保供与恢复验收**　修复 PM 提示导致 L03 现场按钮隐藏的问题，给 01 加现场开台断言。浏览器九组验收覆盖双舷应急返舱、L01 保供、三次黑启动、P3 热保护、冷移人工复位、H03 制动、B1 与入库唯一签收。另验 24＋24 舰上小时与 200 次额外切换、768 组信使号路线及九档窗口。整舰 GLB 补齐两台实体屏与能源读数，M01 旧材质仅导出时转换。
6. **工程档案 1.75、供电热控手册与后续计划**　同步交接、设计规范、现役通路、命名、资产目录、01 与母港供电联锁、恢复方法和 15 项开发计划。新增六页实景手册、六页签工作簿、八张配图及改装净空记录。复核 100 条引路链接、移动筛选与文件下载。V0.42 舱压、隔离与应急通道待评审。

### V0.41.0 发布记录

[普罗米修斯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#prometheus) · [步行去 PM-01](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/grid) · [PM-E 舰桥应急席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.41.0/#walk/emergency) · [工程说明](../olympus/prometheus.md) · [手册](../../assets/olympus/Olympus-V041-Guide.pdf) · [计划、试算与复验表](../olympus/Olympus-V041-Plan.xlsx)

- 六阶段依次为 7003974、79cc739、9e023ed、cf4f2c1、ca6b5f7、9ed91ad，分别存档。正式快照标记 v0.41.0。可回退至 v0.40.0（bbc4c47）。v0.36.0 至 v0.40.0 的固定网页保持原字节。
- 两台机组合计额定 24 MW，12 条支路按实际负载计量。主电失效后，UPS 先保通行与返航，独立应急机和散热回路接续。保留 P3 余热、01 制动、B1 单箱签收、双舷备用通道与两个改装空位。试验参数供游戏验证，P3 仍为静态试车。
- 80 个源码测试文件和九组浏览器验收通过。实走 98 处，换装再验两处。另测 768 组飞行线路、九种屏幕布局、24 ＋ 24 舰上小时和 201 次黑启动。整舰 GLB 含 100 个目的地及能源快照。两份 GLB 均保留 01 与默认 24 m 档。156 项资源登记 SHA-256。完整工程包、六阶段归档、00 / 03 / 08 对照及线上结果按恢复规则单独核验。
- 保留原库存、K1 配装和弧高格式。温度、余热、主备燃料与开关仅为活动会话状态，关页无离线产出。下一步建议评审 V0.42 分区气密、隔离与应急退路，先验单区失压叠加主梯故障。

## V0.42.0 · 2026-12-24 · 舱压、隔离与应急通道

基线 v0.41.0（fd4fec9），原网页、资源与 Drive 工程包已核对。沿用现役供电、01 冷态试验、B1、双舷、个人存档与默认关闭传送的规则。

1. **分区气密与应急供电**　按实际步行面登记 19 区、20 组双闸和机库主梯侧隔离门。对接普罗米修斯生命保障支路、单船时钟与分区停工。三档弧底共跑通 180 次双门循环，覆盖失压、烟气、预防隔离、断电保持、气量核算和人工复通，81 个脚本通过。
2. **连续撤离与独立备用梯**　新增 L01-B 右舷实体井、独立呼梯与平台，双舷沿用 303.4 m 备用梯，AX 可经 G01 绕行。统一门禁、故障改道、气闸与泊位联锁，导航新增两座集结站、中段与应急梯。隔离浏览器分批实走 19 区，HR 上层并发主梯故障、失压与主电跳闸可撤至 DC-01。修正只去气闸内廊会提前开内门的问题。
3. **工作模块快捷传送点**　N 导航新增分组检索与独立传送按钮，#stations 从 L01 打开全部位置。传送需手动开启，故障、失电、运动与跨闸作业期间锁定，登艇定位到门前。104 项中默认 100 项可选、2 项仅能经气闸出舰、2 项随 K1 安装开放。4,896 种落点配置、浏览器 100 项实际落位和 12 条关闭传送后回程通过。
4. **损管台、三维闸室与现场集结**　实装 20 组缓冲舱、4 道主梯侧截断闸、DC-01 / 02 和双储气架。M01、M02 复用原自动外门，保持 B1 独立。O 键、现场 E 键和 #pressure 共用同一模拟，支持人工复通及事件导出。全舰规划、46 个剖视、导航图和模型导出已接入，DC-X1 / X2 只预留。独立复跑 19 区撤出，三档改装位置和预留净空通过。
5. **联动、逐区撤离与回归验收**　85 个测试文件和 11 组浏览器场景通过。逐区撤出 19 次，AX 再验手动加速与反向冲门。HR2 失压叠加主梯和主电停用，沿备用梯到 DC-01 用时 54.4 舰秒。双舷四层另验梯厢内安全下放。修复 AX 换端清舱、门槛占用、作业联锁及停工功耗，按各缓冲舱净尺寸校核气量。实走 102 ＋ 2 项，复验 01、三档改装、实采 20 kg、B1 和个人存档。
6. **档案、建造计划与现场验收手册**　更新工程档案 1.76、最高建造原则、交接、命名册、建造计划和恢复规则，保留历史记录。新增分区表、九张实景、六页图解及七表工作簿，记录 104 个项目、19 区实测、30 项复测和 15 项里程碑。下阶段建议三维评审 X02 与 HAD-01，尚未定址。

**第六阶段发布前补验**　正式网页在慢速 WebGL 下，工作点传送后的首帧延迟超过两秒会留下旧画面。已将一次待绘制状态保留至下一可见帧。模拟延迟 4.05 秒，核对 HR-08 位置和读数，重新实点传送并启动现场撤离。100 项落点与 12 条回程、85 个测试文件复验通过。第六份源码快照包含此补验。

### 发布 V0.42.0 · 分区损管与实体撤离

- 以 v0.41.0（fd4fec9）为回退点。六阶段运行源码截至 2edddef。固定页 [分区损管](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.42.0/#pressure) 和 [工作点](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.42.0/#stations) 与主入口同一构建。保留六版旧网页与原文件。
- [现场演练与边界](../olympus/pressure.md) · [六页手册](../../assets/olympus/Olympus-V042-Guide.pdf) · [七表计划与复验](../olympus/Olympus-V042-Plan.xlsx)。单人单区，主梯与主电故障可叠加，隔离期间禁用传送。未受影响的作业继续，保安供电仍按原优先级卸载。保留 B1、L03、双舷与中央 01 冷态试验。
- 主入口与固定版同一 SHA-256。整舰 GLB 含 104 个目的地和 24 组闸组件，独立母港模型保留 C0–C3 四组。168 项资源登记校验。发布工程包、阶段归档、线上与云盘核验结果按[恢复规则](RECOVERY.md)单独记录。
- 个人库存、K1 和弧底沿用原存档。演练、气瓶、人员位置和传送开关为当前会话状态，不补算离线时间。后续建议评审哈迪斯 X02 和 HAD-01，先核对密封接收、B1、下舷限界、检修和撤离净空。

## 2026-12-24 · 档案 1.77 · 船员入驻与空间预留

1. **入驻排期**　舰长确认 V0.48.0 正式加入船员。现役和恢复基线为 v0.42.0（c89c7a1）。[工程档案](../olympus/README.md#船员入驻与空间预留)记录 12 名船员与舰长、六个专业、男女款船员服、工作生活和应急要求。先试住，再扩编。A01 满员保留 8 人连续 7 个模拟日的验证，A02 八间住舱待三维评审，V0.49 接续医疗和轮值。
2. **分期预留**　[建造计划](https://askio78.github.io/digital-universe/docs/olympus/roadmap.html#crew)和[规范](../olympus/design-standard.md#船员空间预留)明确 V0.43 起核对操作、生活、补给、检修和撤离空间。下一步仍是 X02 与 HAD-01 定址评审，保护 B1、L03 和母港 C。交接单与命名册区分已建和拟建。仅更新规划，无新游戏版本、运行代码、模型或个人存档变动。
3. **核验与归档**　规划提交 0e5d05a。[工作簿 1.77](../olympus/Olympus-Plan-1.77.xlsx)在原七页签基础上增加「船员预留」，8 项均待核，保留[发布原表](../olympus/Olympus-V042-Plan.xlsx)。试算 13 人入住 A01 缺 5 床，拟扩至 16 床后余 3 床。独立副本验证缺床、缺输入、满员和复核统计。浏览器验证 8 种宽度、15 项里程碑、104 处检索与打印。85 个源码测试、169 项文件校验通过。按[恢复说明](RECOVERY.md)另存档案与工程包，沿用原 03 运行资产。

## 2026-12-24 · 档案 1.78 · V0.43.0 哈迪斯三维评审

1. **交付边界**　[独立三维稿](https://askio78.github.io/digital-universe/docs/olympus/hades-043.html#fit)、[七页图册](../olympus/hades-043.pdf)和[计划表](../olympus/Olympus-Plan-1.78.xlsx)见 5de5d71。以档案 1.77（4d90ef0）为基线，现役仍为 v0.42.0（c89c7a1）。待舰长确认，不更改游戏、库存、出入口和版本标签。
2. **选址**　复用原外壳并回装现役双库、母港 C 与 B1 对照。A、C 与母港相交，原 B 接线干涉。建议右舷 B 改，重做前后桁架、双井和密封箱轨。保留 LC-01 四座及唯一签收。详见[接口与复验条件](../olympus/hades-043.md)。
3. **人员与改装**　HAD-01 留清洁侧双岗、交班、工具、候梯、担架和临时避难。G01 是两井共同依赖，整段失压、气密、偏载和侧取动作仍待验证。HAD-02 至 05、下挂架、管输与前环生活设施另审，船员仍按 V0.48.0 入驻。
4. **体检**　舰长确认今后每次重要发布前按[恢复规则](RECOVERY.md#重要版本发布前的云端体检)体检。10:17 UTC 复查，内存上限 16 GiB，当前 0.53 GiB，环境累计峰值 5.06 GiB，内存耗尽事件为零。CPU 配额相当于 4 核，无交换空间，磁盘余 23.48 GiB。Node.js 24.22.3、esbuild 0.25.11、Chromium 156 软件 WebGL 2 可用。大场景首开较慢，附离线网页和图册。具备此次评审资料交付条件。
5. **复核**　85 个现役测试文件通过。重建网页与清单一致，核对三档母港、各档三条冷移范围、16 条直出段、K1 八次单件配置、接线与清洁侧平面。隔离浏览器检查八视图、四方案、相机、移动尺寸、禁用 WebGL 后的图册入口与存储隔离。原有七页签复测数据及第八页签入驻计划保留，新增第九页签。现役运行目录无变更。施工后再做全舰实走、离岗与联锁验收。
