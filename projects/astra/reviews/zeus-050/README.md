# V0.50.0 · 宙斯与雅典娜布局评审

[可旋转评审](https://askio78.github.io/digital-universe/docs/olympus/zeus-050.html#split) · [设计依据与接口表](../../../../docs/olympus/zeus-050.md) · [八页图册](../../../../docs/olympus/zeus-050.pdf) · [静态与路网数据](survey.json) · [母舰收尾](../../../../docs/olympus/mother-audit.md)

档案 1.97。以 [V0.49.0](https://github.com/askio78/digital-universe/tree/v0.49.0) 和 [1.96 职责定案](https://github.com/askio78/digital-universe/commit/9398443a598e12f82a76d4e654e7cbb22c50afa4) 为基础。第 1 段为接口清点与离线判例，第 2 段待审。没有修改运行模块，未安装新硬件或授权自动控制。

## 复算

在本档案提交下使用 Node 24 与已有依赖。新环境先按 projects/astra 锁文件执行 `npm ci --ignore-scripts`。

```sh
r=projects/astra/reviews/zeus-050
node "$r/verify.mjs"
node "$r/motion.test.mjs"
node "$r/build.mjs"
python3 -B projects/astra/olympus/acceptance/plan.py --json
(cd projects/astra/olympus && node --test --test-concurrency=3 lift.test.js passages.test.js pressure.test.js pressureRig.test.js powerLink.test.js prometheus.test.js shipWatch.test.js gaiaCrew.test.js gaiaAnts.test.js medicalWatch.test.js medicalIsolation.test.js forgeLedger.test.js forgePlant.test.js backhaul.test.js berthControl.test.js)
```

- [接口](interfaces.js)按依赖表逐组索引。`verify.mjs` 交叉检查来源、职权和可达性。每次复制现役路网，在 ax100 至 ax161 之间分段加入试排通道。关闭主井或某一前室，重新寻路。两井停运或 BR 关闭时无法从桥席通过。主轴整段失压时不主张两出口相互独立。`cost` 含换乘权重，不当作实走时间和几何距离。
- [几何](envelopes.mjs)复用既有总装、轴廊、舰桥及现役几何数据。以世界坐标逐三角面相交核查候选盒，结果不含材料和壳内隐蔽布线。四个主轴开口的相交是**待改壁板**。外置方案抽查一条代表接管。零命中只表示未触及已采样表面，不作强度、内部体积或真空密封证明。
- [运动](motion.test.mjs)读取评审场景使用的活动网格。两组滑轨各取 111 个位置，校验两级行程与留量。四座前室按相同步序各采 1,401 帧，复核门袋、通行时门叶间距与关门互锁。门叶打开约 1.633 m，门框按 1.60 m 通行核算。整柜吊装、气密压差实测和共因救援留待下阶段验证。
- [电热与判例](design.js)中的热量、电池、支点、柜位是模拟假设。主电请求由现役 `demands()` 与设计增量相加，未改变优先级和分配。离线判例只返回文字结果，不能下发命令。权限审查须在真实接口接入后重新全检。
- [离线三维页](viewer.js)复用现役 Three.js 舰桥、总装、人物、前轮评审的几何工具和主题，使用本目录新增的结构、门叶、布置和演示分镜。[构建](build.mjs)内嵌已有许可与封面。JPG 与 PDF 为本次模型的 Chromium 截图与排版，无新外部素材。对公开页面检查 25 个状态、9 种视口、旋转、缩放、滑杆、复位、隐藏面板、权限拒绝与 WebGL 2 故障提示。检查浏览器无运行存档读写。
- [旧全检](../../../../docs/olympus/acceptance/history/v0.49.0.json)保留。此次第 2 级评审按接口取 15 份关联测试，不计正式版周期。V0.50.0 实装变更公共调度和跨区安全时按规则执行全检。完工后单独排查母舰，未经舰长确认不继续后续计划。
