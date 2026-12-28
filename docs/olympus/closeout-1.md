# 母舰收尾第一阶段 · 四项安全修复与复验

**2026-12-28　/　V0.50.1　/　档案 2.00　/　程序复验完成，待舰长验收**

[双舱舱务](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/#zeus/plants) · [雅典娜直报](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/#athena) · [盖亚试住](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/#gaiaHome) · [步行至宙斯](https://askio78.github.io/digital-universe/assets/olympus/versions/v0.50.1/#walk/zeusCore) · [四页操作手册](https://askio78.github.io/digital-universe/assets/olympus/Olympus-V0501-Guide.pdf) · [40 页签计划表](https://askio78.github.io/digital-universe/docs/olympus/Olympus-V0501-Plan.xlsx)

[原始排查 1.99](https://askio78.github.io/digital-universe/docs/olympus/audit-199/) · [修复前 8fce506](https://github.com/askio78/digital-universe/tree/v0.50.0) · [施工前 dc81459](https://github.com/askio78/digital-universe/commit/dc81459677a22dbfa51005927b98225e638d91c4) · [历史验收](acceptance/history.md) · [恢复](../library/RECOVERY.md)

## 复验结论

| 编号 | V0.50.0 复现 | V0.50.1 修复 | 同工况复验 |
|---|---|---|---|
| [#01 双门受困](https://github.com/askio78/digital-universe/blob/aeda8ac9db5a967b855ab33ff72451282318d0f6/projects/astra/olympus/zeusBays.js) | Z1 与 Z2 分别停用后，人在舱内，60 舰秒过去仍显示 1,800 秒。 | 单口可绕行。两口都不可用时，根据实际在舱名单登记待援，按人数消耗独立氧。失电或关闭面板不清零。 | 两舱 × 两种顺序。1 人 60 秒后余 1,740 秒。2 人同样消耗 120 人秒，按 2 人计算还能维持 840 秒。 |
| [#02 危险交回](https://github.com/askio78/digital-universe/blob/aeda8ac9db5a967b855ab33ff72451282318d0f6/projects/astra/olympus/zeusRelief.js) | 主轴复通时有人余氧为零，警报未解除却可以交回调度。 | 人员需经可用前室撤出，自动登记清点回执。核实双舱状态、电热储备和告警，核账后方可交回。舰长始终能接管。 | 留舱、耗尽、低电、旧核账、失联及重复请求均被拦截。两舱分别返回主轴后重新核账，交回各成功一次。 |
| [#03 断水扩编](https://github.com/askio78/digital-universe/blob/aeda8ac9db5a967b855ab33ff72451282318d0f6/projects/astra/olympus/gaiaHome.js) | 水务已停供，仍能从 5 人扩至 8 人，再至 13 人。 | 试住和批准均检查水务。供给中断后旧结果作废。批准时按实时库存、回水和在途量重算下批九日需求。 | 两批断水均被拒。瞬间断合也使旧试住失效。60% 回水不足时不批满编，正常恢复后可依次入住。 |
| [#04 短缺停账](https://github.com/askio78/digital-universe/blob/aeda8ac9db5a967b855ab33ff72451282318d0f6/projects/astra/olympus/gaiaHome.js) | 断水 5 人组推进 175 小时，账只走到 172 小时，氧气和干粮停扣。 | 水、氧、干粮和固废余容逐项结算。只发可用量，缺口按千克累计。供给恢复后不追扣旧欠量。 | 小时、分钟和 301 秒步长均计满 175 小时。净水余 0 kg，缺 5.5 kg。氧余 81.375 kg，干粮余 69.75 kg。 |

## 舰长操作

1. **演练撤离**　从 L01 关闭快捷传送，步行至 Z 或 A 深处，按 Shift+Z 进入舱务。依次停用两个出口，观察独立余氧及雅典娜直报。人员占门时不能执行封闭。
2. **解除待援**　复通至少一口，收起指挥台。按导航从可用前室走回主轴，核对撤出回执。故障解除前不能靠快捷传送离开。独立氧不会因开门、撤出或切换视角而补满。
3. **交回调度**　复通其余故障，确认双舱正常、无重大告警。按 Shift+Z 进入调度，人工接管后点“核对实况”，再点“确认交回”。核账后若有变化，需要重新核对。
4. **检查扩编**　用能源面板断开水务，按 Shift+J 打开生活页。试住和扩编应被拒。恢复水务后重新试住，按 5 → 8 → 13 人分批批准。这个人数包含舰长。
5. **检查短缺**　在生活页核对水、氧、干粮与固废余容。当前短缺与累计缺口分开显示。模拟七日试住不会快进母舰，长期耗尽试验使用隔离副本。

## 联锁与计量

- **人员**　出口和路网使用同一隔离状态。按舰长及已在计算舱或其连接边的舰员位置清点。人员在前室或门扇动作中，拒绝改变隔离。双口或共轴封闭启动同一舱的独立供氧计时。单人预算 1,800 人秒。无人不扣，同舱两人同时扣两份。计时不依赖摄像机、指挥台或主电。雅典娜无电时保留现场提示，恢复后重新采样。
- **清点与权限**　待援事件和已撤出编号分开。开门仍留舱时不能结案。人员离开后记录清点回执，余氧不自动重置。核账包含名单、事件号、余氧、供电能力、气密与控制状态、在途工单和原账。可用电量除以保安功率，蓄热余量除以保安热负荷，两者取短值。低于 1,800 秒禁止交回。重大告警、旧核账和重复请求均不放行。人工接管与 X118 硬停保留。
- **扩编**　试住与批准均验生命母线、生活水务、消防、退路及人员状态。供给中断、断合、批次、回收率和隔离条件改变使旧预测失效。批准时从当时库存副本重新推进下批九日，包含待检时延。审批不修改现役库存，不增加虚构产出。
- **账目**　缺水、缺氧、缺粮及固废余容用尽分别记账。实际出库与未满足量合计为当期需求。仅实发水生成待回收量。24 小时后才可按供电与处理速率回收。恢复后不追扣已累计缺口。继续核对耗氧与干粮，缺氧影响个人供氧。旧版静稳交班档按守恒校验，缺少新字段的合格旧档按无短缺接入。发现篡改或短缺未解除时不签发正常交班。
- **范围**　独立待援氧采用原有舱内人秒预算。盖亚的全员生活配额仍按原编制单独核算。该模型尚无跨舱补氧管线及对外部救援时限的认证。盖亚试住通过只说明指定供给假设下的库存、轮值与路径成立。

## 六个施工检查点

| 序号 | 施工范围 | 提交 | 验证 |
|---|---|---|---|
| 1 | 双舱按实际通路清点、待援与余氧 | [063dadd](https://github.com/askio78/digital-universe/commit/063dadd3cccc28c6c3dddd4efe6f4a72d5805016) | 双口次序、单门绕行、占位、断电、双人耗氧 |
| 2 | 舰长交回的安全条件与防止重复执行 | [58bbcac](https://github.com/askio78/digital-universe/commit/58bbcac8e43a29e8c9e0297ea17f0e0ce0f0b4ae) | 在舱、耗尽、低电与重复交回均拒绝，撤出后再核账 |
| 3 | 分项消耗、短缺及旧存档兼容 | [b359d9c](https://github.com/askio78/digital-universe/commit/b359d9c701238fc46a4d91d0854f044534be381b) | 175 小时三步长、四种短缺、过期回水、旧档兼容 |
| 4 | 扩编双重核验、复电与失效处理 | [ad989ec](https://github.com/askio78/digital-universe/commit/ad989ec22649778710e06ad70230fed848afa538) | 两批停水、复电、60% 回水、正常入住 |
| 5 | 舰长台、生活页及页面联动 | [b1b6125](https://github.com/askio78/digital-universe/commit/b1b612569938c9749657054fd94d06e9b1af96cb) | 双舱关传送往返、离开面板、现场拦截和恢复 |
| 6 | 运行入口、导出标记与版本校验 | [aeda8ac](https://github.com/askio78/digital-universe/commit/aeda8ac9db5a967b855ab33ff72451282318d0f6) | 固定体验、导出标记、源码恢复和合并全检 |

## 如何复核

同版本分别做源码、控制器、隔离页面和正式成品检查。原 1.99 的取证脚本锁定故障版指纹，保留原件。只在独立副本把输入快照改为本版草稿，对比原控制器结果。133 个目的地、48 种配置共 6,384 项往返检查一致。检查两次导出，发布采用冻结帧 GLB，整舰 6,095 个节点、3,112 个网格。网格数据、节点变换及材质图像与 V0.50.0 对照相同。模型仅更新版本状态，未改结构。

**专项复验命令**　从仓库根目录执行。使用 Node 24、现有工程依赖、Python、Playwright 和 Chromium。浏览器专项在隔离源进行。脚本产生的个人进度不得导入现役。

```sh
cd projects/astra/olympus
node zeusBays.test.js
node zeusDispatch.test.js
node gaiaHome.test.js
node acceptance/medicalHandover.mjs
python3 -B acceptance/closeoutRelease.py
python3 -B acceptance/zeusRelease.py
```

**完整验收**　涉及公共安全联锁和库存，按[验收规则](acceptance/README.md)合并全检。选测包含全部 119 个源码测试文件、10 项浏览器运作与路网场景及 5 个几何和撤离命令，加测各期专项。验收记录与交付物指纹在发布提交之后独立登记。路网运行与目标机器 1080p 连走三轮性能是两项不同的验证。云端使用软件绘制，未据此判定目标显卡性能。

## 未签收范围

- **安全边界**　交回前按当前保安负荷计算可用电量和蓄热余量，取两者可维持时间中较短的一项。每舱至少 1,800 秒，并须恢复主电与冷却。该阈值沿用单人待援预算，只是调度保护条件。
- **尚待评审**　两舱仍共用主轴与上游设备。真实分段失压、外援补氧与接驳、独立线束与冷源、整舰配平和整柜转运仍属后续项目。
- **生活边界**　七日试住及九日余量按当前水电条件预测。七日燃料与水务联算属于后续阶段。不能把库存试算通过等同于连续七天的能源保障。
- **范围冻结**　保留 B1 原线、P-01、母港 C、上置双舷机库、12 名舰员与五型工蚁。其余 16 项和全舰签收尚未完成，地表、三艘子舰全面接通与远航继续暂停。

**返查入口**　[第二阶段问题](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f05) · [配平](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#f10) · [能源与生活联算](https://askio78.github.io/digital-universe/docs/olympus/audit-199/#week)。保留最初报告的编号与全部历史证据。
