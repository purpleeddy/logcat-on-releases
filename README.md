<p align="center">
  <img src="assets/logcat-on-icon.png" width="96" alt="LogcatOn icon">
</p>

<h1 align="center">LogcatOn</h1>

<p align="center">
  <strong>Free Android logcat viewer for macOS · Windows · Linux</strong><br>
  Follow one app across restarts. Jump to the exact line when it crashes or stops responding.
</p>

<p align="center">
  <a href="https://github.com/purpleeddy/logcat-on-releases/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/purpleeddy/logcat-on-releases?display_name=tag&sort=semver"></a>
  <a href="https://github.com/purpleeddy/logcat-on-releases/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads/purpleeddy/logcat-on-releases/total"></a>
  <img alt="Platforms" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-blue">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/license-Free%20(Proprietary%20EULA)-blue"></a>
  <a href="https://logcaton.com/"><img alt="Website" src="https://img.shields.io/badge/website-logcaton-E67E22"></a>
</p>

<p align="center">
  <a href="https://logcaton.com/"><strong>⬇️ Download</strong></a>
  ·
  <a href="https://github.com/purpleeddy/logcat-on-releases/releases">All releases</a>
  ·
  <a href="https://github.com/purpleeddy/logcat-on-releases/issues/new/choose">Report an issue</a>
</p>

