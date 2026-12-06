# 烽火三国 · 3K Warriors

原创中文横版街机战役，独立实现，开发中。五将可从博望坡打到华容道，九关原型支持逐关选玩。虎牢关起的三章保留为别传，两条路线各有存档。尚未达到原作保真与正式发行门槛。与 Capcom 无关联。

[街机点将](docs/qa/fighters.jpg) · [原街机人物对照与缺项](docs/roles/original-cast.md) · [全员同尺](docs/roles/census.md) · [新版关卡与主将](docs/march.md) · [离弦实拍](docs/qa/flight.jpg) · [五将同尺](docs/qa/lineup.jpg) · [五将招式录像](docs/qa/signatures.webm) · [原版规范](docs/original-game-specification.md) · [现代美术规范](docs/modern-art-direction.md) · [角色名册](docs/roles/README.md) · [逐姿势检查](docs/roles/frames.md) · [前后对照](docs/roles/motion.webm)

[下载静态开发包](dist/3K-Warriors.zip) · [验收记录](docs/qa/README.md) · [研究证据](docs/research/README.md) · [机制和参数](docs/design.md)

![战役大厅](docs/qa/lobby.jpg)

## 游玩

解压 ZIP，在桌面浏览器中打开根目录的 `index.html`。也可在解压目录或源码根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问本机 8000 端口。PWA 缓存需要 HTTPS 或 localhost，并需首次在线完成资源缓存。游戏没有后端和外部资源请求。

选择「开始征战」→ 点将 → 出战。方向键或 WASD 移动，J 攻击，K 跳跃，↓↑J 或 I 名技，L 突围，Esc 暂停。命中后连按 J 可衔接三段。贴身移动并攻击可投摔，双击左右后攻击可冲刺。手机横屏使用摇杆和 A/B，「技」发动名技，A+B 突围。五将可在战马旁按攻击上马。每阵清空后向右行军。存档记录当前章节起点和入章分数，过关自动推进。直接选章从该章开始并覆盖同路线存档。

## 复现

- Node 20+ 运行 `node --test tests/*.test.js`。游戏本身没有 npm 依赖。
- Python 3.8+ 运行 `python3 tools/build.py` 生成 ZIP、逐文件校验清单和服务工作线程。保留目录结构部署，勿单独复制 HTML。
- 浏览器测试需 Playwright、Chrome 和 Playwright 的 ffmpeg。用 `npm install --no-save playwright@1.62.1` 和 `npx playwright install ffmpeg` 准备环境，运行 `node tests/browser.cjs`。可设置 CHROME_BIN 指定 Chromium，SKIP_VIDEO=1 跳过录像。
- 美术母版在 art/，提示词见 art/prompts.json。用 Pillow 运行 `python3 tools/art.py` 重新打包图集，然后重新构建及测试。PNG 生成原件仅在初始工作区保留，仓库保存全尺寸 WebP 母版。
- 代码与文档采用 MIT，项目生成的美术和合成音频按 CC0 提供，详见 ASSETS.txt。原作画面及商业资源不参与构建。

## 范围

五名武将各有六姿势名技及独立骑姿。九关各有六至九阵，含首关火计、长坂双将和华容终阵，另有三章别传。单人，可原地续战或重试九关。原版波次、装备替换、部分头目与分支结局、逐帧保真和真机验收仍未完成。入口加 `?select=1` 打开街机点将，加 `?cast=1` 展开全员比较。详见 [交接](AGENTS.md)。

[实战录像](docs/qa/battle.webm) · [iOS 模拟器](docs/qa/ios.jpg) · [逐文件清单](dist/inventory.json)

![iOS 横屏实战](docs/qa/ios.jpg)
