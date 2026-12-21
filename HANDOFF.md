奥林匹斯号新对话交接单 | V0.36.0 快照

请先核对现有成果，等用户给出当前指令再施工。若 main 已更新，以最新源码、版本记录和用户决定为准。未读到的资料请明确说明，勿凭旧描述推断已实现。

仓库 https://github.com/askio78/digital-universe
本次核对基线 main 43c81e2。项目源码 projects/astra/olympus，建造原则见该目录 AGENTS.md。工程档案 docs/olympus/README.md，建造计划 roadmap.html 和命名册 naming.html 同目录。资产索引及开发日志见 docs/library/README.md 和 LOG.md。优先读当前版本段，按需追溯。
正视图 https://askio78.github.io/digital-universe/assets/olympus/harbour-loop.jpg
三维规划 https://askio78.github.io/digital-universe/assets/olympus/?v=0360#harbourLoop
双侧路线 https://askio78.github.io/digital-universe/assets/olympus/?v=0360#harbourPath
D 挂架 https://askio78.github.io/digital-universe/assets/olympus/?v=0360#harbourDrive

星渊号是技术原型。奥林匹斯号是 680 米级深空潜航母舰，长期目标为自足跨星系探索。赫菲斯托斯工坊用于模块改装。工业风、结构优先、视觉克制，先验证空间与交互再细化材质。中文折叠界面，桌面优先，按 4 GB 显存留余量。控制额度消耗，复用已有模型。
已运行的 D01、信使号、工蚁、资源采集加工与 R02 仓储配送链应保持。重力环持续旋转，任务进行时船员可独立活动。扩建先做同坐标系三维规划，后续实际建造要无缝连通。区分模型、动作演示、可步行区域和真实运行系统。

当前停在母港评审。总体 B 为上置双舷小艇机库，暂作基准。舰腹另有 A 至 D 四案，用户要求只挂百米级大型子舰。当前重点 C，尚未收到用户对 V0.36.0 轮廓的最终确认。
用户原始舰尾草图
        奥林匹斯号
      ═══════╤═══════
        ╭────┴────╮
       ╱           ╲
     [╲]           [╱]
        ╲         ╱
          ╲     ╱
           [━━]
一座中空母港，双肩斜挂，两条下斜通廊在底部中央舰汇合。保持中间留空。三座独立坞壳和中央吊柱是已纠正的误读。当前参数为中央 120 米、侧舰 105 和 110 米，侧倾 30°，中央低 46 米，最低点超出重力环下缘约 15 米。D 的可变角度折臂单独演示，与 C 尚未合并。相关源码为 harbour.js、harbourModel.js、harbourPlan.js、harbour.test.js。
待评审轮廓、下缘净空、承力、喷流、接驳与下挂 K1 迁移。新母港登舰路径是示意，不能实际步行。哈迪斯选址需结合母港，波塞冬管网仍属规划。不要把建议写成用户定案。
后续按用户指令推进。每次交付核实实际画面和交互，列明未完成项。用户长期偏好提供 GitHub Pages 网页并同步 GitHub 和 Google Drive，操作前确认当前环境有相应权限，按原目录归档，不在公开库写入个人资料。
