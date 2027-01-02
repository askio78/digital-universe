# 奥林匹斯号 · 新会话入口

**现役 V0.53.0　·　工程档案 2.30　·　第 03 阶段十二处已接入，待舰长复验**

**新会话**　先从 [main](https://github.com/askio78/digital-universe) 最新提交读取本页和同一提交的 [CURRENT.md](CURRENT.md)。只问进度时，读这两份短文即可。

**日常开发默认优先使用轻量工作区。** 用 `git worktree list` 查找已有工作树，核对稀疏检出、提交和本地改动。复用与任务基线一致的轻量工作区。有差异先查相关变更，保留在途工作。缺少时按[说明](docs/olympus/maintenance-220.md)用 [workspace.py](projects/astra/workspace.py) 从已核对的提交另建。仅能访问 GitHub 时，按路径读取同一提交的相关文件。

只读当前任务涉及的模块、接口和测试。已核对且未变更的内容不重复读取，版本变化时先查相关差异。查证、回退或验收需要时再取对应历史资料，避免遍历旧版、评审、模型和云盘备份。正式验收、发布及备份仍用完整副本，三级机制和增量、全检、回读与恢复要求不变。

**第 03 阶段统一交付。** [登舰](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#aboard)后按 Shift + Y 查十二处通行。优先复验[04 靠床](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04bed)、[返舱](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage04room)、[双轨留置](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage02dual)和[母港接回](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#passage10clear)。[操作、边界与六批回退](docs/olympus/passage-530.md) · [八处实拍](docs/olympus/passage-530.jpg) · [实测数据](docs/olympus/passage-530-checks.json) · [2.29 原评审](docs/olympus/passage-229/README.md)。现役复验在同一页关闭传送，独立演练不写航次。

**06 已接入母舰。** [换握进梯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06normal) · [反向接应](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06reverse) · [门框干涉](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06fit) · [人机避让](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06yield) · [主梯绕行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06backup) · [双梯中断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06dual) · [失电救援](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06power) · [05 联锁](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06link) · [前环接诊](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06bed) · [现役调度](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#lift06live) · [操作与复验](docs/olympus/lift-523.md) · [2.27 原评审](docs/olympus/lift-227/README.md)

**08 已接入母舰。** [双井中断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08dual) · [满员](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08full) · [井中断电](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08blackout) · [逐人接回](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08rescue) · [05 联锁](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08link) · [现役值守](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#refuge08) · [操作与复验](docs/olympus/refuge-522.md) · [2.25 原评审](docs/olympus/refuge-225/README.md)

**05 已接入母舰。** [看绕行](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#bypass05fault) · [正常](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#bypass05normal) · [前支](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#bypass05front) · [双断待援](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#bypass05dual) · [现役值守](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#bypass05) · [操作与量测](docs/olympus/bypass-521.md) · [2.23 原评审](docs/olympus/bypass-223/README.md)

**07 已接入母舰。** [实舰操作与复验](docs/olympus/shaft-520.md) · [回转](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07turn) · [反向](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07back) · [过闸](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07gate) · [避让](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07) · [失联](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07fault) · [原门与桥同断](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07dual) · [偏心超限](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#medical07stop) · [2.21 原稿](docs/olympus/shaft-221/README.md)

[舰长席复验](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#flagship/capt) · [实走至圆台](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.53.0/#walk/brHolo) · [施工六批](docs/olympus/passage-530.md) · [工程整理六批](docs/olympus/maintenance-220.md) · [计划表第 101 页](docs/olympus/Olympus-V0530-Plan.xlsx) · [固定版本](https://github.com/askio78/digital-universe/tree/v0.53.0)

[旋转全舰](https://askio78.github.io/digital-universe/docs/olympus/transit-219/) · [X321.45 窄闸](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#site/7) · [故障绕行](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#route/5) · [自选起终](https://askio78.github.io/digital-universe/docs/olympus/transit-219/#custom) · [方案与复算](docs/olympus/transit-219/README.md)

涉及开发顺序、已有能力和未结项目，查 2.18 的[行动方针](docs/olympus/plan-218/README.md) · [在线总览](https://askio78.github.io/digital-universe/docs/olympus/plan-218/) · [12 页阅读版](docs/olympus/plan-218/Olympus-Plan-2.18.pdf) · [2.18 原计划表](docs/olympus/plan-218/Olympus-Plan-2.18.xlsx)。历史评审按原日期留存。

奥林匹斯号是 680 米级深空潜航母舰，星渊号是原型。目标是脱离母星持续补给后，仍能维持生活、维修、生产和跨星系探索。**全舰一体化与无缝通行优先。** 关闭传送，同一名舰员须能经气闸出入并往返全部开放区。镜头不移动人员，离岗、切镜或收面板后，系统仍按舰时和安全联锁运行。

舰长已确认 2.18 行动方针、2.19 通行 B 方案、2.21 至 2.27 的 07、05、08、06 及 2.29 综合方案。其余八处已分六批接入。十二处通行、D++ 与 2.20 整理待舰长复验。自动诊断仍待施工，第四阶段尚未启动。保留舰长最高指挥、宙斯按授权执行、雅典娜独立直报。沿用既有设计与实装，暂停子舰全面接通与远航。

大型功能区先评估独立模块，与原区改造、邻接扩建同条件比较。核通行、载荷、电热、隔离、运动和检修余量，随改动更新台账。远期预留须单独评审。

## 三个执行等级

1. **日常讨论**　只读交接和当前状态。按问题补查决定或原始依据。
2. **三维方案评审**　按需查相关设计，复用模型，专项复算、记录边界并备份评审资料。等舰长确认后施工。
3. **正式版本施工**　核对基线与备份、云端体检、分阶段验收与留档、发布、双端备份和恢复验证。

按[工程规则](docs/library/RECOVERY.md#三个执行等级)执行。节省重复阅读、建模和传输，不削减质量或备份。

**常规备份**　按[云盘归档规则](docs/library/RECOVERY.md#云盘归档)直接追加到舰长独享的原目录，保留旧版并回读校验，无需逐次确认。正式施工仍须舰长确认方案。

## 增量验收

**新会话默认执行第二轮规则，无需舰长重复提醒。** 获准施工后按[执行说明](docs/olympus/acceptance/execution.md)用 [run.py](projects/astra/olympus/acceptance/run.py) 预览原选测、顺序和估时。首个 `--focus` 指定本次最关键的已选专项。先测直接改动，再测实舰专项，通过后并行回归。全轮共用同一 `--out` 和并发上限，记录施工、验收、实走各场景及备份用时。失败或缺项即停。`--check-run` 仅核同一轮证据。正式版在完整副本用 `--release`，逐项核现场、核心安全、回读和双端恢复。只问进度时不启动测试。

**V0.44.0 完整基线，V0.45.0 起执行。** 施工查[变更与关联](docs/olympus/acceptance/modules.md)，正式版合并各阶段并查核心安全、真实页面和恢复。每五个正式版全检。V0.52.0 已按发布次数全检，V0.52.1、V0.52.2 和 V0.52.3 均受共享通行与供电改动触发全检。V0.53.0 的八处工程分六批施工，每批均因风险触发全检，统一签发仅计一个正式版。V0.54.0 固定节点仍保留。公共系统、重大结构、里程碑或影响不明立即全检。按[规则](docs/olympus/acceptance/README.md)选测，复用须能追到[历史证据](docs/olympus/acceptance/history.md)。

## 按需查阅

- 查设定或接口时，只取 [DECISIONS.md](DECISIONS.md) 对应小节及所引资料。先复用既有模块和测试。
- 动工前核对 `git status -sb` 和 [建造原则](projects/astra/olympus/AGENTS.md)。大型布局先交可旋转三维方案，舰长确认后施工。
- [工程档案](docs/olympus/README.md) · [八阶段行动方针](docs/olympus/plan-218/README.md) · [历版计划](docs/olympus/roadmap.html) · [资产](docs/library/README.md) · [日志](docs/library/LOG.md) · [备份与交接维护](docs/library/RECOVERY.md#交接维护)
