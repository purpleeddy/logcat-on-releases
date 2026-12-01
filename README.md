<p align="center">
  <img src="assets/logcat-on-icon.png" width="96" alt="LogcatOn icon">
</p>

<h1 align="center">LogcatOn</h1>

<p align="center">
  <strong>Blazing-fast Android logcat viewer for macOS · Windows · Linux</strong><br>
  Pick your app — the noise disappears.
</p>

<p align="center">
  <a href="https://purpleeddy.github.io/logcat-on-releases/"><img alt="Release" src="https://img.shields.io/github/v/release/purpleeddy/logcat-on-releases?display_name=tag&sort=semver"></a>
  <a href="https://github.com/purpleeddy/logcat-on-releases/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads/purpleeddy/logcat-on-releases/total"></a>
  <img alt="Platforms" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-blue">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Free%20(Proprietary%20EULA)-blue"></a>
  <a href="https://purpleeddy.github.io/logcat-on-releases/"><img alt="Website" src="https://img.shields.io/badge/website-logcaton-E67E22"></a>
</p>

<p align="center">
  <a href="https://purpleeddy.github.io/logcat-on-releases/"><strong>⬇️ Download</strong></a>
  ·
  <a href="https://github.com/purpleeddy/logcat-on-releases/releases">All releases</a>
  ·
  <a href="https://github.com/purpleeddy/logcat-on-releases/issues/new/choose">Report an issue</a>
</p>

![LogcatOn — live logcat filtered to a single app, with crash signals on the gutter and minimap](assets/readme/hero.webp)

| 🎯 Pick your app | 🚨 See the crash first | 🧰 Everything at hand |
|---|---|---|
| Choose a package and only its lines stay. The filter follows the app across restarts. | Crashes, ANRs and native faults light up as they happen. One click jumps to the line. | Search, bookmarks, device controls and a performance monitor in one window. No Android SDK needed. |

<br>

![A crash lands: the gutter strip, inline pill, minimap dot and issues tray light up, and one click jumps to the line](assets/readme/signal.gif)

## Highlights

### Crashes find you

32+ built-in signals cover crashes, ANRs, native faults, memory and lifecycle. Each one is marked in the gutter, inline, on the minimap and in the issues tray, and you can add your own. **Crash Triage** points to the likely cause, the relevant stack frame and what to check next. **Retrace** restores R8/ProGuard-obfuscated stack traces from your `mapping.txt`.

![Crash Triage in the issues tray next to a highlighted FATAL EXCEPTION](assets/readme/signals.webp)

### Search that speaks logcat

Filter by message, tag, PID or TID, toggle log levels, and combine terms with `AND` / `OR` / `-exclude`, quoted phrases or regex presets built for logcat. `⌘K` → *Jump to time* takes you to a device timestamp or narrows to a time range.

![Filter panel narrowing the log with an AND/OR query](assets/readme/filter.webp)

### Read every line properly

Double-click any line to see JSON, stack traces, XML and URLs formatted. Tags get their own colors, and bookmarks with color tags and notes keep the lines that matter one key away, across sessions.

![Log line detail showing a JSON response pretty-printed](assets/readme/detail.webp)

### Your device, from your desk

Install APK / AAB / XAPK by drag and drop, then launch, force-stop or uninstall per app. Take screenshots, type into the device (Korean, CJK and emoji included) and move clipboard text both ways. A live CPU, memory and jank monitor runs on the same timeline as the signals.

![Device Control panel and the performance monitor](assets/readme/device.webp)

### Share and automate

**Session Capsules** package logs, bookmarks, filters, signals and device details into one `.logcaton` file that a teammate can open as is. **Agent Port** connects an AI coding assistant to your live logs, crashes and metrics over MCP, and it can take you straight to the relevant line.

## All features

