# 涿郡破黄巾 · 第一章制作与实玩记录

这版从州郡征兵讲到涿郡义兵解围。关羽单人实录中，四幅原创连环画共放映 16.5 秒，随后镜头进入张角的营帐，再经过阵前、乡民和刘备的马队。约第 30.5 秒交还方向和攻击。点将时选张飞或双人，刘备的发令和随后出阵的人随之改变。[全章有声实录](evidence/chapter-01.mp4) · [张飞开场](evidence/opening-zhang.mp4) · [双人开场](evidence/opening-duo.mp4)

## 美术参考与分镜

美术输入包含已落盘的馆藏图像、现有角色母版和实战画面。馆藏图像按原图观察物体形制，连环画与战斗角色重新绘制。图谱中可查每件藏品的出处、年代、许可、图像地址及校验记录。[图像与分镜关联](../../references/historical-reference/visual-atlas/chapter-01.md) · [20 件图像与署名](../../references/historical-reference/visual-atlas/LOCAL-GALLERY.md)

| 画面 | 实际用到的图像线索 | 画面取舍 |
|---|---|---|
| 饥疫中的村落与逃荒队伍 | VR-wellhead-bucket、VR-granary-tower、VR-woman-figure | 井沿、仓顶、衣襟和包袱提供时代线索。建筑尺度参照同一地面的成年人。 |
| 黄巾起事、张角营帐 | VR-kneeling-attendant、VR-seated-lamp、VR-standing-musician | 以跪坐与俯身形成高低差。张角收目后抬眼，香烟从前景上升。头巾配色与面貌属美术设定。 |
| 募兵与初阵 | VR-archer-figure、VR-horse-rider-green、VR-crossbow-trigger-pair | 留出榜文、人群与持械剪影的间隙。老兵验盔、青年望榜、负囊者回首，三人的动作有不同缘由。 |
| 义兵出征与两将迎战 | VR-horse-cavalry-painted、VR-horse-rider-green；关羽、张飞及程远志原角色母版 | 保留关羽的长髯绿衣、张飞的卷须红巾。程远志从骑马到落地沿用头巾、短须、褐甲和单刀；邓茂以斧、厚颌、宽肩和低重心相区别。 |

## 人物视觉复核

[六人面貌对照](evidence/faces.jpg) · [征召图初稿与修订](evidence/muster-before-after.jpg) · [实战与分镜截图](evidence/shot-review.jpg)

设计检查先对照眉眼、下颌和胡须，再看人物注视谁、在做什么。刘备回望并发令，关羽敛目看阵，张飞开口应战；张角的静与邓茂压肩迎敌的姿势形成区别。面部和配色是本作的角色表演设定。后续改图在手机横屏原始尺寸查看，同时比较骑战与步战、左向与右向、握柄与近侧靴。此轮六人的对照覆盖首章主要出场人物，后续章节按同一方式逐将复查。

第一轮检查发现征召士卒的侧脸重复，刘备骑姿缺少完整近侧靴，三骑同入画时靠边堆叠。修订了征召图、举义图、刘备骑姿和入场镜头。邓茂有独立的乘骑和步战动作，程远志有六幅完整步战身形。多人混战重叠时仍须结合兵器、动作和敌将名识别。

## 声音与实际操作

四句普通话旁白离线合成为包内 AAC 音轨，同一镜头时钟驱动字幕、旁白、鼓点与环境声。原画位于 art/ch01-*.webp，分镜数据位于 src/director.js，音轨可用 tools/chapter_voice.py 重建。语音模型和推理工具仅在制作时使用。[MeloTTS 模型及许可](https://huggingface.co/csukuangfj/vits-melo-tts-zh_en) · [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx)

全章录像从正常点将进入，输入脚本提供移动、攻击和绝技，在战败画面使用余命继续，记录邓茂、程远志、隐藏战张角、七秒战后收束与战报。全程按游戏实速推进。片尾另停留在本次实际战报，便于阅读。张飞的另一场使用浏览器键盘走位和出招，首次接敌击破两人，并检查暂停与恢复。[关羽实录数据](evidence/guan.json) · [键盘操作与战果](evidence/keyboard.json) · [战报](evidence/chapter-report.jpg)

桌面浏览器、移动尺寸仿真及 iPhone 17 模拟器回归针对同一包。关羽完整实录帧间隔中位数为 16.7 毫秒，第 95 百分位为 17.8 毫秒。三种开场均录到一条音轨。其余验收包括独立玩家在手机扬声器上评听、阵营盲辨、真机帧时及手柄回归。[Chrome 检查](../qa/browser.json) · [iPhone 模拟器记录](../qa/ios.json) · [运行包与校验值](../../dist/inventory.json)
