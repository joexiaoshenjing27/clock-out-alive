# 活着下班 | Clock Out Alive

1 至 4 人的第一人称 3D 网页微恐游戏。凌晨 2:17，平安大厦七楼又有人打电话来。带上手电，和同事找出三件异常物品，拍照，回电梯打卡。快门会引来查夜人。

![雨夜的平安大厦与三位调查员](docs/screenshots/menu.png)

**最新完整版：v1.0.0「查夜人」**。查看[中文更新日志](CHANGELOG.md)。想玩原来的「雨夜来电」，请切换到标签 [v0.2.0](../../tree/v0.2.0)。

## 在电脑上运行

使用 Node.js 20+ 和 npm。Windows PowerShell、macOS 或 Linux 终端都可以在项目根目录执行：

```sh
npm ci
npm start
```

用支持 WebGL 2 的浏览器打开 [本机游戏](http://localhost:8765/)。仓库已经包含 [dist](dist/) 网页构建，因此首次运行无需重新打包。退出服务按 Ctrl+C。

- **单人**：选择「单人试玩」。规则在浏览器本地执行，工资经费保存在本机浏览器中。
- **联机**：两位至四位玩家打开同一个服务地址。一人创建房间，其他人输入六位房间码。
- **修改之后**：执行 `npm run build` 重新生成网页，执行 `npm test` 运行 16 项规则与联机回归测试。

## 线上部署（GitHub Pages + Cloudflare Workers）

1. **部署联机服务（Cloudflare Workers + Durable Objects）**：
   ```sh
   cd worker
   npx wrangler deploy
   ```
   部署完成后会得到类似 `https://clock-out-alive-rooms.<你的子域>.workers.dev` 的地址。
2. **部署静态前端（GitHub Pages）**：
   - 在 GitHub 仓库的 **Settings → Pages** 中将 Source 设为 **GitHub Actions**。
   - 在 **Settings → Secrets and variables → Actions → Variables** 中新增 `ROOM_BASE`，值为上面的 Worker 地址（不填也可直接以单人模式游玩）。
   - 推送到 `main` 分支后，[.github/workflows/pages.yml](.github/workflows/pages.yml) 会自动测试、打包并发布到 GitHub Pages。

## 怎样活着下班

1. 在办公室可按 `B` 打开**公司装备库**，用历次班次赚取的经费购买「强光电池」「软底胶鞋」或「发条声诱」。
2. 进入办公室的电梯黄线区，按 `E` 集合。所有人确认后一起上楼。
3. 七楼每对门中有一件异常。循声找金光，靠近后按 `E` 取证。铁闸、快门、跑步声和假队友都会引来查夜人。
4. 先绕开它的视线，再靠近蓝白工牌，面向藏点按 `E`。被看见钻进柜子就立即离开；被抓后可等 6 秒恢复，或让队友靠近按 `E` 救援。
5. 拍齐三张，全员回到 701 和 702 之间的电梯。打卡结算收入与趣味称号后可回办公室继续下一局。

| 操作 | 键鼠 | 触屏 |
|---|---|---|
| 移动与奔跑 | WASD，按住 Shift 奔跑 | 左摇杆，推到底奔跑 |
| 视角 | 拖动鼠标或方向键 | 滑动右侧 |
| 拉闸、取证、躲藏、离开、救援 | E | 右下角互动按钮 |
| 手电筒 / 装备库 / 发条声诱 | F / B / Q | 手电图标 / 装备库 / 声诱按钮 |
| 联机快捷消息（无声） / 菜单 | 1、2 / Esc | 右上快捷消息 / 暂停按钮 |

## 项目档案

| 要找的内容 | 入口 |
|---|---|
| 第一版制作计划，早期方向与发布设想 | [原始开发计划](活着下班开发计划.md) |
| v0.3 玩法提案、参数、开发顺序、验收目标 | [查夜人开发计划](活着下班-v0.3-查夜人开发计划.md) |
| 实际地图、规则、交互、视觉与声音设计 | [游戏设计手册](docs/设计手册.md) |
| 版本差异、程序结构、部署边界与素材来源 | [技术与素材档案](docs/技术与素材档案.md) |
| 画面参考 | [6 张原始 PNG](docs/art-originals/) · [游戏内资源](art/) · [实机画面](docs/screenshots/) |
| 测试与进度 | [操作检查表](FLOWS.md) · [测试记录](progress.md) · [规则测试](night.test.mjs) · [联机测试](multiplayer.test.mjs) |
| 发布与云端联机 | [网页构建](dist/) · [本地房间服务](server.mjs) · [Cloudflare Worker](worker/) · [Pages 工作流](.github/workflows/pages.yml) |

## 实机画面

| 七楼走廊 | 查夜人追逐 |
|---|---|
| ![走廊](docs/screenshots/floor.png) | ![追逐](docs/screenshots/chase.png) |
| 躲进档案柜 | 被留岗 |
| ![柜内观察](docs/screenshots/hiding.png) | ![等待救援](docs/screenshots/caught.png) |

## 版本存档

- [v0.1.0](../../tree/v0.1.0)：办公室、六个房间、组队、调查与结算。
- [v0.2.0](../../tree/v0.2.0)：雨夜来电。六间主题房间、金属闸门、雨夜声场与拍立得相册。
- [v0.3.0-alpha.1](../../tree/v0.3.0-alpha.1)：查夜人。主动追踪、六个单人藏点、手电反制、受困和队友救援。
- **v1.0.0**：完整版。补齐无语音快捷消息、柜内闷响声场、结算称号、办公室装备库（强光电池、软底胶鞋、发条声诱）、假队友事件，以及 Cloudflare Workers + GitHub Pages 部署套件。
