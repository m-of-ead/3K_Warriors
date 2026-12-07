# 黄巾初战 V3 · Visual Reference Board
[首章导演脚本](../../../docs/narrative/chapter-01-yellow-turban.md) · [图册](README.md) · [JSON](index.json)

下表为视觉参考不是指定照搬。引用VR ID 与实际图像，先按来源校对再原创。没有照片的镜头应通过真实汉代衣物、器具与环境组合原创，不能以现代战争照片或后世绘画代替考古证据。

| Cue | 参考图像ID | 需要观察的内容 | 设计约束 |
|---|---|---|---|
| P01 天下将乱 | VR-granary-tower, VR-ram-pen, VR-woman-figure, VR-standing-musician, VR-dahuting-mural | 农业、衣装、民间生活 | 画原创北方村落及难民；墓葬明器不是实建比例 |
| P02 黄巾起事 | VR-dahuting-mural, VR-standing-musician, VR-woman-figure | 群像、衣服层次、发饰 | 黄巾头巾根据后汉书，黄旗、阵列、布色为E |
| P03 汉军征召 | VR-horse-rider-green, VR-horse-cavalry-painted, VR-leitai-procession, VR-archer-figure, VR-han-iron-weapons, VR-iron-ji, VR-crossbow-trigger-pair | 骑兵、兵器外观、队列剪影 | 汉军装备统一性为E；曹操高陵甲图待合法原件，不以高句丽比较甲片代替 |
| P04 义兵集结 | VR-horse-rider-green, VR-horse-cavalry-painted, VR-han-iron-weapons, VR-standing-musician | 窄袖、腰线、马具、铁器质感 | 刘关张人物母版保持一致；乡勇较杂，非蜀军 |
| C01 张角盘坐 | VR-kneeling-attendant, VR-seated-lamp, VR-dahuting-door, VR-zhu-ran-lacquer | 席地姿态、陈设、图案；东吴漆案为后期比较 | 张角具体仪式与营地是E，墓门与灯具不是太平道法器；盘坐需独立动作设计 |
| C02 两军交锋 | VR-leitai-procession, VR-horse-rider-green, VR-archer-figure, VR-iron-ji, VR-han-iron-weapons | 骑步人物、装备和军旗轮廓 | 两军真实实时交战，程远志指挥进攻，不提前退 |
| C03 难民向左 | VR-woman-figure, VR-standing-musician, VR-dahuting-mural, VR-ram-pen | 服饰、体型、乡村场景 | 不把同一士兵换色当平民；老少及奔逃动作需原创 |
| C04/C05 英雄逆行 | VR-horse-cavalry-painted, VR-horse-rider-green, VR-leitai-procession, VR-han-iron-weapons | 统一坐骑、衣甲、握持与剪影 | 选中向右，未选停留/后移，双人同出；不使用成熟双镫作为时代实证 |
| B01–B05 增援与敌将决战 | VR-han-iron-weapons, VR-iron-ji, VR-horse-rider-green, VR-leitai-procession, VR-granary-tower | 前锋、营地、敌将、骑步转换 | 邓茂/程远志造型独立；战局改变后才后撤 |
| E01–E02 战后 | VR-woman-figure, VR-standing-musician, VR-dahuting-mural | 平民与群像、人物团聚 | 胜利演出回到历史后果并衔接地图 |

## 角色及装备的应用
六将需要从 [人物卡](../characters/README.md) 取得历史依据，按 [兵器](../weapons/README.md)、[服装甲胄](../clothing-armor/README.md)、[马匹](../horses/README.md) 的组件 ID 找到图像。关羽、张飞、马超、赵云长兵比例及游戏动作以现有同尺要求和人物卡为准；图像不证明个人专属兵器。魏延环首刀参考 VR-han-iron-weapons；黄忠弓姿 VR-archer-figure（缺弓），完整弓形另查实物及画像。时代、人物和许可缺证时标 U，不把后世著名英雄图当真人肖像。

## v1.1 优先考古参照（替代泛化搜索图）

[实际图版与来源](archaeology-v1.1.md)；新增图像具VR ID。权利待核的图只在原网站观看，不复制入库。每个Cue设计说明中记录真正看过的图及提取细节。

| Cue | 优先实物或同期图像 | 应用 |
|---|---|---|
| P01 天下将乱 | VR-han-granary-urn、VR-han-well-bucket、VR-han-duck-pond、VR-gaoling-pottery-stove、VR-nmc-wangdeyuan-relief | 农村、井、仓、家畜、生活环境；绘原创连环画 |
| P02/P03 起事与征召 | VR-heling-ningcheng、VR-heling-headquarters、VR-gaoling-armor-single、VR-gaoling-armor-clusters、VR-nmc-156-steel-dao、VR-tnm-40/41、VR-nmc-hantanpo-paper | 服装、群像、汉代兵卒、征召文书；和林格尔是摹本；定州兵器待匹配照片 |
| P04 / C04 / C05 义兵英雄 | VR-kyushu-leitai-escort、VR-heling-wuhuan-procession、VR-gaoling-chariot-fittings、VR-silk-yiwang-robe、VR-silk-cloud-bird-brocade、VR-tnm-turquoise-dragon-buckle | 骑乘、腰带、衣装、边缘纹样；精英实物不得普及为全军制服 |
| C01 张角盘坐 | VR-han-kneeling-front、VR-han-kneeling-oblique、VR-gaoling-figures-relief、VR-kyushu-zhuran-child-dish | 姿态、衣褶、器具纹样；坐姿和宗教陈设须原创，朱然漆盘为后期比较 |
| C02 两军交战 | VR-gaoling-armor-clusters、VR-nmc-156-steel-dao、VR-gaoling-iron-sword、VR-kyushu-hook-shield、VR-qin-han-rider-tile | 武士时代轮廓及装备；钩镶是3世纪例，不能证明184年同款普及 |
| C03 难民 | VR-han-kneeling-front、VR-kyushu-storyteller、VR-heling-headquarters、VR-han-well-bucket | 平民姿势与不同体型；原创奔逃动作 |
| B04/B05 营地与Boss | VR-han-watchtower-oblique、VR-han-watchtower-front、VR-gaoling-armor-single、VR-tnm-42 | 原创营寨、楼形、武将衣甲；明器不是建筑测绘 |

**Motion Comic（用户最新确认）：** 历史序幕用与现行游戏同画风的原创动态漫画/连环画，音乐、音效、中文旁白和简洁字幕；适量推拉/视差/局部动作，不制作写实3D视频。后续张角盘坐与两军交战等继续按已确认实时导演方案。历史图像作为设计依据，而非直接贴入最终开场。
