# 08 号下层避难 · 二级评审复算

基线 2fe2eac，运行版 v0.52.1。使用现役 three 和 esbuild，独立页不读写存档。查看[工程说明](../../../../docs/olympus/refuge-225/README.md)。

在仓库根执行。优先复用已核验的 projects/astra 依赖。缺少时在干净副本按该目录锁文件执行 npm ci。轻量工作区可设置 SHIP 指向完整副本同一提交的 Olympus-01.glb。独立复核时不设 MESH，直接提取原模型。可设置绝对路径 OUT 在其他目录生成结果。

```sh
node projects/astra/reviews/refuge-225/build.mjs
node projects/astra/reviews/refuge-225/verify.mjs
python3 -B projects/astra/reviews/refuge-225/browser.py
```

浏览器检查需 Python Playwright 和支持 WebGL 2 的 Chromium。可用 CHROMIUM 指定浏览器程序。通过拦截文档请求加载本地单文件，校验无额外网络资源请求。

- probe.mjs 从现役路网、升降、气密控制器及 05 演练独立取样。验证占用与停派、断电与隔离、双向通行、低储量拦截、耗尽信标及复通。
- measure.mjs 切实际模型三角面，独立求座间和轿厢净宽，核对碰撞边界。motion.js 复用 50 ms 升降采样并做连续插值。人员换座有单独的姿态段。
- verify.mjs 每 25 ms 复算人员位置、非换座段下层通行、井口门扇、轿厢同步、中心间距和名额。只检查预定路线。05 在途与空廊为两次独立试例。受援人员按上层交接核销，演练不能修改实际派工。
- browser.py 覆盖拖转、滚轮、视角、五种工况、联锁、人工开闸、净空试算和手机排版。构建及复算输出分别为 index.html、checks.json。
