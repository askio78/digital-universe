# 全舰通行评审 · 2.19

[阅读与专项复算](../../../../docs/olympus/transit-219/README.md)。基线 6f433f4，运行标签 v0.51.4。在同一提交的 projects/astra 按锁文件 npm ci，进入此目录执行下面的命令。

```sh
node build.mjs
node verify.mjs
```

可为两条命令设置同一绝对 OUT 目录，避免覆盖归档页。使用 Node 24、Three 0.180.0、esbuild 0.25.11，读取当版 assets/olympus/Olympus-01.glb。构建保留许可。复用 ../holo-214/extract.mjs，禁止从已简化模型反算实船净空。复算使用同提交现役数据，未来版本应从本次归档重放。页面与检查不导入航次状态。原始截图单独保留。
