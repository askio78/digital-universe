# 06 号独立评审复算

[评审说明](../../../../docs/olympus/lift-227/README.md) · [V0.52.2 基线补充](https://github.com/askio78/digital-universe/commit/3ba188609fb0b9e50835c6a74170fbb41432957b)

在工程根目录使用既有 Node 环境和 projects/astra 锁定依赖。推荐 OUT 指向新空目录，避免改写评审快照。轻量树缺少母舰文件时以 SHIP 指向同基线完整副本的 assets/olympus/Olympus-01.glb。MESH 只供构建时复用已核对的提取缓存，独立复现时不设置。

```sh
export OUT="$(mktemp -d)"
node projects/astra/reviews/lift-227/build.mjs
node projects/astra/reviews/lift-227/verify.mjs
cmp "$OUT/index.html" docs/olympus/lift-227/index.html
cmp "$OUT/checks.json" docs/olympus/lift-227/checks.json
python3 -B projects/astra/reviews/lift-227/browser.py "$OUT/index.html"
node --test --test-concurrency=2 projects/astra/olympus/{medical*,hangar*,bypass*}.test.js
```

浏览器检查用 Python Playwright 和可用 WebGL 2 的 Chromium，可由 CHROMIUM 选择本地可执行文件。测试以本地内容响应文档请求，禁止子请求。

- measure.mjs 在原 crewModel 固定门座、轿厢和两层外门的模型截面裁切三角面。母舰定位图复用 2.14 提取器，禁止用于净空判定。
- probe.mjs 在隔离实例运行 crewAccess、planCarry、convoy、医疗接收与 05。G04 从 05 在途实例传递派工占用，R01 以禁边注入，保留实测允许预约但门未闭锁的反例。
- motion.js 的桥头换握、分人送车、待避、辅助制停与解困为候选时序。verify.mjs 抽样复算肩部与刚性床身、门座及候位间距，核零余量、双向、断路锁止与两次人工停点。scene.js 读取同一时序。页面不写现役存档。
