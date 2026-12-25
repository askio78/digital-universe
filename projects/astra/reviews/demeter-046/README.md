# V0.46.0 得墨忒耳独立评审 · 档案 1.86

[方案与尺寸](../../../../docs/olympus/demeter-046.md) · [独立三维](https://askio78.github.io/digital-universe/docs/olympus/demeter-046.html#mill) · [复算结果](clearances.json)

从本评审提交或 V0.45.0 完整包叠加 1.86 增量恢复。进入 `projects/astra`，按锁文件安装依赖后执行下列命令。

```sh
node reviews/demeter-046/verify.mjs
node reviews/demeter-046/build.mjs
python3 -B reviews/demeter-046/access.py
python3 -B olympus/acceptance/plan.py --json
```

- `verify.mjs` 核对演练样例、成对货位、拒收与重放、10 组双向路径、固定包络和 S04 两条拟用路径。只有主动指定 `--write` 才更新复算文件。未验证承载和动态防碰。
- `access.py` 依赖 Python Playwright 与 Chromium。只在内存装配原探针，关闭传送，走 20 个到达点。它复核现役通道，不能证明未施工的设施已经通行。
- `build.mjs` 只输出独立 HTML，读取随包总图作为加载封面。引用以往评审的绘图工具、生活预留和真实机械演练，在隔离页面运行。图册及总图取自相同镜头，按章节和模式哈希直达。不得将评审脚本接入实采。
- 本次另在 `olympus` 目录用 `node --test` 运行 quarantine、refining、cargoCell、hangarCargo、keel、warehouse、ringFreight、receiving、stockWalk、flowJobs、flowLedger、dispatch 对应的 12 个 `.test.js` 文件。

按项目许可保留既有模型、原型与 Three.js 授权文字。
