# 2.06 · 全舰空间与多层舰首独立评审

[说明与取数](../../../../docs/olympus/space-206/README.md) · [八阶段计划](../../../../docs/olympus/space-206/README.md#八阶段升级计划)。V0.50.2 源码和存档保持不变。

在 projects/astra 依锁文件 npm ci，保留已归档的 poster.jpg。进入本目录运行

```sh
node build.mjs
node verify.mjs | cmp - ../../../../docs/olympus/space-206/verification.json
```

三维 HTML 内嵌 three、模型、资源与许可，支持 WebGL 2。按数字 1–8、F2、R 或使用界面。断网可看三维，资料链接需要联网。图册与工作表单独归档。

复用 2.05 控件与整舰模型、既有舰员和舰桥。survey.mjs 源于 2.04 几何读取器，取消了只取舰尾的筛选。verify.mjs 核对 GLB、登记占位、房间与预留、在岗人数、分批消耗、图往返和现役 L01 缺陷。最后一项断言当前缺陷能复现，未来修复应另建通过性测试。只在独立副本按原始基线重放。
