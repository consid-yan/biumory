# Biumory

> **Every listen, a memory.**

Biumory is a cross-platform desktop music player built around Bilibili's public APIs. It aims to combine a lightweight listening experience with personal listening history, music analytics, personal charts, and annual listening recaps.

[简体中文](README.md) · [Releases](https://github.com/consid-yan/biumory/releases) · [Issues](https://github.com/consid-yan/biumory/issues)

## Project Status

Biumory is in early development. It is directly based on [WMsans/biu-tauri](https://github.com/WMsans/biu-tauri), a Tauri v2 port of [wood3n/biu](https://github.com/wood3n/biu).

The project inherits the React frontend and Rust desktop backend. Its initial focus is to validate and improve the existing functionality before introducing SQLite and personal listening analytics. Independent branding, release packages, and full platform compatibility remain to be established.

**SQLite persistence, personal music charts, and annual listening recaps are planned features, not released features.**

## Player Foundations

The following capabilities are inherited from upstream and have not yet undergone comprehensive regression testing in Biumory:

- Bilibili account login, search, favourites, Watch Later, and history.
- Online audio playback and queue management; available audio quality depends on the source and account permissions.
- Local music, lyrics, and media download functionality.
- Light and dark themes, appearance customisation, a mini-player, and system tray integration.
- Playback controls and shortcuts.

## Interface Preview

The following Biu / Biu-Tauri screenshots are inherited from upstream and illustrate the current interface foundations, not the planned Biumory analytics features.

<details>
<summary>Show upstream interface screenshots</summary>

| Home | Main player |
| --- | --- |
| ![Upstream home](screenshots/home.png) | ![Upstream main player](screenshots/main.png) |
| Download manager | Full-screen player |
| ![Upstream download manager](screenshots/download.png) | ![Upstream full-screen player](screenshots/fullscreen.jpg) |
| Play queue | Mini-player |
| ![Upstream play queue](screenshots/playlist.png) | ![Upstream mini-player](screenshots/mini.jpg) |

</details>

## Roadmap

- [ ] Establish a reproducible build and testing baseline and address remaining Tauri migration issues.
- [ ] Introduce SQLite with a schema for tracks, playback sessions, listening events, and database migrations.
- [ ] Record meaningful play counts and actual listening duration, distinguishing pauses, seeks, track changes, and natural completion.
- [ ] Build personal music charts with daily, weekly, monthly, annual, and all-time statistics.
- [ ] Provide listening trends, frequently played tracks, and creator insights.
- [ ] Introduce annual listening recaps.
- [ ] Establish independent branding and releases, and validate platform compatibility.

Listening analytics are intended to be based on locally stored data, with minimal disruption to the existing player. Specific measurement rules and data retention policies will be determined during implementation.

## Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, HeroUI, Tailwind CSS |
| State management | Zustand |
| Build tooling | Rsbuild, pnpm |
| Desktop framework | Tauri v2 |
| Backend | Rust, Tokio, Reqwest |
| Playback and media processing | HTMLAudioElement, FFmpeg |
| Persistence | Existing JSON-based and other storage mechanisms; SQLite is planned |

## Platform and Release Status

| Platform | Current status |
| --- | --- |
| Windows | Included in the inherited release workflow; independent Biumory validation is pending. |
| Linux | Ubuntu 22.04 is included in the inherited release workflow; other distributions and architectures remain to be validated. |
| macOS | A cross-platform support target; not included in the inherited release workflow and not yet validated. |

Independent installers, automatic updates, and distribution packages such as those for Arch Linux will be addressed after validation. Original Biu and Biu-Tauri installers and AUR packages are not Biumory releases and should not be confused with them.

The inherited `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, and `PKGBUILD` still contain upstream names, versions, or repository metadata; the Tauri application identifier remains `com.biu.app`. These must be aligned before an independent release, with installation, data-directory isolation, and upgrade behaviour verified.

## Local Development

Prerequisites:

- Node.js 22.17.1 (see `.nvmrc`)
- pnpm 10.24.0
- Stable Rust and Cargo
- Platform-specific [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/)
- FFmpeg for media conversion and related features

```bash
git clone https://github.com/consid-yan/biumory.git
cd biumory
pnpm install --frozen-lockfile
pnpm tauri dev
```

Use `pnpm dev` to start only the frontend development server. The available testing, static-check, and desktop build commands (not yet comprehensively validated in Biumory) are:

```bash
pnpm test
pnpm knip
cargo check --manifest-path src-tauri/Cargo.toml
pnpm tauri build
```

Successful desktop builds typically produce bundles under `src-tauri/target/release/bundle/`. The inherited project configuration may still use the Biu name; independent branding will be addressed separately.

Independent Biumory builds will be published on this repository's [Releases](https://github.com/consid-yan/biumory/releases) page. Upstream installers are not Biumory releases, and automatic updates are not yet configured.

## Acknowledgements and Project Lineage

Project lineage: `wood3n/biu → WMsans/biu-tauri → consid-yan/biumory`.

Biumory's initial fork baseline is Biu-Tauri commit [`6b87e80`](https://github.com/WMsans/biu-tauri/commit/6b87e80caa5c6ad135c297f13ea35419b7e9eeaf). Future upstream changes will be evaluated and selectively ported while preserving the Tauri architecture and Biumory-specific functionality.

Biumory builds upon the work of the upstream projects and their contributors:

- [wood3n/biu](https://github.com/wood3n/biu) — the original Biu music player, including its frontend, application logic, and core functionality.
- [WMsans/biu-tauri](https://github.com/WMsans/biu-tauri) — the direct upstream project, responsible for migrating the desktop backend from Electron to Tauri v2 and Rust.
- [SocialSisterYi/bilibili-API-collect](https://github.com/SocialSisterYi/bilibili-API-collect) — Bilibili API reference material used by upstream. The original README identifies its referenced material as CC-BY-NC 4.0; each source remains subject to its applicable licence.
- [cjlworld](https://github.com/cjlworld) — contributor of the [AUR package](https://aur.archlinux.org/packages/biu-bin) for the original Biu project.

Thank you to all upstream contributors. Biumory preserves the inherited Git history and copyright notices and does not claim upstream work as its own original implementation.

## Contributing

Bug reports, design discussions, and feature suggestions are welcome through [Issues](https://github.com/consid-yan/biumory/issues). Pull requests should describe the purpose, scope, and verification of their changes.

## Licence and Usage

Biumory retains the upstream [PolyForm Noncommercial License 1.0.0](LICENSE) (SPDX: `PolyForm-Noncommercial-1.0.0`). Commercial use is not covered by the licence's default grant. Preserve the licence and copyright notices, and use, modify, and distribute the software only within its permitted scope. The original copyright notice is retained in `LICENSE`:

> Required Notice: Copyright (c) 2022–2025 wood3n

Biumory is an unofficial project and is not affiliated with or endorsed by Bilibili. Users must comply with the platform's terms and applicable laws, respect the rights of copyright holders and other third parties, and refrain from circumventing login, membership, or content protection requirements or performing bulk scraping or other API abuse that violates platform rules.

