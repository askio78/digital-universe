# V0.49.0 · 阿斯克勒庇俄斯医疗与轮值评审

[三维稿](https://askio78.github.io/digital-universe/docs/olympus/med-049.html) · [方案边界](../../../../docs/olympus/med-049.md) · [八页图册](../../../../docs/olympus/med-049.pdf) · [专项记录](survey.json)

档案 1.94，以 v0.48.0（ff8f5e0）为基线，未开工。评审页复用既有 Three.js 工具、总装、越廊支路和国际舰员模型，独立运行，不读取个人存档。运行目录和现役发布入口保持不变。

在本次评审提交的仓库根目录中使用 Node 24 和锁文件执行。

```sh
(cd projects/astra && npm ci --ignore-scripts)
r=projects/astra/reviews/med-049
node "$r/verify.mjs"
node "$r/build.mjs"
python3 -B projects/astra/olympus/acceptance/plan.py --json
(cd projects/astra/olympus && node --test --test-concurrency=3 escape.test.js gaia*.test.js crewWay.test.js hangarOps.test.js hangars.test.js hangarWorks.test.js locker.test.js loop.test.js passages.test.js pressure.test.js pressureRig.test.js rotation.test.js transfer.test.js shipWatch.test.js backhaul.test.js)
```

按 [增量验收规则](../../../../docs/olympus/acceptance/README.md)选取通行、机库、前环、盖亚、舱压、舰时与 B1 共 18 个测试文件。V0.48.0 的供电、母港、归档和全舰操作证据继续保留。评审不占正式版周期，V0.49.0 正式发布需全检。

- verify.mjs 对照静态快照，只有设计参数获准变化后才加 --record。以 passages 现役图建隔离副本，替换一条环廊步行边，分别禁用主梯、备用梯、两梯、R01 车和共桥。20 个机库起点两种工况双向，六岗封原门，12 间船员房、舰长房及预留房、两舷出入口、集合站均查连通性。未把路网连通等同于连续物理通行。
- 转弯每 0.1 度取样并对照几何极值。双门三工况共 3,603 个时点，另核七步拒绝、重试和重复签收、缺包、错腕带与两名候选的补休窗口。名义平台值取自 hangarCabin、rescueRig，未核真人动作、清场时间、压力流场、结构和环体配平。
- 视图以静止总装为参考，管线和标记放大。闸前弯道只演示队形，双人分次过闸及车体接力需另验。8 章 26 视图，桌面、窄屏、无 WebGL 图册回退和离线操作见同版校验报告。
