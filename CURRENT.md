# 奥林匹斯号 · 当前状态

**2026-12-28　档案 1.99　｜　现役 [V0.50.0](https://github.com/askio78/digital-universe/tree/v0.50.0) · 施工末段 [7cdb4fc](https://github.com/askio78/digital-universe/commit/7cdb4fc9cf3207a7a218717e45f798970bf98296)**　回退 [V0.49.0](https://github.com/askio78/digital-universe/tree/v0.49.0)，施工前 [1.97](https://github.com/askio78/digital-universe/commit/66b566dc312c4097dbb59c024eaa366cdeddc1fd)。

正式发布 [8fce506](https://github.com/askio78/digital-universe/commit/8fce506df1999efcf5341179007f98cc15c6ac9d) · [完整验收快照](docs/olympus/acceptance/history/v0.50.0.json) · [历史](docs/olympus/acceptance/history.md)。第二轮第 1 版。母舰十组排查已出报告，修复待确认，未签收。

## 已交付

[宙斯调度](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#zeus) · [雅典娜直报](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#athena) · [舰长席](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#zeus/bridge) · [全舰信号](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#zeus/signals) · [从 L01 步行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.0/#walk/zeusCore) · [六页手册](assets/olympus/Olympus-V050-Guide.pdf) · [26 页签计划](docs/olympus/Olympus-V050-Plan.xlsx)

[宙斯和雅典娜](docs/olympus/zeus.md)按舰长批准的 B 方案接入主轴。Z 在左舷 X118，A 在右舷 X146。两舱各有双前室、独立断路与保安资源。两井共享 BR，两口共享主轴。单口停用可绕行，主轴全封就地待援。双停到 X118 右壁就地硬停。舰长最高指挥，复通须核账。Shift+Z 在舰内开指挥台。

32 组专业信号，指挥为本地规则仿真。只有列入白名单的工单能调度。L04 由 G04 监护，首件巡检止于验零，医疗只预约双人护送。G08 负责 G11 核准。B1 原线、P-01、01 试泊、双机库、可改装 C 和左舷工业位不变。保留 [医疗](docs/olympus/medical.md)和[盖亚](docs/olympus/gaia.md)的 5 / 8 / 13 人入驻。实采 V6、盖亚和指挥记录分开保管。重读证据不会恢复控制权。

原完整基线 V0.44.0，上次周期全检 V0.49.0。本次因公共调度与主轴开口升级全检。131 个默认目的地、2 个选装、126 个安全传送点。下次周期全检仍是 V0.54.0。

## 下一步

**等待舰长审阅[排查报告](https://askio78.github.io/digital-universe/docs/olympus/audit-199/)。** [十组清单](docs/olympus/mother-audit.md) · [11 页 PDF](docs/olympus/audit-199/Olympus-Audit-1.99.pdf) · [37 页签工作表](docs/olympus/audit-199/Olympus-Audit-1.99.xlsx) · [复现](docs/olympus/audit-199/)。档案 1.99 未改运行版。常态关传送路线可复用，故障时仍有受困与保障缺口。

20 项中四项为已复现故障，建议先修 #01–04。逐门停用后受困未计时，余氧耗尽仍可交回调度，水务断开可扩至 13 人，缺水后其他生活消耗停账。另有十项安全与能力问题、六项完善与复验。主轴救援、线束与电热独立性、全舰配平先评审。等舰长批准再施工，公共安全联锁改动须全检。签收前继续暂停 V0.51 机务及地表、V0.52–54 三艘子舰全面接通和远航。
