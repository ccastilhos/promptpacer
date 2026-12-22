<h1><img src="docs/readme/banner.png" alt="promptpacer"></h1>

A Claude Code plugin for the **VS Code extension**. It picks the reasoning effort for every prompt, counts down how long
the prompt cache stays warm, shows how full the context is and how much of your 5-hour and 7-day limits you have used,
all in one compact line above the prompt box, in the style of a terminal statusline.

https://github.com/user-attachments/assets/85200762-54d1-4979-b92e-b9b505be3b00

**Full line**: every group Detailed.

![The full line: effort and model, context, usage, project and branch](docs/readme/band-full.png)

**Compact line**: every group Compact.

![The Compact line, with the effort as the arrow after the model](docs/readme/band-compact.png)

In Compact the effort is the arrow after the model, and the model takes the level's colour. Every group, item,
separator and frame can be moved, hidden or restyled from the settings menu below. Nothing to edit by hand.

![The Compact line when the context is getting full](docs/readme/band-compact-warm.png)
![Effort, model and context only, with usage hidden](docs/readme/band-no-usage.png)

## Settings menu

Open it with `⚙` or `/promptpacer settings`. Changes apply when you press Save; the panel stays open so you can see
them.

**Effort**

- Slider: Cheapest, Cheaper, Balanced, Smarter, Smartest. Tips the judge's close calls; sure calls stay.
- Minimum and Maximum: Auto never picks below or above these (low, medium, high, xhigh, max).

**Model**

- Cheaper when it can (experimental, off): simple prompts may run on Haiku or Sonnet.
- Compact with: Haiku 5.5 (default, much cheaper), Sonnet 5.5 or 5.6, Opus 5.5 or 5.6, or the chat's own model.
- ⭳ Compact and ⇄ Handoff: open those bars now.

**Alerts**

- Handoff skill: promptpacer writes the handoff itself, or a skill of yours does.
- ⇄ Handoff button: When advised (Haiku says a fresh chat would pay off) or Always.
- Compact alert at: the context share that raises the alert (10–90%, default 70%).
- Context alert, Running low alert (a usage limit is close), Cold cache alert: on or off each.

**Look**, in three sub-tabs:

- *Groups*: one card per group (✦ Effort and model, 🧠 Context, 🕚 Usage, 📁 Project and branch). In each card:
  - Show: Detailed, Compact or Hidden.
  - ▲ ▼: the group's place in the line's order.
  - New line: on, the group starts a line of its own; off, it sits next to the group before it.
  - Join the group above: the group shares the frame of the one before it.
  - Items, each on or off and in the order you choose:
    - Context: ⏳ Time, 💰 Cost, ± Lines, 🧠 Share used, 🞚 Tokens.
    - Usage: 🕚 5h window, 📅 7d window, ▰ Bar, % Share, ↻ Reset, and whether usage also goes to the VS Code status
      bar.
    - Project and branch: 📁 Project, 🌿 Branch, ✎ Git status.
- *Style*:
  - Frame: None, `[ ]`, `⟨ ⟩`, `⟪ ⟫`, `⦗ ⦘`, `⟮ ⟯`, Border, Box `┌─┐`, Box round `╭─╮`, Box double `╔═╗`, Box bold `┏━┓`.
  - Separator between items: None, Dot ·, Bullet •, Bar |, Thick bar ┃, Double bar ‖, Dotted bar ⁞, Dashed bar ┆,
    Triple bar ⫼, Slash /.
  - Group separator: Space or any of the separators above.
  - Appearance: Match Claude Code, Dark or Light.
  - Theme (accent colour): Violet, Claude orange or Cherry blossom.
  - Judge line: who picked the effort and how sure.
- *Buttons*: show or hide ⚡ Auto, ⭳ Compact and ⚙ Settings. Without ⚙, type `/promptpacer settings`.