| | |
|---|---|
| **Auto package filter** | Only the chosen app's PID/TID lines pass, and the filter re-binds when the app restarts |
| **Signals** | 32+ built-in patterns plus custom ones, shown in the gutter, inline pills, minimap and issues tray |
| **Crash Triage** | Likely cause, key stack frame and next steps for each crash |
| **Retrace** | Deobfuscates R8/ProGuard stack traces with `mapping.txt` |
| **Copy crash report** | Right-click a crash to copy the device info, versions and full stack trace |
| **Search & filters** | Multi-field filters, level toggles, `AND`/`OR`/`-exclude`, regex presets |
| **Jump to time** | Go to a device timestamp or filter by time range |
| **Line detail** | Readable JSON, stack trace, XML and URL formatting |
| **Bookmarks & notes** | One-key toggle, color tags, jump cycling, export |
| **Large sessions** | Up to 1M lines in a ring buffer, and only the visible rows are rendered |
| **File mode** | Open `.log` / `.txt` saved by `adb logcat` in any `-v` format, and save filtered or raw logs |
| **Device Control** | Screenshots, text input and two-way clipboard |
| **App management** | Drag-and-drop install, plus launch, force-stop and uninstall |
| **Performance monitor** | CPU, memory, jank and cold-start times on a signal timeline |
| **Session Capsules** | One shareable `.logcaton` file per investigation |
| **Agent Port** | MCP bridge for AI coding assistants |
| **Look & language** | Dark and light themes, English and Korean UI |

## Install

Download the build for your OS from the **[website](https://purpleeddy.github.io/logcat-on-releases/)** or the [Releases](https://github.com/purpleeddy/logcat-on-releases/releases) page. Updates are delivered in the app.

| Platform | Installer | Portable |
|---|---|---|
| macOS (Universal: Apple Silicon and Intel) | `LogcatOn_*.dmg` | `LogcatOn-*-macos-universal-portable.tar.gz` |
| Windows (x64) | `LogcatOn_*_x64-setup.exe` · `LogcatOn_*_x64_en-US.msi` | `LogcatOn-*-windows-x64-portable.zip` |
| Linux (x64) | `LogcatOn_*_amd64.AppImage` · `.deb` · `.rpm` | `LogcatOn-*-linux-x64-portable.tar.gz` |

> [!NOTE]
> macOS builds are signed and notarized. Windows builds are not code-signed yet, so if SmartScreen shows a warning, choose *More info* → *Run anyway*.

### Getting started

1. **Connect** an Android device with USB debugging on, or start an emulator. ADB is bundled, and an existing install is used automatically.
2. **Pick your app** in the package picker. Only its lines stay.
3. **Follow the signals.** Crashes, ANRs and native faults are already highlighted, and a click takes you to the line.

<sub>Installing `.aab` / `.apks` needs Java (JRE 8+). Viewing logs and installing `.apk` / `.xapk` don't.</sub>

## Feedback

The source code is private, so **this repository is LogcatOn's official issue tracker**.

- 🐛 [Report a bug](https://github.com/purpleeddy/logcat-on-releases/issues/new?template=bug_report.yml): include your OS, the LogcatOn version and the steps to reproduce. Logs and screenshots help.
- 💡 [Request a feature](https://github.com/purpleeddy/logcat-on-releases/issues/new?template=feature_request.yml)

## License

Free for personal and commercial use. LogcatOn is closed-source and distributed under a proprietary EULA, which doesn't allow redistribution, resale or reverse engineering. See [LICENSE](LICENSE).
Bundled open-source components (Android platform-tools/adb, aapt2, bundletool, fonts and more) are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

<sub>Built with [cladding](https://github.com/qwerfunch/cladding), the integrity layer for AI-coded software.</sub>

---

<details>
<summary><strong>For maintainers — how this repo works</strong></summary>

This repository is the public release hub + website for LogcatOn:

- **Releases** are published here by the private source repo's CI (tag push → multi-platform build → draft release with assets → manual publish).
- **Website** (GitHub Pages): every release event, push to `main`, and a daily cron run [`deploy.yml`](.github/workflows/deploy.yml) — it bakes this repo's releases into `releases.json` ([`scripts/build-releases.mjs`](scripts/build-releases.mjs)), prerenders release notes + sitemap for SEO ([`scripts/prerender.mjs`](scripts/prerender.mjs)), and deploys `dist/` to Pages.
- **Local preview**: `python3 -m http.server 8000` from the repo root (the page falls back to `data/releases.sample.json`), or run the build scripts with `GITHUB_TOKEN=$(gh auth token)`.
- `LICENSE` and `THIRD-PARTY-NOTICES.md` are mirrored from the source repo — re-sync when they change there.

</details>
