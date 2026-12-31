# 07 号出口评审源码 · 2.21

[方案、测量口径和限制](../../../../docs/olympus/shaft-221/README.md)。基线 5069929，正式运行标签 v0.51.5 保持不动。请在本档案对应提交复建。使用 Node 24，在 projects/astra 按锁文件安装依赖，然后进入本目录。

```sh
node build.mjs
node verify.mjs
python3 -B browser.py
```

可给三个命令设置同一个绝对 OUT 目录，避免动到归档文件。浏览器测试需要 Python Playwright 和支持 WebGL 2 的 Chromium，可用 CHROMIUM 指定可执行文件。测试使用临时隔离页面，不会打开现役存档。

- build.mjs 按原始 GLB 摘要复用 2.14 提取器。轻量工作区可用 SHIP 指向同提交完整副本的 assets/olympus/Olympus-01.glb。可选 MESH 仅用于已校验的 2.19 提取缓存，交付时须无缓存重建比对。原医疗模型的 party 和 door 仅在打包内存中导出，无须改现役文件。
- model.js 定义两方向的连续动作和故障边界，geometry.js 组装母舰定位、局部剖切和人物。viewer.js 负责镜头、控制、标注及只读回放。未使用航次存储。
- verify.mjs 校对现役门位、医疗阶段、路径和六岗断路，在两个方向采样各轮次及包络，另测禁行、待援和清场条件。browser.py 覆盖双向时序、故障恢复、空间标红、视角与窄屏。人工截图另行保存。
- 校验时对照归档 index.html 和 checks.json。运行输入规划应保持 no-runtime-change。
