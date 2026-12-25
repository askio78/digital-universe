# 波塞冬 · 固定试验管三维评审源稿

档案 1.81。基线为现役 V0.43.0 和档案 1.80。只有独立页面、几何候选和静态推演，未接入运行版。复用项目锁定的 Three.js、同仓库模型与哈迪斯评审组件。HTML 内含许可与本轮渲染的四视图。源代码及原创画面沿用仓库许可。

[布置说明](../../../../docs/olympus/poseidon-044.md) · [独立网页](../../../../docs/olympus/poseidon-044.html) · [复算结果](clearances.json)

## 重建与核对

在本次评审提交的独立副本执行。依赖 Node 24、项目锁文件、Python 3、NumPy、C++17 编译器。已有依赖可略过首行。保留同版 JPG 以便构建内嵌封面。

```bash
(cd projects/astra && npm ci)
node projects/astra/reviews/poseidon-044/verify.mjs
python3 -B projects/astra/reviews/poseidon-044/audit.py
node projects/astra/reviews/poseidon-044/build.mjs
sha256sum -c SHA256SUMS --quiet
```

- plan.js 读取现役 poseidon、crossLine 和上一轮保留的 takeoff。直接取 passages、pathsTo、worldPoint 得到 7 组路线及反向可达性。计程沿用原图边权，楼梯、换乘、环面相位与实际耗时另验。单井停用只在本地路网副本删除相应下站。双井停用的断路检查不代替现役撤离矩阵。
- verify.mjs 核对管段与箱轨长度、B1 时序和座数、两种水路编号、路线连通性、占位与 7 个静态记账情景。它不能证明设备实际运转或库存状态机正确。
- audit.py 在临时目录调用上一轮 survey.mjs --live 与 clearance.cpp。复用现役舱体、HAD-01、B1、主轴和母港三档三角面。上一轮导出的 pipe 仅为 X02 支段，试验主线在本轮另算。管路以各直段外扩半宽的矩形并集估计，盲板含断口整体占位。feed、receiver、valve 含向下抽换的完整直线扫掠框。old 仅供比较。1.30 米检修参考宽度单列，不作设备外径。
- fit 含原定 M02 穿舱首段，至 G01 组为 0。allFree 仅排除首段，仍包含弯头。HAD-01 清洁侧和封帽端预留有意交接。L03 以规划体估算。B1 数字引用现役静态表面，另以规划箱轨核对。grey 为废水预处理，clean 为再生水出口，二者只计端部预留体。机库直出、冷移、双环与 K1 沿用哈迪斯评审核对范围。完整包容、运动、密封、支座、动力学和人体操作均未验证。参数修改后，仅在新方案副本中用 --record 重算并审阅差异。
- scene.js 按视图裁切现役模型副本，rig.js 仅绘制干态样件。穿透线、标签、开口和细部为定位示意。视角与图层只保存在当前页面。未调用运行版入口、传送、作业时钟或存档写入。可从 #branch、#line/section、#station/space、#station/pull、#neck、#walk/backup、#crew/home、#safety/block 和 #ship/all 直达。
