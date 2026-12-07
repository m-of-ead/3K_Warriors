# 项目交接

## 长期开发目标（进入开发前必读）

先读 [Development Objective](DEVELOPMENT-OBJECTIVE.md) 与 [叙事导演工作区](docs/narrative/README.md)，从 [进度台账](docs/narrative/status.md) 识别实际未完成事项。第一章黄巾初战的 [V3 导演脚本](docs/narrative/chapter-01-yellow-turban.md) 是当前优先叙事质量样板：[Phase 01–08](docs/narrative/execution-plan.md) 依次实施与验收，阶段内持续推进且保留真实证据。正式战斗关卡必须关联六将经历并有具名敌将；历史与文学分开。不可仅交文档或占位演出即判完成；不可覆盖并行开发。原有可玩基线、历史考据及 A–F 验收继续适用。

项目目标见用户《Warriors of the Three Kingdoms》简报。指定远端 m-of-ead/3K_Warriors。开发版始终保留可玩入口与静态包。正式完成须逐项满足 [A–F](docs/qa/README.md)。默认入口为十一章历史主线，详见[战役与装备](docs/chronicle.md)。chronicle.v1 保存招募与通关进度，chronicle-entry.v1 保存本次章节起点。九关原型与三章别传只供旧档续玩，分别使用 journey 和 save。优先读 [原版规范](docs/original-game-specification.md)、[美术规范](docs/modern-art-direction.md) 和 [人物研究](docs/roles/profiles.md)。新历史战役简报以及用户关于专属兵器、角色比例、受击掉装和保留战场画风的修订优先。

## 角色标定

先读 [行军及校阅](docs/march.md)和[名册](docs/roles/README.md)。渲染保持统一图集密度，人物按面腰、马匹按臀至肩峰标定。更换图集时复核标点并重跑尺寸表、镜头测量和战斗测试。

## 恢复顺序

1. 检查 `git status`、[研究记录](docs/research/README.md)、[设计](docs/design.md)、[验收](docs/qa/README.md)。原作测量、推断与独立调参保持区分。不得发布商业代码、ROM、图像、声音、录屏或存档。
2. 先跑 `node --test tests/*.test.js`。修改数据后运行 `node tools/spec.cjs`，资产变化用 `python3 tools/art.py` 重建图集。代码变化运行 `python3 tools/build.py`，对解包后的 ZIP 跑 `node tests/browser.cjs`，macOS 可加 `bash tests/ios/run.sh`。比较 browser.json、ios.json 与 dist/inventory.json 中的包摘要。
3. 下一轮优先获得可合法逐帧观测的同版基准，校准步战速度、空击时长及命中停顿。浏览器既有样本能验证骑乘相对位移。录像采样不能证明内部原生帧。保留同场景、同角色、同尺度的私有对照，仓库只收数值。
4. 美术先补齐关羽动作过渡、投摔双方配合、跨鞍与转身动画，再做同场景 3D 预渲染与实时路线对照。先做玩家评审，重点评审十一章难度、失械后夺回专兵的机会、纵深贴地和动作衔接。
5. 真机回归需 Safari 主屏、Android Chrome、MakeTap 安装环境、蓝牙手柄。长期跑帧耗时、触控延迟、峰值内存和温升。最终发布前审查商标、生成资产相似性与分发授权。

## 资源

运行包完全本地。art/*.webp 是可恢复母版，PNG 初稿只在初始工作区。私有实验图像在系统临时目录，可能被清理，复现方法见 tools/capture.cjs 和 tools/measure.py。REA 版本与隔离安装方法见研究记录。没有常驻自动任务。

## 历史参考库（角色设计前必读）
[汉末三国历史与角色设计参考库](references/historical-reference/README.md) 提供独立人物卡、装备、服装甲胄、兵器、马匹马具、史料分级及原创招式建议。先读对应人物卡与来源，再对照现行角色标定。研究提案不得自行替代已实现玩法；史实、文学、原创与未知分开；图片授权不明仅链接。

## 历史年表、地图与关卡叙事
新增关卡前先读 [刘备集团成长叙事](references/historical-reference/world/campaign.md)、[全史年表](references/historical-reference/world/timeline.md) 与 [地点库](references/historical-reference/world/places.md)。史实和文学分层；现有11章保留，M节点为提案，角色出场、地名、时代装备按年表核验。

## 图像参考库（角色、兵器、甲胄、马匹、场景设计前必读）
[Historical Visual Atlas](references/historical-reference/visual-atlas/README.md) 有实际原始图像的可浏览链接、VR ID、图权与适用角色/镜头；[首章图像矩阵](references/historical-reference/visual-atlas/chapter-01.md) 指定每段导演参考。优先执行 `python3 references/historical-reference/visual-atlas/materialize.py` 并 `--verify`，将合法可复制的实图、manifest、LOCAL-GALLERY 提交；若网络失败明确标记，不以链接索引冒充已下载图片。只用已确认授权图片，未知许可仅链接，CC BY-SA 单独保留署名/许可；D 类后世形象不可作汉末实证。正式艺术设计须登记所用 VR ID 和具体观察，不直接照搬图片进游戏。


### 考古图版 v1.1 与动态漫画序幕
新增 [真实考古图版](references/historical-reference/visual-atlas/archaeology-v1.1.md) 和 [首章镜头图像矩阵](references/historical-reference/visual-atlas/chapter-01.md)。优先实际看图，使用VR ID与具体观察；目录线索/图片不可下载状态须明示。用户已确认历史序幕用现有美术风格的动态漫画与旁白/音乐/音效，不做写实3D视频。实时战场演出顺序不变。


## Casting Bible（角色生成前必读）
[六将角色设定图库](docs/roles/casting/README.md) 与 [一致性协议](docs/roles/casting/CONSISTENCY-PROTOCOL.md) 为现有角色的统一视觉身份基准。每次生成动态漫画、关卡插画、头像、动作和新角色视图都必须实际读取 CAST ID/revision、真实面部与身体原图、同尺/装备资料，并登记输入及审阅。六张设定板和原图快照已入库；独立全身/头部正背左右四视图仍待绘制，严禁镜像或现有动作图冒充定稿。优先关羽/张飞，第一章同人跨镜头验证后推广其他四将；用户认可新图及人工验收前不得覆盖母版或改运行资产。详见 [四视图台账](docs/roles/casting/TURNAROUND-STATUS.md)。


## 场景道具考据与复原（场景美术前必读）
[Historical Scene & Prop Library](references/historical-reference/scene-props/README.md) 及 [index.json](references/historical-reference/scene-props/index.json) 提供具有出处的建筑、道具与候选复原图。新增场景/动态漫画/道具前实际读取相应原物图、复原图及 ENV/PROP ID，区分 A 级实物与 E 级艺术推演；明器不等于实建测绘，具体结构、色彩、规模与地望未知时标注。先按现有游戏视觉风格转译并审核，禁止自动替换运行资产。


### 博物馆形制复原候选
场景/道具研究先查 [Museum Reconstruction Catalog](references/historical-reference/scene-props/museum-catalog.md) 和机器可读索引；按MR ID、年代、馆藏、图像许可、地域和观察限制工作。候选未生成复原图时不得标已完成。新增Met开放图片经旧materialize.py校验后再提交实图；不自动下载未知许可图。