[![Jump to the checkout crash from Detected signals, inspect the coupon error in Crash Triage, then revisit the same line from the minimap and performance monitor](assets/readme/crash-demo-v1.6.0.gif)](https://logcaton.com/#demo)

[**LogcatOn v1.6.0**](https://github.com/purpleeddy/logcat-on-releases/releases/tag/v1.6.0) · [Watch the 35-second demo](https://logcaton.com/#demo) · Sample data

## What’s new in 1.6.0

- **Detected signals** lists the newest events first. Open a crash to see the likely cause, evidence, and code to check.
- **Performance Monitor** puts each metric on its own row. Compare app memory, frozen frames, and slow garbage collections with the log.
- After a **reconnect**, LogcatOn fills short gaps automatically. The minimap marks longer gaps and separates logs recorded before you connected.

## Find the crash in logcat

36 built-in signals mark crashes, ANRs and native faults in the gutter, on the minimap, and in **Detected signals**. **Crash Triage** shows the likely cause, the stack frame and what to check next.

![Crash Triage in Detected signals next to a highlighted FATAL EXCEPTION](assets/readme/crash-triage-v1.6.0.webp)

<table>
<tr>
<td width="50%" valign="top">
<a href="https://logcaton.com/#features"><img src="assets/features/search.webp" alt="Filtering payment logs with declined OR timeout" width="100%"></a>
<h3>Filter and search logs</h3>
<p>Filter by message, tag, PID or TID and combine terms with <code>AND</code>, <code>OR</code> and <code>-exclude</code>, or use regex presets built for logcat. In the command palette, choose <em>Go to time</em> to jump to a timestamp.</p>
</td>
<td width="50%" valign="top">
<a href="assets/features/detail.webp"><img src="assets/features/detail.webp" alt="Inspecting a payment response as formatted JSON" width="100%"></a>
<h3>Inspect a log line</h3>
<p>Double-click any line to see JSON, stack traces, XML or URLs formatted. Add notes and color-coded bookmarks to return to important lines.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="assets/features/device-capture.webp"><img src="assets/features/device-capture.webp" alt="Previewing a screenshot of the Brew checkout screen" width="100%"></a>
<h3>Control a connected device</h3>
<p>Drag and drop an APK, AAB or XAPK to install it, take screenshots, type into the device and move clipboard text both ways.</p>
</td>
<td width="50%" valign="top">
<a href="assets/features/monitor.webp"><img src="assets/features/monitor.webp" alt="CPU, memory and jank alongside a crash marker" width="100%"></a>
<h3>Compare performance with the log</h3>
<p>Click a crash marker in the performance monitor to return to the same line in logcat.</p>
</td>
</tr>
<tr>
<td colspan="2">
<h3>Share a debugging session</h3>
<p><strong>Session Capsules</strong> pack logs, bookmarks, filters, signals, and an optional <code>mapping.txt</code> into one <code>.logcaton</code> file. <strong>Agent Port</strong> serves the live log to AI coding assistants over MCP.</p>
</td>
</tr>
</table>

[Watch the feature demos](https://logcaton.com/#features) · [Filter by package](https://logcaton.com/guides/filter-logcat-by-package/) · [Read a crash log](https://logcaton.com/guides/android-crash-logcat/)

## All features

- **Filter**: auto package filter · multi-field filters · `AND` `OR` `-exclude` · regex · Go to time
- **Crashes**: 36 signals plus custom ones · Crash Triage · Retrace · copy crash report
- **Read**: line detail (JSON, stack, XML, URL) · tag colors · bookmarks & notes · 1M-line sessions
- **Device**: drag-and-drop install · launch / stop / uninstall · screenshots · text input · clipboard · performance monitor
- **Files**: open any `adb logcat -v` format · save filtered or raw
- **Share**: Session Capsules (one `.logcaton` file per investigation) · Agent Port (live logs for AI assistants over MCP)
- **Look**: dark / light themes · show, hide or compact columns · English / Korean / Japanese / Simplified Chinese

## Install

Download the build for your OS from the **[website](https://logcaton.com/)** or the [Releases](https://github.com/purpleeddy/logcat-on-releases/releases) page. Updates are delivered in the app.

| Platform | Installer | Portable |
|---|---|---|
| macOS (Universal: Apple Silicon and Intel) | `LogcatOn_*.dmg` | `LogcatOn-*-macos-universal-portable.tar.gz` |
| Windows (x64) | `LogcatOn_*_x64-setup.exe` · `LogcatOn_*_x64_en-US.msi` | `LogcatOn-*-windows-x64-portable.zip` |
| Linux (x64) | `LogcatOn_*_amd64.AppImage` · `.deb` · `.rpm` | `LogcatOn-*-linux-x64-portable.tar.gz` |

> [!NOTE]
> macOS builds are signed and notarized. Windows builds are not code-signed yet, so if SmartScreen shows a warning, choose *More info* → *Run anyway*.

### Getting started

[View Android logs without Android Studio](https://logcaton.com/guides/logcat-without-android-studio/) · [Open a saved logcat file](https://logcaton.com/guides/open-logcat-file/)

1. **Connect** a device with USB debugging on, or start an emulator. ADB is bundled.
2. **Pick your app** in the package picker.
3. **Follow the signals.** Click a crash marker on the minimap to jump to its log line.

<sub>Installing `.aab` / `.apks` needs Java (JRE 8+). Viewing logs and installing `.apk` / `.xapk` don't.</sub>

## Feedback

The source code is private, so **this repository is LogcatOn's official issue tracker**.

- 🐛 [Report a bug](https://github.com/purpleeddy/logcat-on-releases/issues/new?template=bug_report.yml) with your OS, LogcatOn version and steps to reproduce
- 💡 [Request a feature](https://github.com/purpleeddy/logcat-on-releases/issues/new?template=feature_request.yml)

If LogcatOn has helped you track down a bug, you can [buy me a coffee](https://buymeacoffee.com/purpleeddy).

## License

Free for personal and commercial use. LogcatOn is closed-source and distributed under a proprietary EULA, which doesn't allow redistribution, resale or reverse engineering. See [LICENSE](LICENSE).

Bundled open-source components (Android platform-tools/adb, aapt2, bundletool, fonts and more) are listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

<sub>Built with [cladding](https://github.com/qwerfunch/cladding), the integrity layer for AI-coded software.</sub>

---

<details>
<summary><strong>For maintainers — how this repo works</strong></summary>

This repository is the public release hub + website for LogcatOn:

- **Releases** are published here by the private source repo's CI (tag push → multi-platform build → draft release with assets → manual publish).
- **Website**. GitHub Actions builds translated homepages, debugging guides, release downloads and the sitemap into `dist/`. Release events trigger `Deploy Pages`, then `Publish website` builds the current `main` branch. Keep the `github-pages` environment restricted to `main` so older tags cannot overwrite the site. Scheduled builds refresh counters every six hours. Content deployments notify IndexNow. The app updater uses GitHub Releases.
- **Local preview**. Run `npm ci`, `npm run build` and `npm run check:site`, then `python3 -m http.server 8000 --directory dist`. An authenticated `GITHUB_TOKEN` is optional for local release builds.
- **Search verification**. The build places the repository variables `NAVER_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` in the homepage when set. Use the verification values supplied by the respective webmaster accounts. The Google domain property uses DNS verification.
- `LICENSE` and `THIRD-PARTY-NOTICES.md` are mirrored from the source repo — re-sync when they change there.

</details>
