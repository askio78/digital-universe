# 奥林匹斯号 · 施工验收默认步骤

适用于获准施工的工程。新会话读 [HANDOFF](../../../HANDOFF.md) 与 [CURRENT](../../../CURRENT.md) 后直接执行。讨论只查所需资料，二级评审按方案做专项与评审备份。仍须舰长确认方案才能施工。

[选测规则](README.md) · [模块表](modules.md) · [建造原则](../../../projects/astra/olympus/AGENTS.md) · [备份与恢复](../../library/RECOVERY.md#三个执行等级)

## 一次施工怎样执行

1. 核对 `main`、工作区、上次合格版本、备份和风险。先用轻量工作区。按本轮修改给新增功能、直接接口和故障退路规定可验证的结果。新模块要补齐依赖表、源码测试和专项命令。
2. 由 [run.py](../../../projects/astra/olympus/acceptance/run.py) 直接调用原 [plan.py](../../../projects/astra/olympus/acceptance/plan.py)。先预览 `plan` 和 `groups`。核对风险、相邻空间、动态引用、额外工况及 `review`。用 `--include` 追加模块，必要时加 `--risk`。不得用参数缩小范围。
3. 每次先跑 `local` 中的直接测试、量测与保护检查，再跑 `feature` 中的实际功能专项。自动匹配变更文件、模块和专项名称。**核对关键专项确实前置**，遗漏时用可重复的 `--focus 任务名` 补到优先组。只能前置已选项。新专项先登记，未纳入工具的现场要求单独实测。失败即停，保留日志，修复后重新选测。
4. 候选稳定后，在完整副本执行相应范围。每个正式版都用 `--release` 从上一合格运行版汇总。一次调用自动排完前置和回归，同一任务只执行一次。仅在迭代排错时用 `--early-only`。当前置与回归能连续完成时，直接跑完整命令，避免先单跑再重复。
5. 核对输出与原计划逐项一致，补做本次现场、实页、安全、旧档、交接与恢复检查。计时和实测证据随日志归档。缺项、失败、未判定或恢复失败时暂停发布，保留原版。

## 仓库根目录命令

使用项目锁定依赖、Node 24、Python 3.9 以上。浏览器项目需 Python Playwright、Chromium 与 WebGL 2。下例的 `RUN` 是本次专用的仓库外目录，跨工作树沿用同一绝对路径。记录目录与缓存均不得提交。

```bash
T=projects/astra/olympus/acceptance
RUN=$(mktemp -d)
python3 -B "$T/run.py" --out "$RUN" --mark start
python3 -B "$T/run.py"
```

不带 `--out` 仅打印计划。带 `--out` 才执行。按实际模块选参数。下面以 05 的 G01 为例，改造期间先在轻量工作区复算和复测实页。若候选源码已改，先在自己的施工副本按原流程重建对应页面。

```bash
python3 -B "$T/run.py" --include G01 --focus bypassRelease
python3 -B "$T/run.py" --include G01 --focus bypassRelease --early-only --out "$RUN"
```

正式验收前先核体检、构建、固定入口与全量资源。切到完整候选副本，令 `VERSION` 为本次获准的实际目标版本号，含前缀 v。令 `FOCUS` 为本次已选的关键任务名，多个任务可重复传入 `--focus`。下例仅适用于共享系统改动，优先项和风险随本次工程调整。预览与实跑参数保持一致。

```bash
python3 -B "$T/run.py" --out "$RUN" --mark candidate
python3 -B "$T/run.py" --release "${VERSION:?}" --risk shared --focus "${FOCUS:?}"
python3 -B "$T/run.py" --release "${VERSION:?}" --risk shared --focus "${FOCUS:?}" --out "$RUN"
```

在实际开始备份、完成回读和恢复、全部收尾时分别执行对应一行。允许在不改候选的前提下并行准备归档。不得用计时点代替备份完成的证明。

```bash
python3 -B "$T/run.py" --out "$RUN" --mark backup-start
python3 -B "$T/run.py" --out "$RUN" --mark backup-end
python3 -B "$T/run.py" --out "$RUN" --mark finish
```

## 如何判断结果

- 每次调用产生独立的 `run-*` 子目录，含原选测 `plan.json`、每条命令的日志及 `report.json`。正式版另存原始 `pending.json`。计时文件 `timing.json` 记录开工至候选、各轮验收、备份与恢复、总历时。按实际时间区间比较，不叠加并行时长。
- `early-only` 只覆盖优先组，`tools-only` 只检查工具。运行输入不变时用 `python3 -B "$T/run.py" --out "$RUN"` 做工具自检，另核文档、备份及受工具改动影响的实际专项。记录中的 `notRun` 列出未启动项目，`cancelled` 标明因失败停止的并发任务。
- `commands-complete` 只说明所选命令执行完且日志一致。正式版出现 `needs-review` 时须逐项补验或按原规则记录复用依据。无报告、`incomplete`、命令失败或候选变化均不可签发。执行器不推送、不改历史记录、不自动批准。按[验收留档](history.md#后续怎样留档)另核本版证据。
- `--jobs 1` 可降为串行。执行器按 CPU、内存和历史时长安排独立任务，最多四个并发、两个浏览器任务。每项单独进程、日志及临时目录。全检保留一整次 `walk.py --operations`，各浏览器仍使用隔离存档。05、07 的几何检查入选后加测相应故障专项。
- 缓存依次采用 `--cache`、npm 缓存环境变量、可写的 `~/.npm`。主目录只读且未指定时，自动使用工作树同级的 `.olympus-npm`。在空目录按锁文件执行 `npm ci --ignore-scripts`，优先使用本地下载，`--offline` 可禁止 npm 联网。只有清单、锁文件、Node、npm、平台和已安装依赖内容均一致才复用。存在不符的依赖时保留现场，在干净副本重装。涉及浏览器时在临时目录重新构建并比对实页，所有测试仍须实跑。

## 保持原有边界

施工检查点 `--since` 仅能指向已核验的有效祖先，不能与正式版合用。假设路径仅供原选测器预演。每五个正式版、固定节点及公共系统、重大结构、重要里程碑、影响不明等条件仍触发全检。V0.54.0 固定节点保留。提前全检和本次工具修订均不改变周期。

按[正式版核心安全](README.md#正式版核心安全)逐项核无传送实体往返、新增路线与退路、舰时、离岗、联锁、供能、库存、几何及真实页面等。执行器之外的项目仍须完成。原 GitHub 运行标签、主入口与固定页验真、00／03／08 独享追加、完整工程包、六阶段源码、逐件回读、SHA-256 和双端空目录恢复复测全部保留。恢复均按锁文件独立安装，不用已展开的工作树或试跑结果替代。
