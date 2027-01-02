# Digital Universe

**仅适用于奥林匹斯号**　新会话先从 `main` 最新的同一提交读取 [HANDOFF.md](HANDOFF.md) 和 [CURRENT.md](CURRENT.md)。日常开发默认优先使用轻量工作区，先核对并复用已有工作树，缺少时用 [workspace.py](projects/astra/workspace.py) 按需创建。按任务读取，避免重复翻查历史。正式验收、发布和备份仍用完整副本，沿用原有验收和备份规则。

**奥林匹斯号验收默认流程**　获准施工后自动按[第二轮执行说明](docs/olympus/acceptance/execution.md)使用 [run.py](projects/astra/olympus/acceptance/run.py)。预览原计划与工期估算，首个 `--focus` 指向本次最关键的已选专项。先核直接改动，再做实舰专项，全部通过后并行回归。全轮共用一个仓库外 `--out`，附加检查一起限流。按场景留时，失败、漏项、待判定或输入变化即停。复核日志不代替实测。选测、安全、全检与备份规则不变。

[V0.51.5 工程整理](docs/olympus/maintenance-220.md)沿用 2.18 行动方针。2.19 B 方案已获确认，第 03 阶段已接入 [07 号出口](docs/olympus/shaft-520.md)、[05 号绕行](docs/olympus/bypass-521.md)、[08 号避难](docs/olympus/refuge-522.md)及 [06 号机库转运](docs/olympus/lift-523.md)，现役 V0.52.3。其余通行点逐项确认。复验与后续批准单列。保留评审快照。

[V0.51.4 模块告警](docs/olympus/flagship-514.md)采用 2.17 计划第 88、89 页。优先复用整板告警和 P3 单机编号。按舰长确认，投影上整件红色缓闪，精确轮廓留在检修测绘。保留真实告警优先、独立演练、原位返回及舰长复验。

[V0.51.3 逐板测绘](docs/olympus/flagship-513.md)采用 2.16 计划第 86、87 页。先复用板面登记和本航次记录。不得把区域告警合成为精确破口。改动模型或主循环做全检，保留 V0.51.1 至 V0.51.3 的舰长复验。

[V0.51.2 全息态势台](docs/olympus/flagship-512.md)采用 2.14 确认的 0.60 m 横向方案。沿用 D++ 原圆台、甲板和通道，核对 2.15 第 84、85 页。验收要从 brHolo 实走进入，核对双环、损管、待机与复通。待舰长复验。

[V0.51.1 舰桥通行修复](docs/olympus/flagship-511.md)待复验，使用 2.13 计划表第 82、83 页。通行改动同时检查实际三角面、自由步行和离开引导线后的返程。保留双轨 X154／158、L01 门禁与现役舰桥。涉及公共通行或压力边界须全检。

[V0.50.2 收尾第二阶段](docs/olympus/closeout-2.md)接通前轴双区和双侧独立短闸。待舰长签收。#08 有其余共因点，#10 仍待实装取数。计划表 28、29、44–47 记录状态。

[V0.50.1 收尾第一阶段](docs/olympus/closeout-1.md)保留原 B 双舱。四项 P0 已复验，舰长尚未签收。接下一阶段先看 [CURRENT](CURRENT.md) 和工作表末三页。

V0.50.0 [宙斯与雅典娜](docs/olympus/zeus.md)采用 B 双舱，舰长始终最高指挥。按[母舰排查清单](docs/olympus/mother-audit.md)收尾后再经舰长确认恢复扩展。

V0.49.0 [阿斯克勒庇俄斯](docs/olympus/medical.md)已接通。正式版按第五版周期全检，此后依增量规则。保留 B 方案单床、门禁、轮值与独立账。

盖亚已按 [V0.48.0 六阶段](docs/olympus/gaia.md)接入。人员和工蚁按在岗与准入分别判断。交班记录独立于 V6，保留 V1 至 V5。首件实采见 [02 号板](docs/olympus/forge.md)。

得墨忒耳已按 V0.46.0 下接方案完成单批。复用 [接口与实装](docs/olympus/demeter.md)，保留 V5 和旧代。

处理奥林匹斯号时，按任务查 [DECISIONS.md](DECISIONS.md) 对应节。修改母舰工程前再读 [建造原则](projects/astra/olympus/AGENTS.md)。其他作品沿用各自说明。

按 [HANDOFF 的三个执行等级](HANDOFF.md#三个执行等级)确定本次范围。V0.45.0 起按[增量验收规则](docs/olympus/acceptance/README.md)选测。以 V0.44.0 为完整基线。阶段核改动与关联，正式版加核心安全和恢复，触发风险或每五个正式版全检。

大型功能区先按[全舰扩建与接口规划](docs/olympus/expansion-046.md)评估独立模块，比较原区改造、邻接扩建，在最新计划表更新接口与余量。保留主干和逃生路线，查动态包络与失效工况。规划留空不等于批准施工。
