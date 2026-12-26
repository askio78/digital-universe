# V0.48.0 · 盖亚与舰员生活及人机协作三维评审

档案 1.92　/　2026-12-26　/　[设计与边界](../../../../docs/olympus/crew-048.md) · [三维稿](https://askio78.github.io/digital-universe/docs/olympus/crew-048.html) · [原救援复算](../gaia-048/README.md)

仅评审，保留 1.91。引用 V0.47.0 的 cargoCell、myrmidon、face、arm、球轮、双足、四足、推进和换装台。沿用第一轮人体关节并增加挥手、工位与面貌细节。独立网页不读写存档。完整图册和总图以快照存入增量包。

在本提交仓库根目录执行，Node 24、锁文件内的 Three.js 与 esbuild，另需 Python 3。

```sh
(cd projects/astra && npm ci --ignore-scripts)
r=projects/astra/reviews/crew-048
node "$r/verify.mjs"
node "$r/build.mjs"
python3 -B projects/astra/olympus/acceptance/plan.py --json
(cd projects/astra/olympus && node --test --test-concurrency=3 arm.test.js backhaul.test.js ballDrive.test.js biped.test.js cargoCell.test.js crewWay.test.js face.test.js forgeRig.test.js jetDrive.test.js legDrive.test.js myrmidon.test.js passages.test.js pressure.test.js reaction.test.js shipWatch.test.js stockWalk.test.js workshop.test.js waterStation.test.js)
```

- [survey.json](survey.json) 由 verify.mjs 对照重算。只有设计数据变更才加 --record 更新。12 人主副岗、班次、睡眠、接班、住舱及现役往返均复核。A02 五人仅从 R01 大厅起算。切断共用门，六工位到两个集合站均无现役路。三档母港与 B1 直接复用 1.91 原证据。
- 五种工蚁逐台配置原模型，静立每 0.5 秒取样 27 次计算顶点包络。LC-01 正常、扣留各 937 点，退避三情景各 841 点。验证简化的矩形分隔、货物责任和断电负载，未验证自由路径、动态接触力、实际驻车、峰值电热或多人实装。
- 18 组关联测试。隔离 Chromium 复核 25 种视图、9 种窗口、旋转、缩放、时间轴、全员名册、故障提示、无 WebGL 回退、离线无外部自动请求和本地存储。未重跑无关全舰试验。
