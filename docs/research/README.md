# 原版研究记录 · 2026-12-05

证据等级随结论记录。Verified 仅表示所列来源直接支持该项。Inferred 表示有间接证据。Unknown 表示未实测。屏幕时间、板级视频时序和游戏内部更新次数是三种量。

| 编号 | 等级 | 结论与来源 |
|---|---|---|
| R01 | Verified | [Capcom 官方介绍](https://news.capcomusa.com/strumslinger/blog/2018/09/13/capcom-beat-em-up-bundle-available-now-on-ps4-xbox-one-and-nintendo-switch---steam-coming-soon) 记载 1992 年、五将、九关、最多三人，日版与英文版叙事不同。 |
| R02 | Verified | [MAME 0.280 驱动注册](https://github.com/mamedev/mame/blob/mame0280/src/mame/capcom/cps1.cpp#L15134) 将 wof 列为 World 921031，另列区域变体。驱动源码 SHA-256 为 68171259c7b694e942ea361ef7aebd03f0faa102cdec8f3e2d4b9801b152e72b。 |
| R03 | Verified | [机器配置](https://github.com/mamedev/mame/blob/mame0280/src/mame/capcom/cps1.cpp#L3941-L4045) 与 [区域声明](https://github.com/mamedev/mame/blob/mame0280/src/mame/capcom/cps1.cpp#L12373-L12398) 记载 12 MHz 68000、8 MHz Z80、QSound、4 MiB 图形区与 2 MiB 采样区。光栅屏幕在垂直消隐锁存对象内存。 |
| R04 | Verified | [CPS 常量](https://github.com/mamedev/mame/blob/mame0280/src/mame/capcom/cps1.h) 得到可见 384 × 224，像素时钟 8 MHz，总扫描 512 × 262，视频约 59.637 Hz。内部更新频率仍未知。 |
| R05 | Verified | [参考页](https://33tool.com/games/app/30/) 公开 HTML 使用 Nuxt，浏览器启动时加载 arcade.js、WASM 核心数据及独立游戏包。容器提供 Shift、Enter、方向、Z/X 等按键。HTML 摘要 3d42f9dc2398f297fab44b430a7701f2c151cb34a294cf69df082548f6e07cfe。 |
| R06 | Verified | 正常操作观察到英文标题、五名武将选择、博望坡第一关、骑乘开场、步战、可见宝箱与木桶。选将第一位显示 PORTOR。 |
| R07 | Inferred | 英文标题、角色命名及包名与 wof 海外版本相符。未对商业文件进行内容校验，精确修订和核心版本 Unknown。 |
| R08 | Verified | [首关屏幕测量](observations.json) 中向右与向下按键改变骑乘位置，X 对应扬蹄姿势变化。运动数据详见下文。 |
| R09 | Unknown | 原版动作内部起手、有效段、收招、伤害、命中停顿、碰撞框、对象槽、地图事件、调色板与音频触发地址未取得授权样本验证。攻略只作为线索。 |

## 运行方法

内置浏览器超时，普通 Chromium 直连也超时。改用 Chromium 通过可访问的 HTTPS 客户端载入同一公开网页，使用正确的脚本类型并支持 HEAD 后成功进入战斗。只操作公开界面，未读取运行内存或提取游戏素材。画面和临时录像保留在仓库外，公开记录仅含摘要、输入与数值。没有对商业程序进行反汇编，也没有把模拟器代码视为游戏代码。

在具有普通浏览器访问条件且有权分析的环境，可用 `node tools/capture.cjs URL /absolute/private/output 27400`。固定 1280 × 720 视口，正常点击 PLAY NOW，投币开始，等待点将和开场，再按预定序列输入。CDP 采集 640 × 360 的呈现画面及时间戳。将最后延迟改为 19400 得到较早窗口。加载时间不同会移动采样窗口，须检查选将和场景标记。前两次样本落在过场或选将，排除。分析使用 `python3 tools/measure.py RUN3 RUN4`，固定 ROI 只适用于已对齐画面。未经授权的原版图像不写入仓库。

## 从观察到实现

第四次样本内可见画布缩放为 480 × 360。以马身下半部为模板，方向输入前后在同一轴寻找平均绝对误差最低的位移。横向约 76/480，纵深约 42/360，对应按键保持约 520 和 550 ms。独立实现以 960 × 480 归一化，31 步骑乘横移约 151.9，33 步纵移约 56.6。回归测试容差选为画面宽或高的 1 个百分点。此阈值只约束该次屏幕测量，未检验步战或对角速度。输入时钟、画面缩放、遮挡、JPEG 压缩与摄像机平移均可影响估计。

第三次样本按 X 后，指定 ROI 在约 89–656 ms 显著偏离基准姿势，画面显示扬蹄，第四次样本受到敌兵遮挡，尾段无法单独归因。Z 的局部差异未达到检测阈值，不能据此认定没有动作。独立骑战为 B 加入扬蹄，↓+B 下马，扬蹄时长选择 36 个模拟步。实际原作的攻击有效帧与键位组合仍待验证。原版以矮幅光栅放大显示，独立版为 2∶1 宽屏，相同像素数不代表相同体感。

## REA 环境

参考 [官方仓库](https://github.com/morluto/rea)、[CLI 与证据流程](https://github.com/morluto/rea/blob/main/docs/getting-started/cli.md)、[MCP 合同](https://github.com/morluto/rea/blob/main/docs/reference/mcp-contracts.md) 和 [Dino 案例](https://rea.tools/examples/dino-lab/)。在 macOS arm64、Node 26.13.1 执行 `npm install --prefix .research-tools --ignore-scripts --no-audit --no-fund rea-agents@7.0.0`。无全局设置变更。运行 `node tools/check-rea.cjs` 验证 stdio 握手和工具发现，见 [MCP 输出](rea-mcp.txt)。CLI 运行 `.research-tools/node_modules/.bin/rea analyze-javascript-application "$PWD/src" --json`。初次受沙箱内 xcrun 编译限制，获准运行后成功，见 [自有源码证据](rea-js.json)。这是独立 MCP 进程，未注册至用户全局 Codex 配置。

官方 CLI 文档的 m68k 交接示例属于 Mega Drive。CPS-1 分片程序格式、68000 指令解码与游戏对象恢复尚未验证。本机未发现 MAME Debugger 或 Ghidra，采用固定版本公开驱动及浏览器黑盒测量作为替代。只有取得可合法分析的同版程序后，才能补足原生逐帧观测。

第五次重新启动浏览器并回放第四次序列，复得横向 76、纵向 42 个采样像素，见 [复测](repeat.json)。这两次采用同一网站、角色、场景和输入，不能推及其他角色或版本。不同运行的图片序列摘要可区分采集批次。

## 补充指导 01 的落实

[原版规范](../original-game-specification.md)增加日版实玩操作和各关事件的二手证据。[现代美术规范](../modern-art-direction.md)记录史传、文学、考古和独立创作。[逐人档案](../roles/profiles.md)覆盖五将及十一名主将。既有首关测量仍单独保留。REA 7.0.0 对本轮自有 src 重新执行静态分析，见[结果摘要](rea-journey.json)，本地目录前缀已省略。该分析用于核查本作源文件结构，无法证明原作行为等价。
