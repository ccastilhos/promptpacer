# Changelog

All notable changes to promptpacer. Versions follow [Semantic Versioning](https://semver.org).

## 1.2.0 — 2026-12-22

### Added

- The VS Code extension that shows the 5-hour and 7-day usage in the status bar comes with the plugin
  (`vscode-status-bar/`, 0.0.2). promptpacer installs it at the start of a chat in VS Code and updates it with each
  release, unless In the status bar is off in Settings.

### Fixed

- Status bar extension: switching off In the status bar in Settings hides the usage.

## 1.1.1 — 2026-12-21

### Fixed

- VS Code: the "Updated" card no longer opens a large dark block, and Share is a button.

## 1.1.0 — 2026-12-21

- Compact with also offers Sonnet 5.6 and Opus 5.6.
- Auto picks the effort on Sonnet 5.6 and Opus 5.6 too (it was paused there).
- A simple prompt routed to a cheaper Sonnet or Opus now goes to 5.6.

### Fixed

- VS Code: a setting saved in one chat reaches the others without a reload.
- VS Code: groups sit 4 px apart, as the space between plugins.

## 1.0.0 — 2026-12-16

First release. promptpacer is based on [effortless](https://github.com/HeyCubit/effortless) 1.72.0 by HeyCubit and
rebuilt for the Claude Code **VS Code extension**.

### Added

- One configurable line above the prompt box, in the style of a terminal statusline: effort and model, prompt cache
  countdown, context share and tokens, session cost, lines changed, 5-hour and 7-day usage, project, branch and git
  status.
- Four groups (Effort and model, Context, Usage, Project and branch), each Detailed, Compact or Hidden. Groups move
  with ▲ ▼, start a new line or sit next to the one before, and can share a frame. Items inside a group can be turned
  on or off and reordered.
- Separators, frames, light or dark appearance and three accent themes.
- Detailed shows the model with its version (Opus 5.5); Compact shows the effort as a coloured arrow after the model.
- ⚡ Effort: Auto (the judge picks the effort for each prompt) or Chat's effort (no judge: the line follows Claude
  Code's own effort and model, under a grey ✦). promptpacer can run as a plain status line.
- Lines added and removed counted the same way as the VS Code extension's +N −M.
- Usage in the VS Code status bar, next to Claude Code.
- Compact with Haiku 5.5 (default), Sonnet 5.5, Opus 5.5 or the chat's own model.
- A settings panel inside the chat (`⚙` or `/promptpacer settings`), with tabs for Effort, Model, Alerts, Look and
  Judge. No file to edit by hand.

### Kept from effortless

- The effort judge (Haiku 5.5 on your own Claude login, or Haiku plus Jev).
- Compact and Handoff bars, and the alerts for a cold cache, a swamped chat, a limit close to its end and a judge that
  stops answering.
