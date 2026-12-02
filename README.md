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

![LogcatOn: logcat filtered to one app. A crash lands, the gutter, minimap and issues tray light up, one click jumps to the line and Crash Triage opens](assets/readme/signal.gif)

| 🎯 Only your app | 🚨 See the crash first | 🧰 Everything at hand |
|---|---|---|
| Everything else drops out, even when the app restarts. | Crashes and ANRs light up as they happen. One click jumps to the line. | Search, bookmarks, device tools and a performance monitor. No Android SDK needed. |

## Highlights

### Crashes find you

32+ built-in signals mark crashes, ANRs and native faults across the gutter, minimap and issues tray. **Crash Triage** shows the likely cause, the stack frame and what to check next.

![Crash Triage in the issues tray next to a highlighted FATAL EXCEPTION](assets/readme/signals.webp)

<table>
<tr>
<td width="50%" valign="top">
<h3>Search that speaks logcat</h3>
<p>Filter by message, tag, PID or TID and combine terms with <code>AND</code>, <code>OR</code> and <code>-exclude</code>, or use regex presets built for logcat. <code>⌘K</code> → <em>Jump to time</em> goes straight to a timestamp.</p>
<img src="assets/readme/filter.webp" width="100%" alt="Filter panel narrowing the log with an AND/OR query">
</td>
<td width="50%" valign="top">
<h3>Read every line properly</h3>
<p>Double-click any line to see JSON, stack traces, XML or URLs formatted. Bookmarks with color tags and notes keep the important lines one key away.</p>
<img src="assets/readme/detail.webp" width="100%" alt="Log line detail showing a JSON response pretty-printed">
</td>
</tr>
</table>

### Your device, from your desk

Drag and drop an APK, AAB or XAPK to install it, take screenshots, type into the device and move clipboard text both ways. A live CPU, memory and jank monitor runs on the same timeline as the signals.

![Device Control panel and the performance monitor](assets/readme/device.webp)

<table>
<tr>
<td width="50%" valign="top">
<h3>Share an investigation</h3>
<p><strong>Session Capsules</strong> pack the logs, bookmarks, filters, signals, device info and <code>mapping.txt</code> into one <code>.logcaton</code> file. A teammate opens it and sees exactly what you saw.</p>
</td>
<td width="50%" valign="top">
<h3>Hand logs to your AI assistant</h3>
<p><strong>Agent Port</strong> serves the live log to AI coding assistants over MCP, so you can ask “why did checkout crash?” and get an answer grounded in the actual lines.</p>
</td>
</tr>
</table>

## All features

- **Filter**: auto package filter · multi-field filters · `AND` `OR` `-exclude` · regex · jump to time
- **Crashes**: 32+ signals plus custom ones · Crash Triage · Retrace · copy crash report
- **Read**: line detail (JSON, stack, XML, URL) · tag colors · bookmarks & notes · 1M-line sessions
- **Device**: drag-and-drop install · launch / stop / uninstall · screenshots · text input · clipboard · performance monitor
- **Files**: open any `adb logcat -v` format · save filtered or raw
- **Share**: Session Capsules (one `.logcaton` file per investigation) · Agent Port (live logs for AI assistants over MCP)
- **Look**: dark / light themes · show, hide or compact columns · English / Korean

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

1. **Connect** a device with USB debugging on, or start an emulator. ADB is bundled.
2. **Pick your app** in the package picker.
3. **Follow the signals.** Click any highlight to jump to the line.

<sub>Installing `.aab` / `.apks` needs Java (JRE 8+). Viewing logs and installing `.apk` / `.xapk` don't.</sub>

## Feedback

The source code is private, so **this repository is LogcatOn's official issue tracker**.

- 🐛 [Report a bug](https://github.com/purpleeddy/logcat-on-releases/issues/new?template=bug_report.yml) with your OS, LogcatOn version and steps to reproduce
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
