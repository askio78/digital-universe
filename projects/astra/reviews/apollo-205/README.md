# 阿波罗舰尾第二轮比选 · 档案 2.05

[布局、假设和边界](../../../../docs/olympus/apollo-205/README.md)。仅独立展示，运行版保持 V0.50.2。复用同一提交中的 2.04 对照稿、现役机电层、舰壳、B1 和热控公式。

在 projects/astra 依照锁文件执行 npm ci 后，保留输出目录下的 poster.jpg，在本目录运行

```sh
node build.mjs
node verify.mjs > /tmp/apollo-205-check.json
cmp /tmp/apollo-205-check.json ../../../../docs/olympus/apollo-205/verification.json
```

三维页内嵌资源和许可。启用 WebGL 2 可旋转查看。离线时外部链接需另行打开。复算只读现役 GLB、占位和通路，不加载存档。原版模块和船体均未写入。
