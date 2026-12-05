# 来源与分发边界

运行时仅用浏览器标准 API，系统字体由设备提供。ZIP 包没有第三方代码、素材、字库或音频采样。源码与文档见 [MIT](../LICENSE)，美术及合成音频见 [CC0 声明](../ASSETS.txt)。图像用内置图像生成工具制作，提示词与参考母版对应关系见 [记录](../art/prompts.json)。后续图像参考仅使用项目自有图集。底纹由固定随机种子合成，图标为项目专用头盔图案，音乐与音效由振荡器和噪声合成。

| 外部工具 | 用途 | 授权与边界 |
|---|---|---|
| [REA](https://github.com/morluto/rea) 7.0.0 | CLI 和 MCP 研究 | MIT，隔离安装，不打包 |
| [MAME](https://github.com/mamedev/mame/tree/mame0280/src/mame/capcom) 0.280 | 核对驱动与时序 | 相关驱动按文件标注 BSD-3-Clause，仅引用 |
| [Playwright](https://github.com/microsoft/playwright) 1.62.1 | Chromium 测试与录像 | Apache-2.0，仅研发，浏览器与 ffmpeg 不分发 |
| [Pillow](https://github.com/python-pillow/Pillow) | 图集与研究裁切 | HPND 系列许可，工具不分发 |
| [NumPy](https://github.com/numpy/numpy) | 图像测量 | BSD-3-Clause，工具不分发 |
| Xcode、iOS Simulator、WebKit | WKWebView 离线兼容性测试 | 由本机 SDK 提供，测试程序不随游戏包分发 |

第三方研究网页与原作保留各自权利，仓库只提供事实、测量和来源链接。生成资产的独占权与可版权性不作保证。发行前需复核名称、图形相似性及相关权利。
