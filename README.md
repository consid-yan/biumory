# Biumory

> **Every listen, a memory.** 每一次聆听，都是一段记忆。

Biumory 是一款基于哔哩哔哩公开接口的跨平台桌面音乐播放器，致力于在轻量化播放体验的基础上，探索个人听歌记录、音乐偏好分析、听歌榜单与年度总结。

[English](README-English.md) · [Releases](https://github.com/consid-yan/biumory/releases) · [Issues](https://github.com/consid-yan/biumory/issues)

## 项目状态

Biumory 目前处于早期开发阶段，直接基于 [WMsans/biu-tauri](https://github.com/WMsans/biu-tauri)，后者是 [wood3n/biu](https://github.com/wood3n/biu) 的 Tauri v2 移植版本。

本项目继承了上游的 React 前端和 Rust 桌面后端。现阶段优先验证与完善现有功能，再逐步引入 SQLite 和个人听歌分析功能。独立品牌界面、安装包和完整的平台兼容性仍有待完善。

**SQLite 持久化、听歌榜单和年度总结目前均为计划功能，并非已经发布的功能。**

## 播放器基础功能

以下功能来自上游实现，Biumory 尚未完成独立的全面回归测试：

- Bilibili 账号登录、搜索、收藏夹、稍后再看与历史记录。
- 在线音频播放及播放队列管理；音质取决于音源和账号权限。
- 本地音乐、歌词和媒体下载相关功能。
- 深浅色主题、自定义外观、迷你播放器和系统托盘。
- 播放控制与快捷键。

## 界面预览

以下为从上游继承的 Biu / Biu-Tauri 界面截图，仅用于展示当前的界面基础，并非 Biumory 新增听歌统计功能的效果图。

<details>
<summary>查看上游界面截图</summary>

| 首页 | 播放主界面 |
| --- | --- |
| ![上游首页](screenshots/home.png) | ![上游播放主界面](screenshots/main.png) |
| 下载管理 | 全屏播放 |
| ![上游下载管理](screenshots/download.png) | ![上游全屏播放](screenshots/fullscreen.jpg) |
| 播放列表 | 迷你播放器 |
| ![上游播放列表](screenshots/playlist.png) | ![上游迷你播放器](screenshots/mini.jpg) |

</details>

## 开发路线图

- [ ] 建立可重复的构建和测试基线，完善 Tauri 移植中的遗留接口。
- [ ] 引入 SQLite，设计曲目、播放会话、收听事件及数据库迁移机制。
- [ ] 记录有效播放次数和实际收听时长，区分暂停、跳转、切歌与自然播放结束。
- [ ] 实现个人听歌榜单，支持日、周、月、年度及累计统计。
- [ ] 实现听歌趋势、常听曲目与创作者等个人音乐洞察。
- [ ] 实现年度听歌总结。
- [ ] 完善独立品牌、发布流程与平台兼容性验证。

设计目标是让听歌统计以本地数据为基础，并尽可能减少对现有播放器逻辑的侵入。具体统计规则与数据保留策略将在实现阶段确定。

## 技术栈

| 模块 | 技术 |
| --- | --- |
| 前端 | React 19、TypeScript、HeroUI、Tailwind CSS |
| 状态管理 | Zustand |
| 构建工具 | Rsbuild、pnpm |
| 桌面框架 | Tauri v2 |
| 后端 | Rust、Tokio、Reqwest |
| 播放与媒体处理 | HTMLAudioElement、FFmpeg |
| 持久化 | 当前为 JSON 等现有存储机制；计划引入 SQLite |

## 平台与发布状态

| 平台 | 当前状态 |
| --- | --- |
| Windows | 上游发布工作流包含 Windows 构建；Biumory 尚未独立验证。 |
| Linux | 上游发布工作流包含 Ubuntu 22.04 构建；其他发行版与架构尚待验证。 |
| macOS | 属于跨平台支持目标；当前继承的发布工作流未包含 macOS，兼容性尚待验证。 |

独立安装包、自动更新和 Arch Linux 等第三方软件包将在验证后分别处理。原版 Biu 和 Biu-Tauri 的安装包及 AUR 软件包并非 Biumory 发布产物，请勿混用。

当前 `package.json`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json` 和 `PKGBUILD` 仍包含上游名称、版本或仓库信息；Tauri 应用标识仍为 `com.biu.app`。在独立发布前需要统一这些元数据，并验证安装、数据目录隔离和升级行为。

## 本地开发

环境准备：

- Node.js 22.17.1（参见 `.nvmrc`）
- pnpm 10.24.0
- Rust stable 与 Cargo
- 对应操作系统的 [Tauri v2 构建依赖](https://v2.tauri.app/start/prerequisites/)
- 可用的 FFmpeg（媒体转换等功能需要）

```bash
git clone https://github.com/consid-yan/biumory.git
cd biumory
pnpm install --frozen-lockfile
pnpm tauri dev
```

仅启动前端开发服务器可使用 `pnpm dev`。测试、静态检查与桌面打包命令（尚未完成本项目的全量验证）：

```bash
pnpm test
pnpm knip
cargo check --manifest-path src-tauri/Cargo.toml
pnpm tauri build
```

打包成功后的产物通常位于 `src-tauri/target/release/bundle/`。当前继承的项目配置可能仍使用 Biu 名称，独立品牌配置将在后续调整。

Biumory 的独立构建将在本仓库的 [Releases](https://github.com/consid-yan/biumory/releases) 页面发布。上游的安装包不代表本项目版本；当前自动更新尚未配置完成。

## 致谢与项目来源

项目继承关系：`wood3n/biu → WMsans/biu-tauri → consid-yan/biumory`。

Biumory 的初始分叉基准为 Biu-Tauri 的提交 [`6b87e80`](https://github.com/WMsans/biu-tauri/commit/6b87e80caa5c6ad135c297f13ea35419b7e9eeaf)。后续上游功能将在保留 Tauri 架构与 Biumory 新增功能的前提下按需评估和移植。

Biumory 的开发离不开上游项目及其贡献者：

- [wood3n/biu](https://github.com/wood3n/biu) — 原始 Biu 音乐播放器及其前端、业务逻辑和基础功能。
- [WMsans/biu-tauri](https://github.com/WMsans/biu-tauri) — 直接上游，完成从 Electron 到 Tauri v2 / Rust 的桌面后端迁移。
- [SocialSisterYi/bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect) — 上游项目使用的 Bilibili API 参考资料，原版 README 对所引用资料注明 CC-BY-NC 4.0；具体使用仍须遵循对应资料的许可。
- [cjlworld](https://github.com/cjlworld) — 原版 Biu 的 [AUR 软件包](https://aur.archlinux.org/packages/biu-bin) 贡献者。

感谢以上项目的所有贡献者。Biumory 保留继承的 Git 历史和版权声明，不将上游成果视为本项目的原创实现。

## 贡献

欢迎通过 [Issues](https://github.com/consid-yan/biumory/issues) 反馈问题、讨论设计或提出功能建议。提交 Pull Request 时，请说明改动目的、影响范围和验证结果。

## 许可证与使用说明

本项目沿用 [PolyForm Noncommercial License 1.0.0](LICENSE)（SPDX：`PolyForm-Noncommercial-1.0.0`）。本项目采用非商业许可，商业使用不在许可默认授权范围内。请保留许可证与原版权声明，仅在其允许的范围内使用、修改及分发。原版权声明见 `LICENSE`：

> Required Notice: Copyright (c) 2022–2025 wood3n

Biumory 是非官方项目，与 Bilibili 无官方关联或背书。使用者应遵守平台服务条款及相关法律，尊重作品和其他第三方权利，不得绕过登录、会员权限或内容保护措施，也不得进行违反平台规则的批量抓取或其他接口滥用。

