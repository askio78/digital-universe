# 阿波罗总体三维评审 · 档案 2.04

仅供独立展示。无现役接线、存档写入或新运行版本。[图册、数据与评审边界](../../../../docs/olympus/apollo-204/README.md)

在同一提交的 projects/astra 按锁文件 npm ci，保留档案中的 poster.jpg。随后在本目录执行

```sh
node build.mjs
node verify.mjs > /tmp/apollo-204-check.json
cmp /tmp/apollo-204-check.json ../../../../docs/olympus/apollo-204/verification.json
```

独立 index.html 内嵌许可、评审几何及加载总图。可离线浏览，外部档案链接需联网。采用现役机电层、人员、B1 路径、全舰外形和 2.03 负荷。survey.mjs 仅在 Node 复核时读取现役 GLB 几何。核对静态穿壳、折线运动、候选通行拓扑和能量守恒。核算未启动运行系统，不能作实体承力、密封、散热或通行验收。
