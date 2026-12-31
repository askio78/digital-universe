# 奥林匹斯号 · 当前状态

**现役 V0.52.0　·　施工档案 2.22　·　05 号二级评审 2.23**

**接续开发**　默认优先使用轻量工作区。按[交接规则](HANDOFF.md)核对最新基线，只查本次任务所需内容。历史资料按需取用，正式验收、发布和备份仍用完整副本。

**05 待舰长确认，尚未施工。** [动态评审](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/) · [正常](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#normal) · [绕行](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#fault) · [门框](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#gate) · [双断待援](https://askio78.github.io/digital-universe/docs/olympus/bypass-223/#dual) · [复算与边界](docs/olympus/bypass-223/README.md)

**07 已接入母舰。** [实舰操作与复验](docs/olympus/shaft-520.md) · [回转](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07turn) · [反向](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07back) · [过闸](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07gate) · [避让](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07) · [失联](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07fault) · [原门与桥同断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07dual) · [偏心超限](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#medical07stop) · [2.21 原稿](docs/olympus/shaft-221/README.md)

[舰长席复验](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#flagship/capt) · [实走至圆台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#walk/brHolo) · [六批与回退](docs/olympus/maintenance-220.md) · [工程计划表第 97 页](docs/olympus/Olympus-V0520-Plan.xlsx) · [固定版本](https://github.com/askio78/digital-universe/tree/v0.52.0)

运行代码和固定入口以 [v0.52.0](https://github.com/askio78/digital-universe/tree/v0.52.0) 为准。[分批记录](docs/olympus/shaft-520.md) · [验收历史](docs/olympus/acceptance/history.md) · [恢复说明](docs/library/RECOVERY.md)。运行提交 [82d94ab](https://github.com/askio78/digital-universe/commit/82d94abe3c126fb75f5defe6fe6f57ac21a0363d) 的[完整验收与回读](docs/olympus/acceptance/history/v0.52.0.json)已登记。

舰长已确认 2.18 行动方针、2.19 全舰实体通行 B 方案和 2.21 的 07 号方案。通行工程目前仅 07 已施工。07、D++ 与 2.20 整理待舰长复验。其余通行点未开工。

[旋转全舰](https://askio78.github.io/digital-universe/docs/olympus/transit-219/) · [X321.45 窄闸](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#site/7) · [故障绕行](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#route/5) · [自选起终](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#custom) · [评审说明](docs/olympus/transit-219/README.md)

2.20 整理按三级机制完成六批。整理后不再导入旧评审，运行入口拆为 12 个协作模块，路网与下一跳签名保持一致。J 物资面板已按原存档位显示 V5、V6。整理完成时的固定版为 [v0.51.5](https://github.com/askio78/digital-universe/tree/v0.51.5)。验收和恢复见[分批记录](docs/olympus/maintenance-220.md)与[验收历史](docs/olympus/acceptance/history.md)。

[行动方针 2.18](docs/olympus/plan-218/README.md) · [在线总览](https://askio78.github.io/digital-universe/docs/olympus/plan-218/) · [12 页阅读版](docs/olympus/plan-218/Olympus-Plan-2.18.pdf) · [整理前固定版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.51.4/#flagship/capt)

## 现役能力与界限

- **07**　登舰后按 Shift + M 选「07 窄闸」。现役需 13 人含舰长，G04、G06、G07 在岗适任后实走集结。cDown 与 ax316 间双向转运 28.60 m。退让、回转、前员、车、后员和三次复闭使用同一套门位。失联制动，恢复信号后还须人工复通。独立演练可试偏心 50 和 60 mm。
- D++ 已装入同一艘母舰。十六岗、三层高差 1.50 m、双列短闸与舷壁双屏。136 个常设点和 2 个选装点。全息台横向展示，轴高 0.60 m，可旋转、透视、收起。保留原返程台阶与踏面。
- 三联主推可按机号报障与复测，676 个现役板面可手描或导入测绘。投影按整台或整板红色缓闪，轮廓留在检修页。真实告警优先，独立演练不写航次。逐机、逐板自动识别仍待建设。
- 保留 B1 回运、P-01、上置双舷机库、母港 C 可拆接口、前轴 FZ／FA、存档分代和已批设计。两井共用 X100，独立接应为 X154／158。三段各配 180 mm 双片，装甲不止漏。L01 与 L01-B 均按实位开门。
- 试住上限 12 名舰员加舰长。只确认软件仿真，未取得实物认证。逐人接应不等于担架、全员疏散或 320 人长期入住获准。2.03 水务、2.05 双聚变舱与十二瓣帆、2.06 全舰空间均须按区核实。

## 下一步与暂停位置

1. 舰长在[同一现役版](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#flagship/capt)一并复验 [V0.51.1 阶梯](docs/olympus/flagship-511.md)、[.2 全息台](docs/olympus/flagship-512.md)、[.3 逐板测绘](docs/olympus/flagship-513.md)和[.4 整件告警](docs/olympus/flagship-514.md)。[四项复验](https://askio78.github.io/digital-universe/docs/olympus/plan-218/#walk) · [实走至圆台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#walk/brHolo) · [单机演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#flagship/p3) · [整板演练](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.52.0/#flagship/plate) · [沿用 .4 操作手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0514-Guide.pdf)
2. 第 03 阶段有 12 处评审点和 17 组路线。先复验 [07 号短井出口](docs/olympus/shaft-520.md)。现役护送组实走集结，舰长可到现场观察。满编演练独立。05 号绕行已交二级评审，待确认门组分时、前支分流及双断待援。再核 08 下层避难，各点分别批准后施工。之后按[八阶段](https://askio78.github.io/digital-universe/docs/olympus/plan-218/#phases)推进室内照明、人机协作、能源、生活保障和综合验收。自检贯穿全程。
3. [自动诊断](https://askio78.github.io/digital-universe/docs/olympus/plan-218/#diagnosis)已列待施工，建议先做 P3 三机，再做逐板、全舰和维修复测。诊断仍未获准施工，本次通行施工限 07。后续版本号待定，子舰全面接通与远航仍暂停。
4. 按[原 20 项](https://askio78.github.io/digital-universe/docs/olympus/plan-218/#audit)跟踪。#01–07 已有程序复验，待舰长签收。#08、#10 局部有进展，#09、#14 方案待审。原六批收尾、八阶段升级和 2.20 的六批整理分开记账。[增量验收](docs/olympus/acceptance/README.md)基线 V0.44.0，按发布次数本版触发第五版全检。原定 V0.54.0 全检照常，风险触发提前全检。参见[恢复说明](docs/library/RECOVERY.md)。
