# GAIA · V0.48.0 独立三维评审

[设计、六工位路线和名册](../../../../docs/olympus/gaia-048.md) · [交互稿](https://askio78.github.io/digital-universe/docs/olympus/gaia-048.html#rescue) · [依据](../../../../docs/olympus/acceptance/history/v0.47.0.json)

基于 v0.47.0（f8fefab），2026-12-26，档案 1.91。只读现役几何与通行图，不创建运行版、舰员控制器或存档。离线网页内嵌渲染器、模型与总图，外部文档链接另需联网。选择 1–8 页，鼠标拖转、滚轮缩放、R 复位。各页按钮切换比较方案。舰员页按舰时查看岗位，盖亚页可切换回收率。

## 重建

在本提交的 projects/astra 下用锁文件安装依赖。在仓库根目录执行以下命令，模型复算使用 Node 24、Python 3、NumPy 与 C++17，实走另需 Playwright 和 Chromium。

```sh
(cd projects/astra && npm ci --ignore-scripts)
r=projects/astra/reviews/gaia-048
node "$r/verify.mjs"
python3 -B "$r/mesh.py"
python3 -B "$r/access.py"
node "$r/build.mjs"
python3 -B projects/astra/olympus/acceptance/plan.py --json
```

- [mesh.py](mesh.py) 复用 hades-043 的现役采样和三角形最近距离算法。以十个候选棱柱比对 11 组网格。[mesh.json](mesh.json) 中 G01 组含原工坊几何，两舱入口和主轴接入三处刻意接触。抽取范围不含全舰全部运动部件，HR 分组和主梯包络不可混用。
- [verify.mjs](verify.mjs) 在三档母港弧高复核 346 项装配包络、预留区、床位、班次、往返、容量和待援。`--record` 仅在改审时重写对应 JSON，日常复算只比对。把 [survey.json](survey.json) 的 `byDesign` 按方案分别读。`cases` 用于比较候选支路，不能把后门与越廊桥同时计入。`egress` 拼接现役工位路线与新廊中心线。`headcount` 和 `stalled` 是推演，未计闸井队列、供能、待援气量和伤员连续转运。
- [access.py](access.py) 在隔离浏览器复用现役的 walk 和 probe，实走 A01、P01、S01、M02、O2、LC-01、B1、E02、R02、两站等 20 个停靠点。离开监护位后检查三板扫描完成。没有操作用户存档。
- 关联测试在 projects/astra/olympus 执行 `node --test --test-concurrency=3 crewWay.test.js flowPlant.test.js forgeSpec.test.js forgeRig.test.js forgePlant.test.js jumpPads.test.js loop.test.js passages.test.js powerLink.test.js pressure.test.js pressureRig.test.js rotation.test.js shipWatch.test.js stockWalk.test.js transfer.test.js backhaul.test.js`。16 组通过。评审网页 8 页 26 种状态，9 种窗口，旋转、切页、键盘、播放、明细、禁用 WebGL 回退、无外部自动请求和无存储通过。
- [build.mjs](build.mjs) 用既有工具与 Three.js 打包。图册和总图来自本次渲染快照，增量包已保留。图示的人员与分流路线尚无物理控制器。改动共享路网、库存、舱压、时钟与结构时重新定级，不沿用本评审结论代替实装验收。
