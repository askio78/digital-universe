# 奥林匹斯号 · 工程瘦身与架构整理

**工程档案 2.20　｜　V0.51.5 维护专项　｜　分六批复核**

本次只整理现役工程。舰长同意 [2.19 的 B 方案](transit-219/README.md)，第 03 阶段须等舰长复验后再施工。自动诊断仍在待办中。[八阶段行动方针](plan-218/README.md)、D++、主推与装甲告警、母港配装、货运和库存保持原议定范围。

## 01　冻结工程和运行行为

从 [2.19](https://github.com/askio78/digital-universe/commit/e34c12184f4687204442ae15928790a3131b139e) 建立独立工作树。回退到 [v0.51.4](https://github.com/askio78/digital-universe/tree/v0.51.4) 可取运行源码与固定体验，工程资料需保留随后三份增量。

- 对比私有备份 9 卷及 3 份增量与此前回读件的大小和 SHA-256。空目录恢复后，1,176 个工程文件及上次全检的 413 个输入与基线逐件相同。锁文件离线重建与固定网页逐字节相同。全仓库 726 项校验通过。
- 以 [运行入口](../../projects/astra/olympus/view.js) 的静态相对引用为口径，基线有 274 个模块、971 条依赖，13 个历史目录内有 30 个运行输入。主入口 2,080 行，直接依赖 108 个本地模块。通行、医疗与前轴之间有一个包含 8 个模块的循环引用组。
- [路网契约](../../projects/astra/olympus/acceptance/topology.mjs) 固定三档弧底、16 个泊位的站点、坐标、路段、代价和每个目的地的下一跳，核对 914,112 个有序起终组合及 6,624 组圆台往返。[2.19 专项](transit-219/checks.json) 另核 80 组医疗路线、故障、避难与绕行。静态计算与真实浏览器通行分列。
- 每批验收后保留独立提交和源码 ZIP。中间批次用于复算，旧正式版始终保留。还原时在空目录复验，禁止覆盖个人存档。

## 02　日常工作区和完整档案并存

[工作区工具](../../projects/astra/workspace.py) 只从已提交的 HEAD 建立额外的 Git 工作树。默认预览，无需网络服务。首次使用前请准备完整本地仓库、Git 2.39 以上和 Python 3.9 以上，选择不存在的同级目录。开发分支名称自定。

```sh
python3 -B projects/astra/workspace.py
python3 -B projects/astra/workspace.py --create ../olympus-dev
cd ../olympus-dev
git switch -c my-olympus-work
(cd projects/astra && npm ci --ignore-scripts && node build-olympus.mjs)
git sparse-checkout add '/assets/olympus/versions/v0.51.4/index.html'
git sparse-checkout disable
```

前四行准备独立开发副本，第五行重建。最后两行按需执行，分别取回指定文件和展开全部资料。创建时也可加 `--include assets/olympus/Olympus-01.glb`。保留源工作区未提交内容，所有工作树共享 Git 对象和引用，依赖单独安装。新工作树起初处于分离 HEAD，开发前建立分支。

日常展开全部星渊与母舰源码、评审源件、工具、现役单页、交接、工程说明、验收依据和 2.19 路网数据。旧版网页、大型模型、图册、表格等按需取回。现场链接、导出模型对比、完整校验与正式发布在全量工作树执行，不以缺件副本代替。目录、分支、Git 历史及备份均不自动清理。

首轮以第 01 批提交实建。入口逐字节相同，134 个源码测试文件、13 项选测工具测试与路网契约通过。另用合成仓库核对目标保护、脏工作区、路径约束和撤销。取回固定页并恢复全量后，工作区干净，校验表通过。