<p>
  <img src="docs/readme/settings-groups.png" width="32%" alt="Look › Groups: one card per group">
  <img src="docs/readme/settings-style.png" width="32%" alt="Look › Style: frame, separators, appearance and theme">
  <img src="docs/readme/settings-buttons.png" width="32%" alt="Look › Buttons">
</p>

**Judge**

- ⚡ Effort: Auto (the judge picks the effort for each prompt) or Chat's effort (no judge: the line shows the effort and
  model Claude Code has on, under a grey ✦).
- Judge: Haiku only, or Haiku plus Jev (see [Judges and privacy](#judges-and-privacy)).
- Jev key: paste a TypeSafe key.
- Helpers: the judge also picks the effort of each subagent.
- Test the judge: sends one sample prompt and says what came back and how fast.

The panel's header also has Check for updates and Report a bug.

## Only the status line

promptpacer works as a plain status line too, with no judge:

1. Settings › Judge › ⚡ Effort: Chat's effort. No prompt is judged.
2. Settings › Model › Cheaper when it can: off (the default). With it on, the judge still runs to pick the model.
3. Then either:
   - keep ✦ Effort and model shown: it shows the effort and model Claude Code has on, under a grey ✦; or
   - set ✦ Effort and model to Hidden in Look › Groups, for cache, context, usage and project alone.
4. Optional: hide the ⇄ Handoff button (`hide` with `handoff`). Above 30% context, promptpacer otherwise asks Haiku
   every second prompt whether a fresh chat would pay off; with the button hidden it never asks.

Compaction is still written by Haiku 5.5 unless Settings › Model › Compact with names another model.

## What you get

**Automatic effort.** Before each prompt goes out, a small judge (Haiku 5.5, on your own Claude login, no key) reads it
and picks the effort: a quick question gets Low, a large refactor gets High. Short follow-ups such as "go" or "ok" keep
the effort already picked. You can lean the judge cheaper or smarter, and set a floor and a ceiling.

![The line while the judge is deciding](docs/readme/band-deciding.png)

**A line you can read at a glance.** The default line shows:

| Item                   | Key                 | Default | Shows                                                                                                                      |
| ---------------------- | ------------------- | :-----: | -------------------------------------------------------------------------------------------------------------------------- |
| `✦ Medium`          | effort              |   on   | The effort picked for this prompt. `Deciding` while the judge thinks                                                     |
| `🞸 Opus`            | model               |   on   | The model the chat runs on                                                                                                 |
| `⏳ 58m`             | `time`            |   on   | Time until the prompt cache goes cold. After that, the next message pays full price to re-read the chat                    |
| `🧠 42%`             | `pct`             |   on   | Context used, measured up to the auto-compact point, not the full window. Green below 50%, yellow, red past the swamp line |
| `🞚 168k`            | `tokens`          |   on   | Context in tokens                                                                                                          |
| `💰 $0.42`           | `cost`            |   off   | Session cost as Claude Code reports it (on a subscription, an API-equivalent estimate)                                     |
| `+124 -37`           | `lines`           |   off   | Lines added and removed in this chat, the same count as the VS Code extension's                                            |
| `🕚 21% ↻ 1h 10m`   | `five`            |   on   | 5-hour limit: bar, share used, time until reset                                                                            |
| `📅 30% ↻ 5d 3h`    | `seven`           |   on   | 7-day limit: bar, share used, time until reset                                                                             |
| `📁 project 🌿 main` | `name` `branch` |   off   | Folder and git branch of the chat                                                                                          |
| `✎3 ?2 ↑1 ↓2 ✕1` | `git`             |   off   | Git status: changed, untracked, ahead, behind, conflicts                                                                   |

The usage bars turn yellow at 70% and red at 90%.

Usage can also go to the VS Code status bar, next to Claude Code, with a [small extension](#usage-in-the-status-bar):

![The 5-hour and 7-day usage in the VS Code status bar](docs/readme/status-bar.png)
![The same, in a window with no folder open](docs/readme/status-bar-blue.png)

**Effort levels.** In the Compact look the effort is an arrow after the model, and the model takes the level's colour:

| Level  | Arrow | Colour |
| ------ | :---: | ------ |
| low    | $\color{#808080}{\Large\downarrow}$ | grey |
| medium | $\color{#5fafff}{\Large\rightarrow}$ | blue |
| high   | $\color{#ffd700}{\Large\nearrow}$ | yellow |
| xhigh  | $\color{#ff8700}{\Large\uparrow}$ | orange |
| max    | $\color{#ff0000}{\Large\upuparrows}$ | red |

**Buttons.** `⚡ Auto` switches between Auto and Chat's effort (dimmed on Chat's effort). Changing the effort yourself in the extension
also turns Auto off: your pick always wins. `⭳ Compact` compacts the chat, with an optional note on what the summary
should keep. When Haiku thinks a fresh chat would pay off, a Handoff button appears with the reason. `⚙` opens the\
settings.

![The Compact bar, with an optional note for the summary](docs/readme/bar-compact.png)
![The Handoff bar: Quick or Full, then Go](docs/readme/bar-handoff.png)
![The Handoff button next to the line when a fresh chat would pay off](docs/readme/band-handoff-button.png)

**Alerts.** One-line bands above the prompt when the cache has gone cold on a big chat, when the context is getting
swamped, when a 5-hour or weekly limit passes 80%, and when your judge stops answering. Each can be switched off.

![Cache went cold](docs/readme/alert-cold.png)
![Chat swamped](docs/readme/alert-swamped.png)
![Running hot: a usage limit is close](docs/readme/alert-hot.png)
![Judge down](docs/readme/alert-judge-down.png)

**Cheaper compaction.** Every compaction, `/compact` and the automatic one included, is written by Haiku 5.5 by default.
If the model you picked fails, Claude Code compacts as usual. Switch it in Settings › Model › Compact with.

## Requirements

| Requirement                   | Notes                                                             |
| ----------------------------- | ----------------------------------------------------------------- |
| Claude Code VS Code extension | Recent version with plugin UI support                             |
| Claude Code CLI on `PATH`   | Optional. Used only by the in-chat Update button                  |
| `git`                       | Optional. Branch and git status on the line, and the update check |

The plugin still draws in the desktop app and the terminal, with the original effortless look there. The one-line
layout and the settings panel described here are for VS Code.

## Install

Type these two lines in the Claude Code chat box:

```text
/plugin marketplace add ccastilhos/promptpacer
```

```text
/plugin install promptpacer@promptpacer
```

Or in a terminal:

```bash
claude plugin marketplace add ccastilhos/promptpacer
claude plugin install promptpacer@promptpacer
```

Then run `/reload-plugins` or reload the VS Code window. A short setup opens above the prompt the first time.

If you have the original `effortless` installed, uninstall it first: both draw in the same
place. Settings do not carry over from it.

### Usage in the status bar

A plugin cannot draw in VS Code's status bar, so that part is a small VS Code extension, in
[`vscode-status-bar/`](vscode-status-bar). It comes with promptpacer: at the start of a chat in VS Code, the plugin
installs it if it is missing and updates it if it is older, with VS Code's own `code` command. After an update, reload
the window.

To do without it, switch off Settings › Look › Groups › 🕚 Usage › In the status bar, then uninstall the extension if it
is already there. Uninstalling promptpacer leaves the extension: remove it in VS Code's Extensions view.

If it does not show up (`code` is not on the PATH, for example), download
[`claude-barra.vsix`](vscode-status-bar/claude-barra.vsix) and run Extensions: Install from VSIX in VS Code. The
extension only reads `~/.claude/promptpacer-status.json`; it sends nothing.

## Settings as plugin options

Every option is also a plugin setting, so `/plugin configure promptpacer@promptpacer` works too:

| Setting                                                                                     | Default                                 | Values                                                                                                                       |
| ------------------------------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `mainMode` / `ctxMode` / `useMode` / `whereMode`                                    | detailed / detailed / detailed / hidden | `detailed` `compact` `hidden`                                                                                          |
| `groupOrder`                                                                        | `main,ctx,use,where`            | the groups in the line's order, comma-separated |
| `mainLine` / `ctxLine` / `useLine` / `whereLine`                                    | `new` / `same` / `new` / `new`  | `new` (starts a line) or `same` (next to the group before) |
| `mainPos` / `ctxPos` / `detailRows` / `where`                                       | `1s` / `1e` / `2s` / `3s`       | the older layout (line `1`–`3`, start `s` or end `e`), read only while `groupOrder` is not set                                                                                |
| `ctxOrder`                                                                                | `time,cost,lines,pct,tokens`          | comma-separated item keys                                                                                                    |
| `useOrder`                                                                                | `five,seven`                          | comma-separated item keys                                                                                                    |
| `whereOrder`                                                                              | `name,branch,git`                     | comma-separated item keys                                                                                                    |
| `frame`                                                                                   | `square`                              | `none` `square` `angle` `dangle` `tort` `round2` `border` `boxsingle` `boxround` `boxdouble` `boxbold` |
| `sep`                                                                                     | `dot`                                 | `none` `dot` `bigdot` `bar` `thickbar` `double` `tdots` `dashed` `slashes` `slash`                       |
| `groupSep`                                                                                | `space`                               | the `sep` values, with `space` for none                                                                                  |
| `showCost` / `showLines` / `whereGit`                                                 | `off`                                 | `on` `off`                                                                                                               |
| `ctxPct` / `ctxTokens` / `use5h` / `use7d` / `useBar` / `usePct` / `useReset` | `on`                                  | `on` `off`                                                                                                               |
| `btnAuto` / `btnCompact` / `btnSettings`                                              | `on`                                  | `on` `off`                                                                                                               |
| `effortBias`                                                                              | `0`                                   | `-2` cheaper to `2` smarter                                                                                              |
| `effortFloor` / `effortCeiling`                                                         | `low` / `max`                       | `low` `medium` `high` `xhigh` `max`                                                                                |
| `swampAt`                                                                                 | `70`                                  | context percent for the swamp alert                                                                                          |
| `compactWith`                                                                             | `haiku`                               | `haiku` `sonnet` `opus` `session`                                                                                        |
| `hide`                                                                                    | `reason`                              | comma-separated: `handoff` `timer` `reason` `swamp` `hot` `cold`                                                 |

## Judges and privacy

| Judge                     | Needs                                  | What leaves your machine                                                                                                                           |
| ------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Haiku** (default) | nothing, runs on your Claude login     | your prompt and the end of the last reply, to Anthropic, like any Claude Code request                                                              |
| **Jev** (optional)  | a TypeSafe API key you give the plugin | the first 4,000 characters of your prompt, the first 400 of your previous message and the last 2,000 of the previous reply, to `api.typesafe.ai` |

Jev is a third-party service, and those texts can contain code. It is used only when you give the plugin a key: in
`/plugin configure promptpacer@promptpacer` (kept in Claude Code's secure storage) or pasted in the
settings panel (written in plain text to `~/.config/jev/.env`). A `TYPESAFE_API_KEY` in your environment, or a key
file the plugin did not write, is never read. With the judge set to `haiku`, no key is used even if one is set.

## Network, programs and files

Everything the plugin sends, fetches, runs or writes.

**Network**

- **Effort judging, Anthropic** (Haiku 5.5, your login): each prompt, unless Auto is off.
- **Effort judging, TypeSafe** (`https://api.typesafe.ai/v1/systemone`): each prompt, only with a TypeSafe key (see above).
- **Release check**: at load, then every 6 hours. A `git fetch` of `https://github.com/ccastilhos/promptpacer.git`, or `https://api.github.com/repos/ccastilhos/promptpacer/contents/public.json` if git fails.
- **Original's release check** (`https://api.github.com/repos/HeyCubit/effortless/contents/public.json`): with the release check, to say in Settings when the original has a newer release. Nothing is installed from it.

**Programs**

- **`git status`** in the chat's folder: at most every 10 s, only when the Project and branch group is shown.
- **`claude plugin marketplace update` / `claude plugin update`**: when you press Update, and `marketplace update` when the git release check fails.
- **`code --list-extensions`** (through `cmd` on Windows): at the start of each chat in VS Code, unless In the status bar is off. **`code --install-extension`** with the plugin's own `claude-barra.vsix`: when the extension is missing or older.
- **`cp -R`** (macOS, Linux) or **`robocopy`** (Windows), from the installed version's folder to the one the chat runs from: after an Update, only when the two differ.

**Files**

- **`~/.claude/promptpacer-status.json`**: in VS Code, when the 5-hour or 7-day usage changes. Holds the usage and whether to show it, plus the chat's id and the time, for the [extension](#usage-in-the-status-bar) that shows it in the status bar. All chats write the same file; the newest wins.
- **`~/.config/jev/.env`**: only when you paste a TypeSafe key in the panel.
- **`HANDOFF.md`** in your project: only on a Full handoff.
- **`promptpacer-bench-<time>.md` / `.json`** in the chat's folder: only when you run `/promptpacer bench`.
- **`<plugins>/data/promptpacer-release-check/`**: a small git folder for the release check.
- **`~/.claude/promptpacer-render-<chat>.log`** and the file in `PROMPTPACER_LOG`: only when you set the `PROMPTPACER_LOG` environment variable, for debugging.

Report a bug, in the settings panel, copies the link to a new issue in this repository; it opens nothing by itself.

## Updating

When a new release is out, a card above the prompt offers Update or Later. Update runs `claude plugin marketplace update` and `claude plugin update` and reloads the plugin in the chat you pressed it in. Settings › Check for updates
looks right away.

By hand:

```bash
claude plugin marketplace update promptpacer
claude plugin update promptpacer@promptpacer
```

## Commands

| Command                                             | Does                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------ |
| `/promptpacer settings`                           | opens the settings panel                                                 |
| `/promptpacer setup`                              | runs the first-time setup again                                          |
| `/promptpacer auto`                               | Auto on or off                                                           |
| `/promptpacer handoff` / `handoff full`         | hands off to a fresh chat without the button                             |
| `/promptpacer stats`                              | what the prompts Auto steered cost this session, per effort              |
| `/promptpacer cold`, `swamp`, `hot`, `down` | shows that alert now, to try it                                          |
| `/promptpacer bench`                              | scores your judges on the labelled prompts in `bench/judge-cases.json` |
| `/promptpacer debug`                              | what the plugin sees, and the model and effort of the last request       |
| `/promptpacer update`                             | checks for a new version now                                             |

## Uninstall

```bash
claude plugin uninstall promptpacer@promptpacer
claude plugin marketplace remove promptpacer
```

Then delete the files listed in [Network, programs and files](#network-programs-and-files) if you want them gone.

## Development

```bash
claude plugin validate .
bash tools/test.sh            # the test suite, on a copy of the working tree
claude --plugin-dir .         # run Claude Code with this checkout as the plugin
```

The code is in [`hooks/`](hooks/). Like any Claude Code plugin it runs on your machine: read it before you install.

## Credits and license

Based on [effortless](https://github.com/HeyCubit/effortless) by HeyCubit. MIT licensed: see [LICENSE](LICENSE).

## Support

promptpacer is free and open source. If it is useful to you, a coffee helps me keep it updated.

[![Buy me a coffee](https://img.buymeacoffee.com/button-api/?text=Buy%20me%20a%20coffee&emoji=%E2%98%95&slug=ccastilhos&button_colour=FFDD00&font_colour=000000&font_family=Cookie&outline_colour=000000&coffee_colour=ffffff)](https://buymeacoffee.com/ccastilhos)
