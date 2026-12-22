// The pure parts and shared state of the plugin; register.tsx holds the hooks and reads these through imports.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, ModelForkResult, Register, RenderChildren, RenderInput } from 'claude-code'

import type { AgentRec, Effort, HandoffAfter, HandoffChoice, ModelKey, Pick, SettingsDraft, Spent } from '../types'
import { agentsPane, demoAgents, demoFiles, demoSteps, importsOf, relPath, toolLine, touchOf, withTouch, withWaits } from './agents'
import { ART_COLUMNS, ART_FRAME_MS, ART_MIN_WIDTH, ART_ROWS, type ArtKind, artFrame, MOVING } from './art'
import { MARK_SVG } from './brand-mark'
import { accent, type Els, isLight, setLight, setTheme, type SvgEl, themedEls, type ThemeName, THEMES, tintHex } from './theme'
import { PILL_H, stepsFromTodos, thinkingSvg, THINK_W, withTaskCreated, withTaskUpdated } from './progress'
import { BRAND_SVG, HANDOFF_SVG, INTRO_SVG } from './svgs'
export * from './svgs'


// The ladders the two sliders walk, cheapest first.
export const MODELS: { key: ModelKey; label: string; long: string; id: string }[] = [
  { key: 'haiku', label: 'Haiku', long: 'Haiku 5.5', id: 'claude-haiku-5-5' },
  { key: 'sonnet', label: 'Sonnet', long: 'Sonnet 5.6', id: 'claude-sonnet-5-6' },
  { key: 'opus', label: 'Opus', long: 'Opus 5.6', id: 'claude-opus-5-6' },
  { key: 'fable', label: 'Fable', long: 'Fable 5.1', id: 'claude-fable-5-1' },
]
// Who can write a compaction, besides the chat's own model. The plain 'sonnet' and 'opus' stay 5.5, as saved settings mean.
export const COMPACT_WRITERS = [
  { value: 'haiku', label: 'Haiku', long: 'Haiku 5.5', id: 'claude-haiku-5-5' },
  { value: 'sonnet', label: 'Sonnet', long: 'Sonnet 5.5', id: 'claude-sonnet-5-5' },
  { value: 'opus', label: 'Opus', long: 'Opus 5.5', id: 'claude-opus-5-5' },
  { value: 'sonnet-5-6', label: 'Sonnet', long: 'Sonnet 5.6', id: 'claude-sonnet-5-6' },
  { value: 'opus-5-6', label: 'Opus', long: 'Opus 5.6', id: 'claude-opus-5-6' },
]
export const EFFORTS: Effort[] = ['low', 'medium', 'high', 'xhigh', 'max']
// What one token costs relative to an uncached input token, the same ratios on every Claude model. Measured over
// 80k requests of real Claude Code use, cache reads are about 76% of a session's cost, cache writes 16% and output 8%: effort
// mostly changes how many tool calls a prompt makes, not what one answer writes, so all four are counted.
export const WEIGHT = { input: 1, write: 1.25, read: 0.1, out: 5 }
// Changing effort between two requests keeps the prompt cache on these models only. On Fable 5.1 and older Opus
// the next request rewrote 56-100% of the cache (measured), which costs more than any effort can save.
export const cacheSafe = (modelId: string) => /(opus|sonnet)-5-[56]/.test(modelId)
/**
 * The surface's element table, themed. VS Code's webview does not paint an absolutely placed layer over the art the way
 * the desktop app does, so the blank buttons laid over drawn icons there took no clicks: on vscode the table goes
 * without Svg, and every band takes the plain path with labelled buttons in the flow.
 */
export function surfaceEls<E extends { surface: string }>($: EngineInterface, e: E) {
  const els = $.ui.resolve(e as never) as Record<string, unknown>
  if (e.surface !== 'vscode') return themedEls(els) as Els
  const { Svg: _svg, ...plain } = els
  return themedEls(plain) as Els
}

/** Takes the theme the settings name; the accent and every drawing follow it. */
export function applyTheme() {
  setTheme(config.theme)
  FLASH_COLOR = tintHex('#9b7bff')
  // The panel greys lean blue beside the violet; with Claude orange they are the app's own neutral greys.
  const neutral = config.theme !== 'violet'
  DASH_BG = neutral ? '#151515' : '#141416'
  DASH_EDGE = neutral ? '#2a2a2a' : '#2a2a2f'
  DASH_HEAD = neutral ? '#191919' : '#18181b'
  CARD_HOVER = neutral ? '#1c1c1c' : '#1c1c20'
  CARD_HOVER_EDGE = neutral ? '#3b3b3b' : '#3b3b42'
  HOVER_BOX = neutral ? '#2b2b2b' : '#2b2b2f'
  applyAppearance()
}

// Claude Code's own theme, read from its /config row: a light one turns everything light when appearance is auto.
export let claudeIsLight = false
export let appearanceCheckedAt = -Infinity
export function applyAppearance() {
  setLight(config.appearance === 'light' || (config.appearance === 'auto' && claudeIsLight))
}
/**
 * A save in one chat does not reload the others in the VS Code extension: each chat reads the plugin's /config rows
 * again here and redraws when one changed, so a setting saved in one chat shows in all of them.
 */
async function refreshSettings($: EngineInterface, rows: { key: string; value?: unknown }[]) {
  const live: Record<string, unknown> = {}
  for (const row of rows) if (row.key.startsWith('promptpacer.')) live[row.key.slice('promptpacer.'.length)] = row.value
  if (!Object.keys(live).length) return
  const kept = (await $.store.get('savedSettings').catch(() => null)) as Record<string, string> | null
  const next = { ...readConfig({ ...pluginOptions, ...live, ...(kept ?? {}) }), typesafeKey: config.typesafeKey }
  if (JSON.stringify(next) === JSON.stringify(config)) return
  config = next
  applyTheme()
  $.ui.invalidate('ui.render')
}
/** Reads Claude Code's theme row (at most every few seconds) and redraws when light or dark changed. */
export async function refreshAppearance($: EngineInterface) {
  const now = await $.clock.now().catch(() => Date.now())
  if (now - appearanceCheckedAt < 4000) return
  appearanceCheckedAt = now
  const rows = await $.config.list().catch(() => [])
  await refreshSettings($, rows)
  const value = rows.find(row => row.key === 'theme')?.value
  const lightNow = typeof value === 'string' && value.startsWith('light')
  if (lightNow === claudeIsLight) return
  claudeIsLight = lightNow
  applyAppearance()
  $.ui.invalidate('ui.render')
}
export const brandBg = () => tintHex('#15121f')
export const brandEdge = () => tintHex('#4a3f80')
// The settings panel's header bar: a shade lighter than the panel, so it reads as a title bar.
export const brandHead = () => tintHex('#221c3a')
// The box behind the level while it is hovered: the grey of the app's own pills.
export let HOVER_BOX = '#2b2b2f'
export const EFFORT_LABELS: Record<Effort, string> = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'XHigh', max: 'Max' }
// VS Code: an arrow and a colour per level (the colours of a terminal statusline).
export const VS_EFFORT: Record<Effort, { icon: string; color: string }> = {
  low: { icon: '⭣', color: '#808080' },
  medium: { icon: '⭢', color: '#5fafff' },
  high: { icon: '⭧', color: '#ffd700' },
  xhigh: { icon: '⭡', color: '#ff8700' },
  max: { icon: '⮅', color: '#ff0000' },
}

// Auto is two switches. `isAuto` is effort (the name stays: it is what the store and state hold);
// `isAutoModel` lets the judge suggest another model and starts off.
export const isAuto = atom({ plugin: 'promptpacer', key: 'isAuto' } as const, true)
export const JEV_TIMEOUT_MS = 3000
export const JEV_URL = 'https://api.typesafe.ai/v1/systemone'
export const EMPTY_SPENT: Spent = { prompts: 0, requests: 0, input: 0, write: 0, read: 0, out: 0, byEffort: {}, judge: { jev: 0, haiku: 0, ms: 0, tokens: 0 }, moved: 0, redone: 0, helpers: { runs: {}, requests: 0, cost: 0 } }
export const SWITCHED_MS = 2500
// The prompt cache lives this long after the last request read or wrote it. A response may say which lifetime its
// cache writes got (usage.cache_creation: ephemeral_1h / ephemeral_5m); until one does, 1 hour is assumed: 99% of
// the cache writes in 80k requests of real Claude Code use (289k of 292k) were 1 hour.
export const CACHE_TTL = { '5m': 5 * 60_000, '1h': 60 * 60_000 } as const
export const CACHE_TICK_MS = 15_000
// Under this much time left the countdown turns amber: send now, or pay to write the whole context again.
// Shown minutes at or under these turn the countdown yellow, then red: grey while there is time, yellow at 20, red at 5.
export const CACHE_YELLOW_MIN = 20
export const CACHE_RED_MIN = 5
export const ICE = '#7cc4ff'
export const ICE_BG = '#0e1820'
export const ICE_EDGE = '#2f5c80'
export const BOG = '#a7c98f'
export const BOG_BG = '#111710'
export const BOG_EDGE = '#3e5a33'
export const EMBER = '#f08a3c'
export const EMBER_BG = '#1a110c'
export const EMBER_EDGE = '#6a3418'
export const SLATE = '#b4b8c4'
export const SLATE_BG = '#12141b'
export const SLATE_EDGE = '#39415a'
export const YELLOW = '#e0a33a'
export const RED = '#e5534b'
export const isAutoModel = atom({ plugin: 'promptpacer', key: 'isAutoModel' } as const, false)
export type Pos = '1s' | '1e' | '2s' | '2e' | '3s' | '3e'
export type LineBreak = 'same' | 'new'
export type Mode = 'detailed' | 'compact' | 'hidden'
export const pick = atom({ plugin: 'promptpacer', key: 'pick' } as const, null)
export const isJudging = atom({ plugin: 'promptpacer', key: 'isJudging' } as const, false)
export const suggestion = atom({ plugin: 'promptpacer', key: 'suggestion' } as const, null)
export const appEffort = atom({ plugin: 'promptpacer', key: 'appEffort' } as const, null)
export const model = atom({ plugin: 'promptpacer', key: 'model' } as const, null)
// The last change Auto made to the effort, shown for a moment as "Low → High" and then cleared.
export const switched = atom({ plugin: 'promptpacer', key: 'switched' } as const, null)
// What the prompts Auto steered cost this session, measured, and what judging them took.
export const saved = atom({ plugin: 'promptpacer', key: 'saved' } as const, EMPTY_SPENT)
// True while the session runs a model where Auto must not change effort (see cacheSafe).
export const paused = atom({ plugin: 'promptpacer', key: 'paused' } as const, false)
// How long the main conversation's prompt cache stays warm, in whole minutes left: null before the first response,
// 0 once it has gone cold. Updated only when the minute changes, so the footer redraws once a minute at most.
export const cacheLeft = atom({ plugin: 'promptpacer', key: 'cacheLeft' } as const, null)
export const cacheMemo = atom({ plugin: 'promptpacer', key: 'cacheMemo' } as const, null)
export const isCompacting = atom({ plugin: 'promptpacer', key: 'isCompacting' } as const, false)
// The compact bar: open after Compact is pressed, with a field for what the summary should keep.
export const compactAsk = atom({ plugin: 'promptpacer', key: 'compactAsk' } as const, false)
export const COMPACT_FADE_MS = 450
/** The swamped band's colours over the compact bar, fading to nothing: the band seems to turn from green to violet. */
export function compactFadeSvg(elapsedMs: number): string {
  return inPhase(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="240" viewBox="0 0 1600 240" preserveAspectRatio="none"><style>.f{animation:f ${COMPACT_FADE_MS / 1000}s ease-out forwards}@keyframes f{from{opacity:1}to{opacity:0}}</style><rect class="f" width="1600" height="240" fill="${BOG_BG}"/></svg>`, elapsedMs)
}
// The person closed the cold band; it comes back the next time the cache goes cold.
// The test pane of /promptpacer try pane.
// Where a handoff is: null idle, writing (the handoff turn runs), clearing (clear and resend).
export const handoffStage = atom({ plugin: 'promptpacer', key: 'handoffStage' } as const, null)
// The handoff bar above the prompt, open with the choice shown in it, or null.
export const handoffPick = atom({ plugin: 'promptpacer', key: 'handoffPick' } as const, null)
// The context is swamped: tokens read per request, or null below the line. Drives the swamp band.
export const swamped = atom({ plugin: 'promptpacer', key: 'swamped' } as const, null)
// Why Haiku thinks a handoff would suit now, or null. It lights Handoff and says why; there is no percent threshold.
export const handoffAdvice = atom({ plugin: 'promptpacer', key: 'handoffAdvice' } as const, null)
// The swamp band was closed at this many tokens; it comes back once the context has grown well past it.
// The handoff card above the prompt: shown from the start of a handoff, and once it lands ('done' in the
// cleared chat, 'copied'). It goes with the next message, its ✕, or HANDOFF_CARD_MS after it was set.
export type HandoffCard = { kind: 'writing' | 'done' | 'copied' | 'compacting' | 'compacted'; full: boolean; at: number; seen: boolean }
// Kinds still under way: they stay until they land, with moving art. Compacting shares the card with the handoff.
export const cardRunning = (kind: HandoffCard['kind']) => kind === 'writing' || kind === 'compacting'
// Kinds that landed well: the card turns green with a checkmark.
export const cardLanded = (kind: HandoffCard['kind']) => kind === 'done' || kind === 'compacted'
export const handoffCard = atom({ plugin: 'promptpacer', key: 'handoffCard' } as const, null)
export const updateCard = atom({ plugin: 'promptpacer', key: 'updateCard' } as const, null)
export const HANDOFF_CARD_MS = 2 * 60_000

export async function setHandoffCard($: EngineInterface, kind: HandoffCard['kind'], full: boolean, seen = false) {
  const at = await $.clock.now()
  await update($, handoffAdvice, () => null)
  await update($, handoffCard, () => ({ kind, full, at, seen }))
  // Gone after a while even with no reply; a timer that dies with its request leaves the next reply to clear it.
  if (!cardRunning(kind)) {
    try {
      $.clock.after(HANDOFF_CARD_MS, () => void update($, handoffCard, card => (card && card.at === at ? null : card)))
    } catch {}
  }
}

// The newest reply's text, so the warning card goes under its last block and nowhere else.
export const lastAnswer = atom({ plugin: 'promptpacer', key: 'lastAnswer' } as const, '')
export const lastTurn = atom({ plugin: 'promptpacer', key: 'lastTurn' } as const, null)
export const swampHiddenAt = atom({ plugin: 'promptpacer', key: 'swampHiddenAt' } as const, null)
// The first-run setup is not done: the footer offers "Setup".
export const setupPending = atom({ plugin: 'promptpacer', key: 'setupPending' } as const, false)
// Why the judge the person picked is failing (Haiku stands in), or null when it works.
// The promptpacer settings panel is open above the prompt.
export const settingsOpen = atom({ plugin: 'promptpacer', key: 'settingsOpen' } as const, false)
// What was changed in the panel and not saved yet, by field; Save applies it all, the cross drops it.
// The user and plugin skills, read when the settings panel opens.
export const installedSkills = atom({ plugin: 'promptpacer', key: 'installedSkills' } as const, [])
export const settingsDraft = atom({ plugin: 'promptpacer', key: 'settingsDraft' } as const, {})
export const judgeDown = atom({ plugin: 'promptpacer', key: 'judgeDown' } as const, null)
// Which part of the settings panel is open: null for the cards.
export type SettingsCard = 'effort' | 'model' | 'judge' | 'handoff' | 'show'
// VS Code draws the settings as a pane (a plain list), not as a band above the prompt: the band only has a few rows.
export const SETTINGS_PANE = 'promptpacer-settings'
// VS Code pane controls: a picture says what the control is, a blank Button over it takes the press (a plain Button there is drawn as an underlined link).
export const FIGURE_SPACE = ' '
export const NO_PLATE = { backgroundColor: '#0000' }
export const switchSvg = (isOn: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="22" viewBox="0 0 40 22"><rect x="0" y="1" width="40" height="20" rx="10" fill="${isOn ? accent() : '#5b5a66'}"/>` +
  `<circle cx="${isOn ? 30 : 10}" cy="11" r="8" fill="#ffffff"/></svg>`
export const chipSvg = (label: string, isOn: boolean, w: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="26" viewBox="0 0 ${w} 26"><style>.t{font:600 12px system-ui,sans-serif;fill:${isOn ? '#ffffff' : '#a1a1aa'}}</style>` +
  `<rect x="0" y="0" width="${w}" height="26" rx="13" fill="${isOn ? accent() : '#2a2a31'}"/><text class="t" x="${w / 2}" y="17" text-anchor="middle">${label}</text></svg>`
export const stopSvg = (isOn: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="24" viewBox="0 0 28 24"><line x1="0" y1="12" x2="28" y2="12" stroke="#3f3f48" stroke-width="2"/>` +
  `<circle cx="14" cy="12" r="${isOn ? 8 : 5}" fill="${isOn ? accent() : '#5b5a66'}"/></svg>`
export const settingsTab = atom({ plugin: 'promptpacer', key: 'settingsTab' } as const, 'effort')
// Look tab: the sub-tab shown, and the group whose card is open (and that the map moves).
export const lookSub = atom({ plugin: 'promptpacer', key: 'lookSub' } as const, 'groups')
export const lookOpen = atom({ plugin: 'promptpacer', key: 'lookOpen' } as const, 'mainPos')
export function closeSettingsPane($: EngineInterface) { return $.ui.close({ id: SETTINGS_PANE }).catch(() => undefined) }
export const settingsCard = atom({ plugin: 'promptpacer', key: 'settingsCard' } as const, null)
/** The settings panel's parts: a card each on the overview, and what the part is for, said once it is open. */
export const CARDS: readonly { id: SettingsCard; title: string; about: string }[] = [
  { id: 'effort', title: 'Effort', about: 'How hard Claude thinks. The slider tips close calls; Min and Max are hard limits.' },
  { id: 'model', title: 'Model', about: "Whether a simple prompt may run on a cheaper model, and which model writes a compaction." },
  { id: 'handoff', title: 'Handoff & alerts', about: 'The full handoff skill, when to suggest compacting, and which alerts show.' },
  { id: 'show', title: 'Customize', about: 'How promptpacer looks and which parts it shows. Uninstall removes it.' },
  { id: 'judge', title: 'Judge', about: 'Haiku judges prompts and handoffs. Add Jev for quicker effort calls. Test checks it answers.' },
]
// The Model card: the two ways to run. Effort follows the judge in both.
export const MODEL_CHOICES = [
  { value: 'on', label: 'Cheaper when it can', tag: 'experimental', about: "A simple prompt may run on Haiku or Sonnet. Rarely pays: the other model has to reread the whole chat." },
  { value: 'off', label: "Always the chat's", tag: '', about: "Every prompt keeps the model you picked. Only effort changes." },
] as const
export const BIAS_WORDS = ['Cheapest', 'Cheaper', 'Balanced', 'Smarter', 'Smartest'] as const
// The settings panel's judge test: running, or what it found. Null before a test and once the panel closes.
export const judgeTest = atom({ plugin: 'promptpacer', key: 'judgeTest' } as const, null)
// The judge-down band was closed for this reason; a new reason shows it again.
export const judgeDownHidden = atom({ plugin: 'promptpacer', key: 'judgeDownHidden' } as const, null)
// A usage limit is close: which window, how much is used, when it resets. Null below the line.
export const hot = atom({ plugin: 'promptpacer', key: 'hot' } as const, null)
// The running-hot band was closed at this many percent; it returns ten points later or in a new window.
// The running-hot band closed with its cross: in which window and how full. Kept in the store too, so a new chat keeps it closed.
export const hotHidden = atom({ plugin: 'promptpacer', key: 'hotHidden' } as const, null as HotClosed | null)
// The agent panel: this chat's subagents, and the card opened in it (hooks/agents.tsx).
export const agentsState = atom({ plugin: 'promptpacer', key: 'agents' } as const, [])
export const agentsOpen = atom({ plugin: 'promptpacer', key: 'agentsOpen' } as const, null)
// The panel's map: the files touched, the main chat's own steps, the module opened in its list.
export const agentFiles = atom({ plugin: 'promptpacer', key: 'agentFiles' } as const, [])
export const agentSteps = atom({ plugin: 'promptpacer', key: 'agentSteps' } as const, null)
export const agentsModule = atom({ plugin: 'promptpacer', key: 'agentsModule' } as const, null)
// Save mode: Auto picks at most medium until this time (ms), when the limit resets.
export const saveUntil = atom({ plugin: 'promptpacer', key: 'saveUntil' } as const, null)
export const isColdHidden = atom({ plugin: 'promptpacer', key: 'isColdHidden' } as const, false)
// The setup guide above the prompt: which step it shows, or null when it is closed.
export const setupStep = atom({ plugin: 'promptpacer', key: 'setupStep' } as const, null)
// What was picked in the setup guide and not saved yet: it is saved in one go at Done or ✕. Each saved setting reloads
// the plugin, and the app says so in the chat, so a save per click filled the chat with notices.
export const setupDraft = atom({ plugin: 'promptpacer', key: 'setupDraft' } as const, {})

// The frost is drawn larger than the band and cut by it: wide enough for the right side, tall enough for any band.
export const FROST_WIDTH = 440
export const FROST_HEIGHT = 64

// The handoff card once it has landed: the brand's art in green, with a big dark checkmark on the right.
// The dashboard sits there all the time, so it is grey: purple is kept for the moments that ask for attention. Its
// art is the brand's, in grey and at 40% of its strength; only the ✦ keeps the accent.
export const DASH_SVG = BRAND_SVG.replace(/stop-opacity="([0-9.]+)"/g, (_m, v: string) => `stop-opacity="${(Number(v) * 0.4).toFixed(3)}"`)
  .replace(/#(7c6cf0|8f7ff0|b3a6ff|c9bdff|9a86ff)/g, '#9a9aa2')
export let DASH_BG = '#141416'
export let DASH_EDGE = '#2a2a2f'
/** The mark as the settings bar shows it: big, tilted and faint, cut off by the bar. */
export const SETTINGS_MARK = MARK_SVG.replace('<g mask=', '<g opacity=".2" transform="rotate(9 50 50)" mask=')
// The dashboard's mark (see dash-mark): its size, and its look with Auto off.
export const DASH_MARK_SIZE = 18
export const DASH_MARK_OFF = MARK_SVG.replace('<g mask=', '<g opacity=".35" mask=')
/** How long a band's entrance runs: it is drawn only this long after the band appears, since every redraw of the band
 * (a choice, the minute tick) would replay it. */
export const INTRO_MS = 1300
/** Whether the band of `kind` is still in its entrance: true for INTRO_MS after it replaced another band. */
/** An animated Svg drawn `elapsedMs` into its animations. Every redraw rebuilds the band and starts its images' CSS
 * animations over; with this, a redraw mid-animation picks it up where it was instead of jumping back. */
export function inPhase(svg: string, elapsedMs: number): string {
  return svg.replace('</svg>', `<style>svg *{animation-delay:${(-Math.max(0, elapsedMs) / 1000).toFixed(3)}s !important}</style></svg>`)
}
/** The entrance layer (INTRO_SVG) in a band's own colours, or nothing once the entrance is over. */
// The mark beside a card's title, sized to one line of text.
export const TITLE_MARK_SIZE = 16

/** A card's title with the promptpacer mark where the ✦ stood; the ✦ stays where the surface draws no images. */
export function markTitle(els: { Box: Els['Box']; Text: Els['Text']; Svg?: SvgEl }, key: string, color: string, title: string, mark = MARK_SVG) {
  const { Box: B, Text: T, Svg: S } = els
  if (!S) return <T key={key} color={color} bold wrap="truncate">{title}</T>
  return (
    <B key={key} flexDirection="row" alignItems="center" flexShrink={1} minWidth={0}>
      <B flexShrink={0} marginRight={1} alignItems="center">
        <S source={mark} alt="promptpacer" width={TITLE_MARK_SIZE} height={TITLE_MARK_SIZE} />
      </B>
      <T color={color} bold wrap="truncate">{title.replace(/^✦ /, '')}</T>
    </B>
  )
}

/** The settings panel's top bar: a shade above the band. */
export let DASH_HEAD = '#18181b'
export const DASH_TEXT = '#d4d4d8'
/** The dashboard's quieter figures: the cache countdown while it has time left. */
export const DASH_DIM = '#8b8b93'
// A settings card under the pointer: a shade up from the band, its edge a shade up from that.
export let CARD_HOVER = '#1c1c20'
export let CARD_HOVER_EDGE = '#3b3b42'
export const DONE_SVG = BRAND_SVG
  .replace(/#7c6cf0/g, '#2fae62').replace(/#8f7ff0/g, '#3cc472').replace(/#b3a6ff/g, '#7fe0a4')
  .replace(/#c9bdff/g, '#b4f0c8').replace(/#9a86ff/g, '#4fd486')
  .replace('</g></svg>', '<path d="M323 15.5 L330 22 L345 7.5" fill="none" stroke="#0c3a20" stroke-opacity=".8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>')
export const DONE_ACCENT = '#7fe0a4'
export const DONE_BG = '#0f1c15'
// The Updated card: near black, a dim green edge; the green is in its title, the check and the sparkles.
export const UPDATED_BG = '#08090a'
export const UPDATED_EDGE = '#1f4a33'
// The brand art of the offer card, mirrored to the left and turned green: the landed card keeps its texture and sparkles
// behind the mark and title, while the links on the right stay on near black.
export const UPDATED_GLOW_SVG = BRAND_SVG
  .replace('preserveAspectRatio="xMaxYMid slice"', 'preserveAspectRatio="xMinYMid slice"')
  .replace('</defs>', '</defs><g transform="translate(360 0) scale(-1 1)">').replace('</svg>', '</g></svg>')
  .replace(/#7c6cf0/g, '#2f9a5e').replace(/#8f7ff0/g, '#3fae6e').replace(/#b3a6ff/g, '#7fe0a4').replace(/#c9bdff/g, '#a8ecc2').replace(/#9a86ff/g, '#4cbf7c')
  .replace(/stop-opacity="([0-9.]+)"/g, (_m, v: string) => `stop-opacity="${(Number(v) * 0.6).toFixed(3)}"`)
// The Share icon: an arrow leaving a tray, white like the GitHub mark beside it.
export const SHARE_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16"><path fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8 10V1.8M4.8 4.8L8 1.6l3.2 3.2M2.5 8.5v4.8c0 .4.3.7.7.7h9.6c.4 0 .7-.3.7-.7V8.5"/></svg>`
// A thin vertical line between the links on the Updated card.
export const DIVIDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="1" height="18" viewBox="0 0 1 18"><rect width="1" height="18" fill="#ffffff" fill-opacity=".16"/></svg>`
// Hover on the near-black card: a light veil (the dark one used elsewhere is invisible here).
export const UPDATED_HOVER = '#ffffff1f'
export const DONE_EDGE = '#2f7a4c'
// The mark in the done green, for the titles of cards that have landed.
export const DONE_MARK_SVG = MARK_SVG.replace(/#7566d8/g, '#2f9a5e').replace(/#a79cf7/g, '#7fe0a4').replace(/#cfc7ff/g, '#c8f4d8')

export const JUDGE_SYSTEM = `You choose which Claude model and reasoning effort an agentic assistant (it reads files, runs tools and edits things, not only code) should use for the user's next message. Pick the cheapest pair that will still do the job well.

Models, cheapest first:
- haiku: quick questions, lookups, renames, small edits in one or two files, summaries, chit-chat. It can read files and run tools; pick it for any small, well-defined job.
- sonnet: normal coding, edits across a few files, explanations, writing.
- opus: hard debugging, architecture, large refactors, careful reviews.
- fable: the hardest long-horizon or research-level work.

Effort: low for quick answers, medium for normal work, high for hard problems, xhigh or max only for very hard ones.

Effort is relative to the model in use ("Current" names it): a stronger model needs less effort for the same job. Opus at medium does about what Sonnet does at high, and Fable is stronger again. So for one and the same task pick one step lower on Opus than on Sonnet, and lower still on Fable; on Sonnet, go one step higher for hard work than you would on Opus.

Judge the SCOPE and the amount of work, not whether it is code. A short message can ask for a lot: "go through my whole drive and clean it up", "review the entire repo", "migrate everything" are big, multi-step, tool-heavy jobs where mistakes are costly: never low, usually high. Low is only for answers that need no tools and no planning.

If the message answers a question in the assistant's last reply (picks an option, says which one, confirms a plan), judge only the work that answer starts, as the reply describes it, not the length of the answer and not the work done before the question: "B" can mean "build the complicated section B" (high), while "yes" or "no" to one small action ("should I archive this?", "delete the old ones too?") is low, and picking a value for one setting (a log level, a colour, a font) is low. But picking which way to build something ("option 1", "the same shapes", "B") starts that build: judge the build. Approving a whole plan or several steps takes the effort of that plan. A plain "yes", "ok" or "do it" after "Is that OK? Then I'll build X" or "Should I build X?" approves building X: judge X, not the word.

A message that pushes back on, corrects or adds to a plan or claim under discussion continues that work: keep at least the effort that work had, never drop to low for it. Thanks, praise or a closing remark with no new request is low. A question about how to do something, or about effort itself, that needs no tools is low.

If the person asks for deep thought ("think hard", "ultrathink", "be thorough"), pick at least high; if they ask for a quick answer, pick low.

If the message is a short follow-up to ongoing work ("yes", "go", "ok", "continue", or the same in any language), keep the current pair.

Reply with JSON only: {"model":"haiku|sonnet|opus|fable","effort":"low|medium|high|xhigh|max","sure":0.0-1.0 how sure you are of the effort,"why":"at most 6 words, in the user's language"}`

/** Reads `{ model, effort, why }` out of a reply, or nothing when it doesn't hold one. */
export function parseVerdict(text: string): { model: ModelKey; effort: Effort; why: string; sure?: number; handoff?: string } | undefined {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return undefined
  let raw: unknown
  try {
    raw = JSON.parse(match[0])
  } catch {
    return undefined
  }
  if (typeof raw !== 'object' || raw === null) return undefined
  const { model, effort, why, sure, handoff } = raw as Record<string, unknown>
  const key = typeof model === 'string' ? model.toLowerCase() : ''
  const found = MODELS.find(m => key === m.key || key === m.id || key.includes(m.key))
  if (!found || !EFFORTS.includes(effort as Effort)) return undefined
  const how = typeof sure === 'number' && sure >= 0 && sure <= 1 ? { sure } : {}
  // Only a reason counts: "handoff":"" or false is no advice.
  const advice = typeof handoff === 'string' && handoff.trim() ? { handoff: handoff.trim().slice(0, 70) } : {}
  return { model: found.key, effort: effort as Effort, why: typeof why === 'string' ? why.slice(0, 60) : '', ...how, ...advice }
}

/**
 * What the judge reads besides the new message: the person's previous message and the assistant's last reply. The
 * reply is kept long and from its end, where a question with options ("A, B or C?") sits: "B" alone looks like a
 * small job, the reply says what B sets off.
 */
export async function recentContext($: EngineInterface): Promise<string> {
  return contextFrom(await $.session.messages())
}

/** The context text from the conversation so far: the last user message, short, and the assistant's last reply's end. */
export function contextFrom(messages: readonly { role: string; text: string }[]): string {
  const lastUser = [...messages].reverse().find(m => m.role === 'user')
  const lastAssistant = lastAssistantText(messages)
  return [lastUser ? `user: ${lastUser.text.slice(0, 400)}` : '', lastAssistant ? `assistant: ${lastAssistant.slice(-2000)}` : '']
    .filter(Boolean)
    .join('\n')
}

/** The assistant's last reply, or nothing. */
export function lastAssistantText(messages: readonly { role: string; text: string }[]): string {
  return [...messages].reverse().find(m => m.role === 'assistant' && m.text.trim())?.text ?? ''
}


// Jev answers typed questions with probabilities; these are the options it picks between.
export const JEV_EFFORTS: Record<Effort, string> = {
  low: 'quick answer, no tools, no planning',
  medium: 'normal work: a few tool calls or edits',
  high: 'hard or large multi-step job: many tool calls, costly mistakes',
  xhigh: 'very hard: a long investigation',
  max: 'the hardest research-level work',
}
export const JEV_MODELS: Record<ModelKey, string> = {
  haiku: 'trivial questions, lookups, renames, chit-chat',
  sonnet: 'normal coding, edits across a few files, explanations, writing',
  opus: 'hard debugging, architecture, large refactors, careful reviews',
  fable: 'the hardest long-horizon or research-level work',
}
export const JEV_TASK =
  'Choose the reasoning effort (and model) an agentic assistant should use for the next user message. It reads files, ' +
  'runs tools and edits things, not only code. Pick the cheapest that still does the job well. Judge the scope and the ' +
  'amount of work, not whether it is code: "go through my whole drive and clean it up" is a big tool-heavy job. ' +
  'Effort is relative to current_model: a stronger model needs less for the same job. Opus at medium does about what ' +
  'Sonnet does at high, so for one task pick one step lower on Opus than on Sonnet. ' +
  'A short follow-up ("yes", "go", "ok", in any language) keeps the current effort. When the message answers a ' +
  "question in the assistant's last reply (picks an option), judge only the work that answer starts, not its length and " +
  'not the work before the question: yes/no to one small action, or picking a value for one setting (a log level, a colour), is low; picking which way to build something starts that build, so judge the build; ' +
  'approving a whole plan takes the effort of that plan; a plain yes to "Then I will build X" means judge X. Pushing back on or adding to a plan under discussion continues that work: keep its effort, never low. Thanks or a closing remark with no new request is low. A ' +
  'question about how to do something that needs no tools is low. "think hard", "ultrathink" or "be thorough" means ' +
  'at least high; "quick question" means low.'

/** The skill or custom command a typed "/name args" runs, or nothing for the app's own commands and promptpacer's. */
export async function typedSkill($: EngineInterface, text: string): Promise<{ name: string; description: string } | undefined> {
  const name = text.trim().slice(1).split(/\s+/)[0]
  if (!name) return undefined
  const found = (await $.command.list().catch(() => [])).find(c => c.name === name)
  if (!found || !['user', 'plugin', 'mcp'].includes(found.source) || found.plugin === 'promptpacer') return undefined
  return { name, description: found.description ?? '' }
}

export const LEVEL_WORD = '(low|medium|high|xhigh|x-high|extra[- ]high|max|maximum)'
// No bare "xhigh": it took any mention ("why did it go to xhigh?") as a request (upstream issue #30).
export const NAMED_LEVEL = new RegExp(`\\b${LEVEL_WORD}\\s+effort\\b|\\beffort(?:\\s+level)?\\s*(?:[:=]|to|at|of|on)?\\s*${LEVEL_WORD}\\b`, 'gi')
export const LEVEL_OF: Record<string, Effort> = { low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', 'x-high': 'xhigh', 'extra high': 'xhigh', 'extra-high': 'xhigh', max: 'max', maximum: 'max' }

/**
 * The level a prompt asks for by name ("max effort", "effort: high", "xhigh"), or nothing. The word effort must sit
 * beside the level, so "a medium sized image" names nothing, and "don't use max effort" is a no. A named level runs
 * without the judge: effort-auto found Haiku also calls prompts that only describe hard work "named".
 */
export function namedEffort(text: string): Effort | undefined {
  for (const m of text.matchAll(NAMED_LEVEL)) {
    const before = text.slice(Math.max(0, m.index - 20), m.index).toLowerCase()
    if (/\b(not|no|don'?t|never|without|instead of)\b/.test(before)) continue
    return LEVEL_OF[(m[1] ?? m[2] ?? 'xhigh').toLowerCase().replace(/\s+/, ' ')]
  }
  return undefined
}

/** A short follow-up such as "go", "ok", "yes", "continue": two words and a dozen characters at most. */
export function isFollowUp(text: string): boolean {
  const t = text.trim()
  return t.length > 0 && t.length <= 12 && t.split(/\s+/).length <= 2
}

/**
 * Whether the assistant's last reply ended on a question ("Should I archive it?", "A, B or C?"). A short message
 * after one answers it, and the answer can start a small or a big job, so it goes to the judge instead of keeping
 * the effort.
 */
export function endsOnQuestion(context: string): boolean {
  const reply = context.split('\nassistant: ').pop() ?? ''
  return context.includes('assistant: ') && reply.slice(-400).includes('?')
}

/** The message as the judge reads it: images and files it carries are named, since the judge sees only text. */
export function withAttachments(text: string, attachments?: readonly { type: string }[]): string {
  if (!attachments?.length) return text
  const counts = new Map<string, number>()
  for (const a of attachments) counts.set(a.type, (counts.get(a.type) ?? 0) + 1)
  const said = [...counts].map(([type, n]) => `${n} ${type}${n > 1 ? 's' : ''}`).join(', ')
  return `${text}

[The message comes with ${said} to look at.]`
}

/** The message as the judge reads it when it was typed while a task was still running. */
export function withMidTurn(text: string, effort: Effort): string {
  return `${text}

[Sent while the assistant was still working on the last task at ${effort} effort. If it adds to, corrects or steers that task, keep ${effort}; judge it on its own only if it is a separate new request.]`
}
/** A short follow-up that keeps the current effort: "go" between two steps, not an answer to a question. */
export function keepsEffort(message: string, context: string): boolean {
  return isFollowUp(message) && !endsOnQuestion(context)
}

/** The TypeSafe key in a ~/.config/jev/.env file's text, the same file the jev-* skills read. */
export function parseJevKey(text: string): string | undefined {
  const value = text.match(/^\s*TYPESAFE_API_KEY\s*=\s*(.*?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g, '')
  return value || undefined
}

/**
 * Jev's answer as a verdict. Below even odds on the effort it is unsure, and an unsure call keeps the
 * current effort: that is what a "go" between two steps of work should do.
 */
export const UNSURE = 'unsure, keeping'
export function parseJevAnswer(text: string, current: Pick | null): { model: ModelKey; effort: Effort; why: string; sure?: number } | undefined {
  let json: Record<string, unknown>
  try {
    json = JSON.parse(text)
  } catch {
    return undefined
  }
  const answers = (json.answers ?? (json.result as Record<string, unknown> | undefined)?.answers) as
    | Record<string, { choice?: string; confidence?: number; probabilities?: Record<string, number> }>
    | undefined
  const effort = answers?.effort?.choice as Effort | undefined
  if (!effort || !EFFORTS.includes(effort)) return undefined
  const model = MODELS.find(m => m.key === answers?.model?.choice)?.key ?? current?.model ?? 'sonnet'
  const sure = answers?.effort?.confidence ?? answers?.effort?.probabilities?.[effort]
  if (current && typeof sure === 'number' && sure < 0.5) return { model, effort: current.effort, why: UNSURE, sure }
  if (typeof sure !== 'number') return { model, effort, why: '' }
  return { model, effort, why: `${Math.round(sure * 100)}% sure`, sure }
}

export let askJevFile: EnvAsk | undefined
// A key was saved from the settings panel into ~/.config/jev/.env: that file wins over an older key in the settings.
export let keyFromFile = false
/**
 * The TypeSafe key the person gave this plugin: from its settings, or pasted in its panel (saved to ~/.config/jev/.env).
 * Never a TYPESAFE_API_KEY from the environment or a key file this plugin did not write: a key the person did not hand
 * to this plugin is not sent anywhere.
 */
export async function jevKey($: EngineInterface): Promise<string | undefined> {
  if (config.typesafeKey && !keyFromFile) return config.typesafeKey
  if (!keyFromFile) return undefined
  askJevFile =
    askJevFile ??
    (async () => {
      const home = (await envUserProfile($)) ?? (await envHome($))
      if (!home) return undefined
      const text = await $.fs.read(`${home}/.config/jev/.env`).catch(() => '')
      return parseJevKey(typeof text === 'string' ? text : '')
    })()
  return askJevFile
}

export type Judged = { verdict?: Pick; tokens: number }

/** Why a judge the person picked could not answer, in words: what a status code means for them. */
export function judgeFailure(name: string, status: number | 'timeout'): string {
  if (status === 'timeout') return `${name} did not answer in time`
  if (status === 401 || status === 403) return `${name} rejected the key (${status})`
  if (status === 402) return `${name} is out of credits (${status})`
  if (status === 429) return `${name} is rate limited (${status})`
  return `${name} failed (${status})`
}
export const warned = new Set<string>()
/** Tells the person once per session and reason that their judge failed and Haiku stands in. */
export function warnJudge($: EngineInterface, reason: string) {
  // A test from the settings panel takes the reason for its own line, with no toast and no judge-down band.
  if (judgeTesting) {
    judgeTesting.reason = reason
    return
  }
  void proof($, `judge fallback: ${reason}`)
  void update($, judgeDown, () => reason).then(() => $.ui.invalidate('ui.render'))
  if (warned.has(reason)) return
  warned.add(reason)
  $.ui.toast(`promptpacer: ${reason}. Haiku judges for now.`)
}

/** Which judge the person picked in the plugin's settings, and what it needs. */
export type JudgeConfig = {
  judge: 'auto' | 'haiku' | 'jev'
  typesafeKey: string
  /** A skill or slash command that writes the handoff instead of the built-in prompt, e.g. "session-handoff". */
  handoffSkill: string
  /** What follows the handoff: clear and carry on, clear and wait, or keep the chat and copy the handoff. The handoff
   *  bar opens on the choice made last; this is the first one. */
  handoffAfter: HandoffAfter
  /** The effort slider, -2 (cheaper) to 2 (smarter): tips the judge's close calls that way. */
  bias: number
  /** Auto never goes below this effort. */
  floor: Effort
  /** Auto never goes above this effort. */
  ceiling: Effort
  /** What the person switched off: the footer's handoff button and any of the alert bands. */
  hide: Hideable[]
  /** The swamp band shows once the context fills this share of the window, in percent. */
  swampAt: number
  /** default: the dashboard band above the prompt; minimal: the footer's small buttons and no band. */
  layout: 'default' | 'minimal' | 'off'
  /** Who writes a compaction's summary: Haiku 5.5 (the default, a fraction of the price) or the chat's own model. */
  compactWith: 'haiku' | 'sonnet' | 'opus' | 'sonnet-5-6' | 'opus-5-6' | 'session'
  /** advised: the footer slot is Compact until Haiku advises a handoff. always: it is always the Handoff button. */
  handoffButton: 'advised' | 'always'
  detailRows: Pos
  ctxPos: Pos
  ctxMode: Mode
  mainMode: Mode
  mainPos: Pos
  ctxJoin: 'on' | 'off'
  ctxOrder: string
  useOrder: string
  whereOrder: string
  useMode: Mode
  whereMode: Mode
  ctxPct: 'on' | 'off'
  ctxTokens: 'on' | 'off'
  frame: 'none' | 'square' | 'angle' | 'dangle' | 'tort' | 'round2' | 'border' | 'boxsingle' | 'boxround' | 'boxdouble' | 'boxbold'
  sep: 'none' | 'dot' | 'bigdot' | 'bar' | 'thickbar' | 'double' | 'tdots' | 'dashed' | 'slashes' | 'slash'
  groupSep: 'space' | 'dot' | 'bigdot' | 'bar' | 'thickbar' | 'double' | 'tdots' | 'dashed' | 'slashes' | 'slash'
  showCost: 'on' | 'off'
  showLines: 'on' | 'off'
  where: Pos
  whereGit: 'on' | 'off'
  whereName: 'on' | 'off'
  whereBranch: 'on' | 'off'
  use5h: 'on' | 'off'
  use7d: 'on' | 'off'
  useBar: 'on' | 'off'
  statusUsage: 'on' | 'off'
  useJoin: 'on' | 'off'
  whereJoin: 'on' | 'off'
  /** VS Code line: the groups in order, and whether each starts a new line or follows the one before on its line. */
  groupOrder: string
  mainLine: LineBreak
  ctxLine: LineBreak
  useLine: LineBreak
  whereLine: LineBreak
  btnAuto: 'on' | 'off'
  btnCompact: 'on' | 'off'
  btnSettings: 'on' | 'off'
  usePct: 'on' | 'off'
  useReset: 'on' | 'off'
  /** A prompt the judge calls simple runs on a cheaper model than the chat's (never a dearer one). */
  modelAuto: 'on' | 'off'
  /** on: every subagent the chat sends off gets an effort picked by the judge before it starts. */
  helpers: 'on' | 'off'
  /** The accent colour of everything promptpacer draws: the brand violet, Claude orange or cherry-blossom rose. */
  theme: ThemeName
  /** auto: light when Claude Code's own theme is light. dark and light fix it. */
  appearance: 'auto' | 'dark' | 'light'
}

/** The swamp thresholds the settings offer, in percent of the context window. */
export const SWAMP_STEPS = [10, 20, 30, 40, 50, 60, 70, 80, 90] as const

/** The parts of promptpacer a person can switch off: the footer's (setup) and the progress bar's (setup, settings).
 * The context (swamp), running-low (hot) and cold-cache alerts can be switched off for good in Customize; the judge-down
 * alert always shows. Each alert also has its own ✕. */
export const HIDEABLE = ['handoff', 'timer', 'reason', 'progress', 'swamp', 'hot', 'cold'] as const
export type Hideable = (typeof HIDEABLE)[number]
// What the app passed to register, so settings kept in the store can be laid over it at session start.
export let pluginOptions: Record<string, unknown> = {}
export let config: JudgeConfig = {
  judge: 'auto',
  typesafeKey: '',
  handoffSkill: '',
  handoffAfter: 'continue',
  bias: 0,
  floor: 'low',
  ceiling: 'max',
  hide: ['reason'],
  swampAt: 70,
  layout: 'default',
  compactWith: 'haiku',
  handoffButton: 'advised',
  detailRows: '2s',
  ctxPos: '1e',
  ctxMode: 'detailed',
  mainMode: 'detailed',
  mainPos: '1s',
  ctxJoin: 'on',
  ctxOrder: 'time,cost,lines,pct,tokens',
  useOrder: 'five,seven',
  whereOrder: 'name,branch,git',
  useMode: 'detailed',
  whereMode: 'hidden',
  ctxPct: 'on',
  ctxTokens: 'on',
  frame: 'square',
  sep: 'dot',
  groupSep: 'space',
  showCost: 'off',
  showLines: 'off',
  where: '3s',
  whereGit: 'off',
  whereName: 'on',
  whereBranch: 'on',
  use5h: 'on',
  use7d: 'on',
  useBar: 'on',
  statusUsage: 'on',
  useJoin: 'off',
  whereJoin: 'off',
  groupOrder: 'main,ctx,use,where',
  mainLine: 'new',
  ctxLine: 'same',
  useLine: 'new',
  whereLine: 'new',
  btnAuto: 'on',
  btnCompact: 'on',
  btnSettings: 'on',
  usePct: 'on',
  useReset: 'on',
  modelAuto: 'off',
  helpers: 'off',
  theme: 'violet',
  appearance: 'auto',
}

/** The settings as the engine hands them over (defaults filled in), cleaned to the shape the judge reads. */
export function readConfig(options: unknown): JudgeConfig {
  const o = (options ?? {}) as Record<string, unknown>
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  // An order is a list of item ids: the saved ones that are known, then any missing, so a new item still shows.
  const order = (v: unknown, d: string) => {
    const all = d.split(',')
    const got = str(v).split(',').filter((x, i, a) => all.includes(x) && a.indexOf(x) === i)
    return [...got, ...all.filter(x => !got.includes(x))].join(',')
  }
  const pos = (v: unknown, d: Pos): Pos => (/^[123][se]$/.test(str(v)) ? (str(v) as Pos) : d)
  // Context, Usage and Project and branch are Visible or Hidden: an old Compact reads as Visible.
  const vis = (v: unknown, d: Mode): Mode => (str(v) === 'hidden' ? 'hidden' : str(v) === 'detailed' || str(v) === 'compact' ? 'detailed' : d)
  const mode = (v: unknown, d: Mode): Mode => (['detailed', 'compact', 'hidden'].includes(str(v)) ? (str(v) as Mode) : d)
  const picked = str(o.judge)
  // VS Code line order. Without a saved one it comes from the old line and start or end places, so a layout saved
  // before reads the same; each group then starts a new line when its old line differs from the group before.
  const oldPos: Record<string, Pos> = { main: pos(o.mainPos, '1s'), ctx: pos(o.ctxPos, '1e'), use: pos(o.detailRows, '2s'), where: pos(o.where, '3s') }
  const rank = (p: Pos) => Number(p[0]) * 2 + (p[1] === 's' ? 0 : 1)
  const byPos = ['main', 'ctx', 'use', 'where'].sort((a, b) => rank(oldPos[a]!) - rank(oldPos[b]!))
  const lineOf = (g: string): LineBreak => {
    const saved = str(o[`${g}Line`])
    if (saved === 'same' || saved === 'new') return saved
    const before = byPos[byPos.indexOf(g) - 1]
    return before && oldPos[before]![0] === oldPos[g]![0] ? 'same' : 'new'
  }
  return {
    judge: picked === 'haiku' || picked === 'jev' ? picked : 'auto',
    typesafeKey: str(o.typesafeKey),
    handoffSkill: str(o.handoffSkill).replace(/^\//, ''),
    handoffAfter: (['confirm', 'copy'] as const).find(a => a === str(o.handoffAfter)) ?? 'continue',
    bias: Math.max(-2, Math.min(2, Math.round(Number(str(o.effortBias)) || 0))),
    floor: EFFORTS.includes(str(o.effortFloor) as Effort) ? (str(o.effortFloor) as Effort) : 'low',
    ceiling: EFFORTS.includes(str(o.effortCeiling) as Effort) ? (str(o.effortCeiling) as Effort) : 'max',
    swampAt: SWAMP_STEPS.includes(Number(str(o.swampAt)) as (typeof SWAMP_STEPS)[number]) ? Number(str(o.swampAt)) : 70,
    layout: str(o.layout) === 'minimal' ? 'minimal' : str(o.layout) === 'off' ? 'off' : 'default',
    compactWith: (['sonnet', 'opus', 'sonnet-5-6', 'opus-5-6', 'session'] as const).find(k => k === str(o.compactWith)) ?? 'haiku',
    handoffButton: str(o.handoffButton) === 'always' ? 'always' : 'advised',
    detailRows: pos(o.detailRows, '2s'),
    ctxPos: pos(o.ctxPos, '1e'),
    ctxMode: vis(o.ctxMode, 'detailed'),
    mainMode: mode(o.mainMode, str(o.layout) === 'minimal' ? 'compact' : 'detailed'),
    mainPos: pos(o.mainPos, '1s'),
    ctxJoin: str(o.ctxJoin) === 'off' ? 'off' : 'on',
    ctxOrder: order(o.ctxOrder, 'time,cost,lines,pct,tokens'),
    useOrder: order(o.useOrder, 'five,seven'),
    whereOrder: order(o.whereOrder, 'name,branch,git'),
    useMode: vis(o.useMode, 'detailed'),
    whereMode: vis(o.whereMode, 'hidden'),
    ctxPct: str(o.ctxPct) === 'off' ? 'off' : 'on',
    ctxTokens: str(o.ctxTokens) === 'off' ? 'off' : 'on',
    frame: (['none', 'angle', 'dangle', 'tort', 'round2', 'border', 'boxsingle', 'boxround', 'boxdouble', 'boxbold'] as const).find(f => f === str(o.frame)) ?? 'square',
    sep: (['none', 'bigdot', 'bar', 'thickbar', 'double', 'tdots', 'dashed', 'slashes', 'slash'] as const).find(f => f === str(o.sep)) ?? 'dot',
    groupSep: (['dot', 'bigdot', 'bar', 'thickbar', 'double', 'tdots', 'dashed', 'slashes', 'slash'] as const).find(f => f === str(o.groupSep)) ?? 'space',
    showCost: str(o.showCost) === 'on' ? 'on' : 'off',
    showLines: str(o.showLines) === 'on' ? 'on' : 'off',
    where: pos(o.where, '3s'),
    whereGit: str(o.whereGit) === 'on' ? 'on' : 'off',
    whereName: str(o.whereName) === 'off' ? 'off' : 'on',
    whereBranch: str(o.whereBranch) === 'off' ? 'off' : 'on',
    use5h: str(o.use5h) === 'off' ? 'off' : 'on',
    use7d: str(o.use7d) === 'off' ? 'off' : 'on',
    useBar: str(o.useBar) === 'off' ? 'off' : 'on',
    statusUsage: str(o.statusUsage) === 'off' ? 'off' : 'on',
    useJoin: str(o.useJoin) === 'on' ? 'on' : 'off',
    whereJoin: str(o.whereJoin) === 'on' ? 'on' : 'off',
    groupOrder: order(o.groupOrder, byPos.join(',')),
    mainLine: lineOf('main'),
    ctxLine: lineOf('ctx'),
    useLine: lineOf('use'),
    whereLine: lineOf('where'),
    btnAuto: str(o.btnAuto) === 'off' ? 'off' : 'on',
    btnCompact: str(o.btnCompact) === 'off' ? 'off' : 'on',
    btnSettings: str(o.btnSettings) === 'off' ? 'off' : 'on',
    usePct: str(o.usePct) === 'off' ? 'off' : 'on',
    useReset: str(o.useReset) === 'off' ? 'off' : 'on',
    // Off unless switched on: one prompt on another model rewrites the whole chat into that model's cache, which costs
    // more than it saves in a chat that is in use (measured 2026-10-10).
    modelAuto: str(o.modelAuto) === 'on' ? 'on' : 'off',
    helpers: str(o.helpers) === 'on' ? 'on' : 'off',
    theme: THEMES.find(t => t === str(o.theme)) ?? 'violet',
    appearance: (['dark', 'light'] as const).find(a => a === str(o.appearance)) ?? 'auto',
    // The judge's line is off until switched on; an empty string saved from the panel means everything shows.
    hide: (o.hide === undefined ? 'reason' : str(o.hide))
      .split(',')
      .map(part => part.trim())
      .filter((part): part is Hideable => (HIDEABLE as readonly string[]).includes(part)),
  }
}

/** The text the judge reads: the current pair, the last turns and the next message. */
export function judgeQuestion(prompt: string, current: Pick | null, context: string): string {
  return [
    current ? `Current: ${current.model} / ${current.effort}` : 'Current: none',
    context ? `Recent conversation:\n${context}` : '',
    `Next message:\n${prompt.slice(0, 2000)}`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

/**
 * Haiku always judges; Jev is the optional quick one. Jev is asked first when a TypeSafe key is found (unless the
 * setting is haiku), and Haiku makes the call whenever Jev is unsure, down or slow. Any judge that fails or takes longer than JEV_TIMEOUT_MS falls back to
 * Haiku, which needs nothing but the session's own login. Never throws.
 */
export async function judge($: EngineInterface, prompt: string, current: Pick | null): Promise<Judged> {
  const context = await recentContext($).catch(() => '')
  const key = config.judge !== 'haiku' ? await jevKey($).catch(() => undefined) : undefined
  if (key) {
    const jev = await askJev($, key, prompt, current, context)
    if (jev) return jev.verdict?.why === UNSURE ? haikuAfter($, jev, prompt, current, context) : jev
  }
  return askHaiku($, prompt, current, context)
}

/** Jev was unsure: Haiku makes the call, and both judges' tokens count. */
export async function haikuAfter($: EngineInterface, jev: Judged, prompt: string, current: Pick | null, context: string): Promise<Judged> {
  const haiku = await askHaiku($, prompt, current, context)
  return haiku.verdict ? { verdict: haiku.verdict, tokens: haiku.tokens + jev.tokens } : jev
}

/** Jev on TypeSafe: an answer, or nothing when it fails, is unsure of its own format or takes too long. */
export async function askJev($: EngineInterface, key: string, prompt: string, current: Pick | null, context: string): Promise<Judged | undefined> {
  try {
    // A stalled endpoint must not hold the prompt: after JEV_TIMEOUT_MS the judge falls through to Haiku.
    const res = await Promise.race([
      $.http.fetch(JEV_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: 'jev-latest',
          state: {
            task: JEV_TASK,
            current_model: current?.model ?? null,
            current_effort: current?.effort ?? null,
            recent_conversation: context,
            next_message: prompt.slice(0, 4000),
          },
          questions: {
            effort: { type: 'choice', instructions: 'Which effort fits the next message?', criteria: JEV_EFFORTS },
            model: { type: 'choice', instructions: 'Which model fits the next message?', criteria: JEV_MODELS },
          },
        }),
      }),
      $.clock.sleep(JEV_TIMEOUT_MS).then(() => {
        throw new Error('jev timeout')
      }),
    ])
    if (!res.ok) warnJudge($, judgeFailure('Jev', res.status))
    const verdict = res.ok ? parseJevAnswer(res.text, current) : undefined
    if (verdict) {
      let used = 0
      try {
        const usage = (JSON.parse(res.text) as { usage?: { input_tokens?: number; output_tokens?: number } }).usage
        used = (usage?.input_tokens ?? 0) + (usage?.output_tokens ?? 0)
      } catch {
        // No usage in the reply: counted as 0.
      }
      if (await read($, judgeDown)) await update($, judgeDown, () => null)
      return { verdict: { ...verdict, by: 'jev' }, tokens: used }
    }
  } catch (error) {
    // Jev down or slow: fall through to Haiku, and say so.
    warnJudge($, String(error).includes('timeout') ? judgeFailure('Jev', 'timeout') : 'Jev could not be reached')
  }
  return undefined
}

// Set while the settings panel tests a judge: warnJudge leaves its reason here instead of warning.
export let judgeTesting: { reason?: string } | null = null
/** The prompt a judge test sends: small and plain, so any working judge answers it. */
export const JUDGE_TEST_PROMPT = 'rename one variable in a single file'

/** Asks the judge picked in the panel (its unsaved key, URL and model included) one sample prompt, and says in a line
 * whether it answered, with what and how fast, or why not. Never falls back to Haiku: the point is the judge itself. */
export async function testJudge($: EngineInterface, judgeKind: string, draftKey: string): Promise<{ ok: boolean; text: string }> {
  const start = await $.clock.now()
  const took = async () => `${(((await $.clock.now()) - start) / 1000).toFixed(1)} s`
  const said = (name: string, j: Judged | undefined) =>
    j?.verdict?.why === UNSURE ? `${name} answered, unsure on the sample` : `${name} answered: ${j?.verdict?.effort}`
  judgeTesting = {}
  try {
    if (judgeKind === 'jev' || judgeKind === 'auto') {
      const key = parseJevKey(draftKey) ?? (draftKey.trim() || undefined) ?? (await jevKey($).catch(() => undefined))
      if (!key && judgeKind === 'jev') return { ok: false, text: 'No TypeSafe key found' }
      if (key) {
        const j = await askJev($, key, JUDGE_TEST_PROMPT, null, '')
        if (j?.verdict) return { ok: true, text: `${said('Jev', j)} in ${await took()}` }
        return { ok: false, text: judgeTesting.reason ?? 'Jev gave no usable answer' }
      }
    }
    const h = await askHaiku($, JUDGE_TEST_PROMPT, null, '')
    return h.verdict ? { ok: true, text: `${said('Haiku', h)} in ${await took()}` } : { ok: false, text: 'Haiku gave no answer' }
  } catch (error) {
    return { ok: false, text: String(error).slice(0, 80) }
  } finally {
    judgeTesting = null
  }
}

/** Haiku through the session's own login: the judge that needs no key, and the fallback for the others. */
export async function askHaiku($: EngineInterface, prompt: string, current: Pick | null, context: string): Promise<Judged> {
  const used = lastContext && lastContext.window ? `Context used: ${Math.round(lastContext.percent)}% of the window` : ''
  const asked = [judgeQuestion(prompt, current, context), used].filter(Boolean).join('\n\n')
  const ask = (model: string) => $.model.complete({ model, system: JUDGE_SYSTEM, prompt: asked, maxTokens: 160, effort: 'low', timeoutMs: 6000 })
  // Haiku 5.5 by name: Claude Code builds that predate it map the plain alias to Haiku 4.5, at ten times the price.
  // Where 5.5 does not answer, the alias stands in.
  let r = await ask(COMPACT_MODEL)
  // A timeout is a slow API, not an unknown model: asking again would hold the prompt another 6 s.
  if (!r.isAnswered && r.reason !== 'aborted') r = await ask('haiku')
  const verdict = r.isAnswered ? parseVerdict(r.text) : undefined
  const tokens = r.isAnswered && r.usage ? r.usage.input_tokens + r.usage.output_tokens : 0
  return { verdict: verdict && { ...verdict, by: 'haiku' }, tokens }
}

// Whether a fresh chat would now serve better than carrying on: Haiku's call, whatever judge picks the effort. It runs
// from HANDOFF_CHECK_FROM percent of context, every HANDOFF_CHECK_EVERY messages, so it costs a cent now and then. It
// reads more than the effort judge: what the chat was for, the trail of topics, the last turns, the context and the cache.
export const HANDOFF_CHECK_FROM = 30
export const HANDOFF_CHECK_EVERY = 2
export const HANDOFF_SYSTEM = `You decide whether the person should hand off now: start a fresh chat that carries over a short summary, instead of carrying on in this one. You are shown what the chat was for, the trail of what the person asked, the last turns, the next message, how full the context is and whether the cache is cold.

Say yes only for a clear reason: the task just finished and the next message is something else, the topic has changed so the old context is dead weight, the chat keeps going in circles on the same problem, or a long chat now holds so much unrelated history that a clean start would be sharper. A normal next step of the same work is never a reason, a long chat by itself is not one, and neither is a high context share when the work is going well. When unsure, say no: a wrong yes costs the person more than a missed one.

Reply with JSON only: {"handoff":"reason of at most 8 words, in the person's language"} for yes, or {"handoff":null} for no.`

/** What the handoff check reads: the chat's purpose, a trail of the person's messages, the last reply's end. */
export function handoffEvidence(messages: readonly { role: string; text: string }[], next: string, percent: number, cold: boolean): string {
  const asked = messages.filter(m => m.role === 'user' && m.text.trim())
  const first = asked[0]?.text.slice(0, 500) ?? ''
  const trail = asked.slice(-8, -1).map(m => `- ${m.text.slice(0, 160).replace(/\s+/g, ' ')}`)
  const reply = lastAssistantText(messages).slice(-700)
  return [
    first ? `What the chat was for (first message):\n${first}` : '',
    trail.length ? `Trail of earlier messages:\n${trail.join('\n')}` : '',
    reply ? `The assistant's last reply (its end):\n${reply}` : '',
    `Next message:\n${next.slice(0, 600)}`,
    `Context used: ${Math.round(percent)}% of the window; ${asked.length} messages so far; the cache is ${cold ? 'cold' : 'warm'}.`,
  ]
    .filter(Boolean)
    .join('\n\n')
}

/** Reads Haiku's answer: a reason, or null for no (anything unreadable is no). */
export function parseHandoffAnswer(text: string): string | null {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    const { handoff } = JSON.parse(match[0]) as { handoff?: unknown }
    return typeof handoff === 'string' && handoff.trim() ? handoff.trim().slice(0, 70) : null
  } catch {
    return null
  }
}

export let promptsSinceHandoffCheck = 0
/** Called with each message the person sends. Sets or clears the advice; never throws, never holds the message. */
export async function checkHandoff($: EngineInterface, next: string) {
  const percent = lastContext?.percent ?? 0
  if (percent < HANDOFF_CHECK_FROM) {
    promptsSinceHandoffCheck = 0
    if ((await read($, handoffAdvice)) !== null) {
      await update($, handoffAdvice, () => null)
      $.ui.invalidate('ui.render')
    }
    return
  }
  promptsSinceHandoffCheck++
  if (promptsSinceHandoffCheck < HANDOFF_CHECK_EVERY) return
  promptsSinceHandoffCheck = 0
  try {
    const evidence = handoffEvidence(await $.session.messages(), next, percent, (await cacheMinutes($)) === 0 && cacheExpires > 0)
    const ask = (model: string) => $.model.complete({ model, system: HANDOFF_SYSTEM, prompt: evidence, maxTokens: 60, effort: 'low', timeoutMs: 8000 })
    let r = await ask(COMPACT_MODEL)
    if (!r.isAnswered) r = await ask('haiku')
    if (!r.isAnswered) return
    const reason = parseHandoffAnswer(r.text)
    void proof($, `handoff check at ${Math.round(percent)}%: ${reason ?? 'no'}`)
    if (reason !== (await read($, handoffAdvice))) {
      await update($, handoffAdvice, () => reason)
      $.ui.invalidate('ui.render')
    }
  } catch {
    // A failed check changes nothing.
  }
}

export function keyOf(id: string): ModelKey | undefined {
  return MODELS.find(m => id.includes(m.key))?.key
}

export async function sessionModel($: EngineInterface): Promise<ModelKey> {
  const id = await $.session.model()
  return MODELS.find(m => id.includes(m.key))?.key ?? 'sonnet'
}


// Proof log: every verdict, /effort and request effort, written to PROMPTPACER_LOG, or to
// %TEMP%/promptpacer-proof.log while the mod is loaded from a dev-mods folder. Off otherwise.
export const proofLines: string[] = []
// An environment variable does not change while the session runs, so each one is asked for once. The
// engine wants the name spelled out in every $.env.get call, hence one small getter per variable.
export type EnvAsk = Promise<string | undefined> | undefined
export let askLog: EnvAsk
export let askTemp: EnvAsk
export let askTmpdir: EnvAsk
export let askModelUi: EnvAsk
export let askUserProfile: EnvAsk
export let askHome: EnvAsk
export let askConfigDir: EnvAsk
export function envConfigDir($: EngineInterface) { return (askConfigDir = askConfigDir ?? $.env.get('CLAUDE_CONFIG_DIR')) }
export function envLog($: EngineInterface) { return (askLog = askLog ?? $.env.get('PROMPTPACER_LOG')) }
export function envTemp($: EngineInterface) { return (askTemp = askTemp ?? $.env.get('TEMP')) }
export function envTmpdir($: EngineInterface) { return (askTmpdir = askTmpdir ?? $.env.get('TMPDIR')) }
export function envModelUi($: EngineInterface) { return (askModelUi = askModelUi ?? $.env.get('PROMPTPACER_MODEL_UI')) }
export function envUserProfile($: EngineInterface) { return (askUserProfile = askUserProfile ?? $.env.get('USERPROFILE')) }
export function envHome($: EngineInterface) { return (askHome = askHome ?? $.env.get('HOME')) }

export async function proofPath($: EngineInterface): Promise<string | undefined> {
  const named = await envLog($)
  if (named) return named
  if (!$.plugin.root.replace(/\\/g, '/').includes('/dev-mods/')) return undefined
  const tmp = (await envTemp($)) ?? (await envTmpdir($)) ?? '/tmp'
  return `${tmp}/promptpacer-proof.log`
}
export async function proof($: EngineInterface, line: string) {
  const path = await proofPath($).catch(() => undefined)
  if (!path) return
  proofLines.push(`${new Date().toISOString()} ${line}`)
  if (proofLines.length > 400) proofLines.splice(0, proofLines.length - 200)
  await $.fs.write(path, proofLines.slice(-200).join('\n') + '\n').catch(() => undefined)
}

// The slash command this mod last typed into the prompt box.
export let lastTyped = ''
// The toast about pressing Enter is shown once; on every click it is only noise.
export let toldAboutEnter = false
export let lastFooter = ''
/**
 * Types a slash command into the prompt box for the person to send with Enter. A command the person
 * sends is read by the app itself, so its own Model and Effort controls follow; one the mod runs
 * inside the engine is not. Never overwrites a draft: returns false when the box is not empty.
 */
export async function typeCommand($: EngineInterface, text: string): Promise<boolean> {
  try {
    const draft = (await $.prompt.read()).text.trim()
    // A draft of your own is never overwritten; the mod's own earlier command is replaced.
    if (draft !== '' && draft !== lastTyped) return false
    const filled = await $.prompt.fill({ text })
    if (filled.isFilled) lastTyped = text
    if (filled.isFilled && !toldAboutEnter) {
      toldAboutEnter = true
      $.ui.toast(`Press Enter to send ${text} so the app's own control follows`)
    }
    return filled.isFilled
  } catch {
    return false
  }
}

/**
 * The tally in its current shape. A hot reload keeps the state an older version wrote ({ requests, actual,
 * baseline } before 0.2.0), so every read goes through this.
 */
export function asSpent(t: unknown): Spent {
  const v = (t ?? {}) as Partial<Spent>
  const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0)
  const judged = (v.judge ?? {}) as Partial<Spent['judge']>
  return {
    prompts: num(v.prompts),
    requests: num(v.requests),
    input: num(v.input),
    write: num(v.write),
    read: num(v.read),
    out: num(v.out),
    byEffort: v.byEffort && typeof v.byEffort === 'object' ? v.byEffort : {},
    judge: { jev: num(judged.jev), haiku: num(judged.haiku), ms: num(judged.ms), tokens: num(judged.tokens) },
    moved: num(v.moved),
    redone: num(v.redone),
    helpers: {
      runs: v.helpers?.runs && typeof v.helpers.runs === 'object' ? v.helpers.runs : {},
      requests: num(v.helpers?.requests),
      cost: num(v.helpers?.cost),
    },
  }
}

/** A request's tokens weighted by price, in input-token terms (see WEIGHT). */
export function weighted(usage: { input_tokens?: number; output_tokens?: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }): number {
  return (
    (usage.input_tokens ?? 0) * WEIGHT.input +
    (usage.cache_creation_input_tokens ?? 0) * WEIGHT.write +
    (usage.cache_read_input_tokens ?? 0) * WEIGHT.read +
    (usage.output_tokens ?? 0) * WEIGHT.out
  )
}

/** Adds one request Auto steered: every kind of token it used, under the effort it ran at. */
export async function tally(
  $: EngineInterface,
  effort: Effort,
  usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null },
) {
  const cached = usage.cache_read_input_tokens ?? 0
  const write = usage.cache_creation_input_tokens ?? 0
  const cost = usage.input_tokens * WEIGHT.input + write * WEIGHT.write + cached * WEIGHT.read + usage.output_tokens * WEIGHT.out
  await update($, saved, old => {
    const t = asSpent(old)
    const bucket = t.byEffort[effort] ?? { prompts: 0, cost: 0 }
    return {
      ...t,
      requests: t.requests + 1,
      input: t.input + usage.input_tokens,
      write: t.write + write,
      read: t.read + cached,
      out: t.out + usage.output_tokens,
      byEffort: { ...t.byEffort, [effort]: { ...bucket, cost: bucket.cost + cost } },
    }
  })
}

/** Counts one prompt Auto judged: under its effort, and what the judge took. */
export async function countPrompt($: EngineInterface, effort: Effort | undefined, by: Pick['by'] | undefined, ms: number, judgeTokens: number) {
  await update($, saved, old => {
    const t = asSpent(old)
    const judged = {
      jev: t.judge.jev + (by === 'jev' ? 1 : 0),
      haiku: t.judge.haiku + (by === 'haiku' ? 1 : 0),
      ms: t.judge.ms + ms,
      tokens: t.judge.tokens + judgeTokens,
    }
    if (!effort) return { ...t, judge: judged }
    const bucket = t.byEffort[effort] ?? { prompts: 0, cost: 0 }
    return { ...t, judge: judged, prompts: t.prompts + 1, byEffort: { ...t.byEffort, [effort]: { ...bucket, prompts: bucket.prompts + 1 } } }
  })
}

/** The cache lifetime a response's writes got, when it says; nothing when it wrote nothing or does not say. */
export function cacheTtlOf(usage: unknown): keyof typeof CACHE_TTL | undefined {
  const c = (usage as { cache_creation?: { ephemeral_1h_input_tokens?: number; ephemeral_5m_input_tokens?: number } } | null)
    ?.cache_creation
  if ((c?.ephemeral_1h_input_tokens ?? 0) > 0) return '1h'
  if ((c?.ephemeral_5m_input_tokens ?? 0) > 0) return '5m'
  return undefined
}

/** Most of the prompt came from the cache: it was still warm. */
export function mostlyCached(usage: unknown): boolean {
  const u = (usage ?? {}) as { input_tokens?: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number }
  const read_ = u.cache_read_input_tokens ?? 0
  const all = read_ + (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0)
  return all > 0 && read_ / all > 0.5
}

/** Save mode on or off: Auto stays at medium or below until the limit resets. The hot band's button and
 *  /promptpacer save. Says what it did. */
export async function toggleSave($: EngineInterface): Promise<string> {
  const saving = (await read($, saveUntil)) !== null
  const heat = await read($, hot)
  const until = heat?.resetsAt ? new Date(heat.resetsAt).getTime() : (await $.clock.now()) + 5 * 3600_000
  await update($, saveUntil, () => (saving ? null : until))
  return saving ? 'save mode off' : 'save mode on, Auto stays at medium or below until the limit resets'
}

/** Below this a cold cache costs too little to warn about: the next message rereads the chat at full price once. */
export const COLD_MIN_TOKENS = 400_000

/** The context's tokens when the cold band is worth showing: the cache is cold, the band not closed, and the chat big
 * enough that rereading it matters. Null otherwise, and while the size is not known yet. */
export async function coldWorth($: EngineInterface): Promise<number | null> {
  if ((await read($, cacheLeft)) !== 0 || config.hide.includes('cold') || (await read($, isColdHidden))) return null
  const tokens = lastContext?.tokens
  if (coldForced) return tokens ?? 0
  return tokens !== undefined && tokens >= COLD_MIN_TOKENS ? tokens : null
}

/** The countdown's colour for whole minutes left (rounded up, as cacheMinutes gives): none (grey), yellow or red. */
export function cacheColor(minutesLeft: number): string | undefined {
  const shown = minutesLeft - 1
  if (minutesLeft <= 0) return ICE
  if (shown > CACHE_YELLOW_MIN) return undefined
  return shown <= CACHE_RED_MIN ? RED : YELLOW
}

/** The footer's words for the time left: "58m", "<1m", or "Cold". */
export function cacheLabel(minutesLeft: number): string {
  if (minutesLeft <= 0) return '❄ Cold'
  if (minutesLeft === 1) return '<1m'
  return `${minutesLeft - 1}m`
}

/** The dashboard's countdown to the second: "58:41", or "Cold" once it ran out. */
export function cacheClock(msLeft: number): string {
  if (msLeft <= 0) return '❄ Cold'
  const s = Math.ceil(msLeft / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** How many seconds the countdown image carries: the band is redrawn once a minute, with some slack. */
export const CLOCK_FRAMES = 75
/** The dashboard's countdown as an image that ticks by itself: one frame per second, each shown for its second by a
 * CSS animation. The band is redrawn only once a minute: every redraw rebuilds the band, which restarts every image's
 * animation (the Handoff glow restarted each second while the band was redrawn for the seconds). The app sets the
 * image's font and colour to the band's, so the digits match the text around them. */
export function cacheClockSvg(msLeft: number, color: string): string {
  const start = Math.max(0, Math.ceil(msLeft / 1000))
  const frames: string[] = []
  for (let j = 0; j < CLOCK_FRAMES && start - j > 0; j++) {
    const left = start - j
    const label = `cache ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
    frames.push(`<text x="0" y="12.5" style="animation-delay:${j}s">${label}</text>`)
  }
  frames.push(`<text x="0" y="12.5" style="animation-delay:${frames.length}s;animation-duration:100000s">❄ Cold</text>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="17" viewBox="0 0 84 17"><style>text{font-size:13px;fill:${color};opacity:0;animation:f 1s step-end 1}@keyframes f{0%{opacity:1}100%{opacity:0}}</style>${frames.join('')}</svg>`
}

export let cacheTtl: keyof typeof CACHE_TTL = '1h'
export let cacheExpires = 0
/** The countdown's variables live in the module, and a reload (an update, a plugin switch) starts the module over: the
 * chat's cache did not go cold for that, so the countdown is read back from the session's state before the band draws
 * (it showed "Cold" after every reload). */
export let cacheRestored = false
export async function restoreCache($: EngineInterface) {
  if (cacheRestored) return
  cacheRestored = true
  const memo = await read($, cacheMemo)
  if (!memo || cacheExpires !== 0 || memo.expires <= 0) {
    // Nothing to go on: a "Cold" left in the shared state by the copy before is not this chat's cache.
    if (cacheExpires === 0 && !coldForced && (await read($, cacheLeft)) === 0) await update($, cacheLeft, () => null)
    return
  }
  cacheExpires = memo.expires
  cacheTtl = memo.ttl
  lastResponseAt = memo.last
}
export function rememberCache($: EngineInterface) { return update($, cacheMemo, () => ({ expires: cacheExpires, ttl: cacheTtl, last: lastResponseAt })) }
/** Writes the minutes left when they changed; the session's one timer (started in session.start) calls it. */
// What /promptpacer swamp shows as a test: a swamped chat's context.
export const SWAMP_TOKENS = 150_000
// Closed, the band stays away until the context has grown this much more.
export const SWAMP_REGROW = 50_000

/** Whether the context is swamped, from the status line's figures. Cheap: no counting, no model call. */
// A usage window this full shows the running-hot band.
export const HOT_PERCENT = 80
// Closed, the running-hot band stays away for the rest of its window, and comes back once at this many percent.
export const HOT_FINAL = 95

/** The running-hot band closed with its cross: the window (kind and reset time) and how full it was then. */
export type HotClosed = { window: string; percent: number }
export const hotWindow = (heat: { kind: string; resetsAt: string | null }) =>
  // To the quarter hour: the reset time the app reports can shift by seconds between checks.
  `${heat.kind} ${heat.resetsAt ? Math.round(new Date(heat.resetsAt).getTime() / 900_000) : ''}`

/** Whether the running-hot band shows: always until closed; closed, not again in that window unless it passes HOT_FINAL. */
export function hotVisible(heat: { kind: string; percent: number; resetsAt: string | null }, closed: HotClosed | null): boolean {
  if (!closed || closed.window !== hotWindow(heat)) return true
  return heat.percent >= HOT_FINAL && closed.percent < HOT_FINAL
}

export let hotClosedLoaded = false
/** The closed band as the store keeps it, read once per session (a new chat starts with the atom empty). */
export async function hotClosedNow($: EngineInterface): Promise<HotClosed | null> {
  if (!hotClosedLoaded) {
    hotClosedLoaded = true
    const kept = (await $.store.get('hotClosed').catch(() => null)) as HotClosed | null
    if (kept && typeof kept.window === 'string') await update($, hotHidden, () => kept)
  }
  return read($, hotHidden)
}

export async function closeHot($: EngineInterface, heat: { kind: string; percent: number; resetsAt: string | null }) {
  const closed: HotClosed = { window: hotWindow(heat), percent: heat.percent }
  await update($, hotHidden, () => closed)
  await $.store.set('hotClosed', closed).catch(() => undefined)
}

/** The fullest of the 5-hour and weekly windows, once one passes HOT_PERCENT. Save mode ends with its window. */
export async function checkHot($: EngineInterface, limits: readonly { kind: string; percentUsed: number; resetsAt?: string }[]) {
  const windows = limits.filter(l => l.kind === 'five_hour' || l.kind === 'seven_day')
  const top = windows.sort((a, b) => b.percentUsed - a.percentUsed)[0]
  const next = top && top.percentUsed >= HOT_PERCENT ? { kind: top.kind, percent: top.percentUsed, resetsAt: top.resetsAt ?? null } : null
  const was = await read($, hot)
  if (JSON.stringify(next) !== JSON.stringify(was)) {
    await update($, hot, () => next)
    $.ui.invalidate('ui.render')
  }
  const until = await read($, saveUntil)
  if (until !== null && (await $.clock.now()) >= until) await update($, saveUntil, () => null)
}

/** "14:20" for a reset time today, "Mon 14:20" further out. */
export function resetLabel(iso: string | null, now: number): string {
  if (!iso) return ''
  const at = new Date(iso)
  const hm = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`
  return at.getTime() - now < 20 * 3600_000 ? hm : `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][at.getDay()]} ${hm}`
}

/**
 * A message that says the last answer was wrong or did not work. After a prompt ran on a cheaper model, this is the
 * signal the cheaper model missed: the retry and the next few prompts stay on the chat's own model.
 */
export const REDO_RE = /^(no|nope|nah)(?![a-z'])(?! +(problem|worries|thanks|thank|need|rush|hurry))|^(that'?s |this is |it'?s )?(wrong|incorrect|not (right|correct|what i))|^(it |that |this )?(still )?(doesn'?t|didn'?t|isn'?t|does not|did not|is not) (work|fix|help|change|run|compile|pass)|^still (not|broken|wrong|failing|fails|the same|happening|doesn'?t)|^(not working|try again|do it again|redo|you missed|you forgot|you broke)|^(fel|inte rätt|funkar inte|fungerar inte|försök igen|gör om|det är fel)(?![a-zåäö])|(still (broken|wrong|failing)|try again|funkar fortfarande inte)/i
export const REDO_STAY_PROMPTS = 4
export function looksLikeRedo(text: string): boolean {
  return REDO_RE.test(text.trim().replace(/^["'“ ]+/, ''))
}

/**
 * The effort slider tips close calls only: a verdict the judge was unsure of moves one step toward cheaper or smarter.
 * The outer stops count more calls as close. A sure verdict, or one without a confidence, stays as it is.
 */
export function tipped(effort: Effort, sure: number | undefined, bias: number): Effort {
  if (!bias || sure === undefined || sure >= (Math.abs(bias) === 1 ? 0.65 : 0.85)) return effort
  const i = Math.max(0, Math.min(EFFORTS.length - 1, EFFORTS.indexOf(effort) + Math.sign(bias)))
  return EFFORTS[i]!
}

/** Floor and ceiling from the settings: what Auto picks stays between them. */
export function bounded(effort: Effort, floor: Effort, ceiling: Effort): Effort {
  const lo = EFFORTS.indexOf(floor)
  const hi = Math.max(lo, EFFORTS.indexOf(ceiling))
  return EFFORTS[Math.max(lo, Math.min(hi, EFFORTS.indexOf(effort)))]!
}

/** Save mode caps what Auto picks at medium; a higher pick comes down to it. */
export function capped(effort: Effort, saving: boolean): Effort {
  return saving && EFFORTS.indexOf(effort) > EFFORTS.indexOf('medium') ? 'medium' : effort
}

// A main-conversation turn is running: set when a prompt is sent and at each request, cleared when the turn ends (an
// aborted one too). The swamp band and card wait for it: Compact or Handoff mid-turn would cut the reply off. A turn
// with no request for TURN_STALE_MS counts as over, so a missed end never hides the band for good.
export let turnBusyAt: number | undefined
export const TURN_STALE_MS = 10 * 60_000
export function turnBusy(): boolean {
  return turnBusyAt !== undefined && Date.now() - turnBusyAt < TURN_STALE_MS
}
export async function setTurnBusy($: EngineInterface, busy: boolean) {
  const was = turnBusyAt !== undefined
  turnBusyAt = busy ? Date.now() : undefined
  if (was !== busy) $.ui.invalidate('ui.render')
}

/** A context share to draw the bars with instead of the real one, from ~/.claude/promptpacer-preview.json
 * ({"contextPercent": 45}), so how a level looks can be checked on screen without filling a chat. No file, no change. */
export async function previewPercent($: EngineInterface): Promise<number | undefined> {
  const home = (await envUserProfile($)) ?? (await envHome($))
  if (!home) return undefined
  const text = await $.fs.read(`${home}/.claude/promptpacer-preview.json`).catch(() => '')
  if (!text) return undefined
  try {
    const n = Number((JSON.parse(text) as { contextPercent?: unknown }).contextPercent)
    return Number.isFinite(n) && n >= 0 && n <= 100 ? n : undefined
  } catch {
    return undefined
  }
}

export async function checkSwamp($: EngineInterface) {
  const { context, rateLimits, cost } = await $.session.usage()
  lastCost = cost?.usd ?? null
  const preview = await previewPercent($)
  const tokens = preview === undefined ? (context.tokens ?? 0) : Math.round(((context.window || 200_000) * preview) / 100)
  // The app may leave the percent out (or give 0) while it has the tokens and the window: work it out then.
  // The window may be 1M, but Claude Code auto-compacts well before it (about 400k today). The percent shown and the alert
  // (swampAt) measure the way to that point: tokens / autoCompactThreshold, read from Claude Code itself (breakdown 'summary',
  // estimated locally; read again each minute, as the tick runs each second). Without it, CONTEXT_WINDOW_CAP is the ceiling.
  const sessionKey = await $.session.id().catch(() => '')
  const sessionRead = contextReads.get(sessionKey) ?? { at: 0 }
  contextReads.set(sessionKey, sessionRead)
  if (preview === undefined && Date.now() - sessionRead.at > 60_000) {
    sessionRead.at = Date.now()
    const breakdown = (await $.session.usage({ breakdown: 'summary' }).catch(() => undefined))?.context.breakdown
    // /context's own figures: tokens in use over the window it measures against (the compaction window, 400k today). The
    // live count leaves out the system prompt and tools, so the gap is kept and added to it between two readings.
    if (breakdown?.rawMaxTokens && breakdown.totalTokens !== undefined) {
      // The point where auto-compact runs (the window minus its buffer), as set in this user's Claude Code: the
      // chat's percent counts up to it, like the ring in the app. Off, or not reported: the whole window.
      sessionRead.window = !breakdown.isAutoCompactEnabled ? breakdown.rawMaxTokens : breakdown.autoCompactThreshold ?? breakdown.rawMaxTokens - COMPACT_BUFFER
      sessionRead.gap = breakdown.totalTokens - (context.tokens ?? 0)
    }
  }
  const compactAt = preview === undefined && context.window ? (sessionRead.window ?? Math.min(CONTEXT_WINDOW_CAP - COMPACT_BUFFER, context.window)) : undefined
  if (compactAt) context.window = compactAt
  const shown = preview === undefined && compactAt ? tokens + (sessionRead.gap ?? 0) : tokens
  const percent = preview ?? (compactAt ? (shown / compactAt) * 100 : context.percent || (context.window ? (tokens / context.window) * 100 : 0))
  if (preview !== undefined && !context.window) context.window = 200_000
  const wasStep = handoffGlowStep(lastContext?.percent ?? 0)
  lastContext = { tokens: shown, window: context.window ?? 0, percent }
  // The Handoff button turns white and glows harder with the context: redraw the band when it crosses a step.
  if (handoffGlowStep(percent) !== wasStep) $.ui.invalidate('ui.render')
  lastRates = rateLimits ?? []
  await checkHot($, rateLimits ?? [])
  const over = percent >= config.swampAt
  const next = over ? shown : null
  if (next !== (await read($, swamped))) {
    await update($, swamped, () => next)
    $.ui.invalidate('ui.render')
  }
}

// A draw this soon after the ask may come before the app has the band up, so it does not count.
export const REDRAW_SETTLE_MS = 500
export async function showCache($: EngineInterface) {
  // No response seen by this copy yet (it loaded mid-chat, after a plugin switch or reload): a 0 left in the shared
  // state by an earlier copy is not this chat's cache, so the countdown goes blank until the next response.
  if (cacheExpires === 0) {
    if (!coldForced && (await read($, cacheLeft)) !== null) {
      await update($, cacheLeft, () => null)
      $.ui.invalidate('ui.render')
    }
    return
  }
  const minutes = await cacheMinutes($)
  const was = await read($, cacheLeft)
  if (minutes === was) return
  await update($, cacheLeft, () => minutes)
  // Going cold or warm adds or removes the band above the prompt; the desktop app redraws that site only when asked.
  if ((minutes === 0) !== (was === 0)) $.ui.invalidate('ui.render')
}

/** Minutes left, rounded up, so "1" means under a minute and 0 means cold. */
export async function cacheMinutes($: EngineInterface): Promise<number> {
  const left = cacheExpires - (await $.clock.now())
  return left <= 0 ? 0 : Math.ceil(left / 60_000)
}

/** A response came back: the cache is warm again for its whole lifetime, and the countdown restarts. */
export let usageLogged = false
export let lastResponseAt: number | undefined
// Main-conversation replies this copy has seen, for /promptpacer debug.
export let repliesSeen = 0
export async function cacheTouched($: EngineInterface, usage: unknown) {
  const now = await $.clock.now()
  repliesSeen++
  if (!usageLogged) {
    usageLogged = true
    void proof($, `first response usage: ${JSON.stringify(usage)}`)
  }
  // When the response does not say, the cache tells by itself: read back after more than 5 minutes means 1 hour.
  const ttl = cacheTtlOf(usage) ?? (lastResponseAt !== undefined && now - lastResponseAt > CACHE_TTL['5m'] && mostlyCached(usage) ? '1h' : undefined)
  lastResponseAt = now
  coldForced = false
  // A reply that wrote only a short 5-minute tail still reads the rest from the 1-hour cache: once 1h is seen, a
  // 5m reading never pulls the countdown back down (that showed "Cold" while the cache was warm).
  if (ttl && ttl !== cacheTtl && !(ttl === '5m' && cacheTtl === '1h' && mostlyCached(usage))) {
    cacheTtl = ttl
    void proof($, `cache lifetime ${ttl}`)
  }
  cacheExpires = now + CACHE_TTL[cacheTtl]
  await rememberCache($)
  if (await read($, isColdHidden)) await update($, isColdHidden, () => false)
  await showCache($)
}

/**
 * Compacts the conversation from the footer once the cache has gone cold: the next message would write the whole
 * context to the cache again, so a summary makes it small first. The countdown hides until the next response.
 */
export async function compactCold($: EngineInterface, note = '') {
  if (await read($, isCompacting)) return
  await update($, compactAsk, () => false)
  await update($, isCompacting, () => true)
  await setHandoffCard($, 'compacting', false)
  let compacted = false
  try {
    // The app's own /compact, run as if typed: nothing lands in the prompt box, nothing to send. It waits for the
    // session to be idle, where a direct $.session.compact() is refused whenever the app counts a turn as running.
    // A note goes after /compact as the app's own instructions for the summary.
    await $.command.run({ command: 'compact', args: note.trim() })
    cacheExpires = 0
    await rememberCache($)
    await update($, cacheLeft, () => null)
    compacted = true
  } catch (error) {
    const why = error instanceof Error ? error.message : String(error)
    void proof($, `compact failed: ${why}`)
    $.ui.toast(`promptpacer: compact failed: ${why.slice(0, 140)}`)
  } finally {
    await update($, isCompacting, () => false)
    // Complete, or gone when it failed (the toast says why).
    if (compacted) {
      await setHandoffCard($, 'compacted', false)
      $.clock.after(COMPACT_CARD_MS + 100, () => $.ui.invalidate('ui.render'))
    } else await update($, handoffCard, card => (card?.kind === 'compacting' ? null : card))
  }
}

// The handoff: one click writes a handoff, clears the chat and sends the handoff into it as the first message.
// The quick handoff is written by a fork, which has no tools: it says what the chat last saw and marks what it cannot
// check. The full handoff (the person's own skill) is the one that inspects git and saves files.
export const HANDOFF_PROMPT = [
  'Write a handoff so this work can continue in a fresh chat that has no other context.',
  '',
  'Start with the project, its folder and the branch. Then:',
  '- Goal: one or two lines.',
  '- Done: what changed, with file paths, and how each change was checked. Never present something planned, skipped or untested as done.',
  '- Not done: what is half done, and the concrete blocker (a failed check, a missing approval, an open question).',
  '- Git: local changes, local commits, pushed commits and open PRs, as last seen in this chat. You cannot check now, so say "as of last check".',
  '- Next steps in priority order. Make the first one runnable: a file path, a command or a specific decision. Mark every step that needs the user with "needs user".',
  '- To resume: the start command, the preview URL, and the limits on what is allowed (what needs the user\'s approval, test vs production).',
  '- Do not redo: decisions made and why, approaches that failed.',
  '',
  'Give only the final state of anything that changed during the chat. Point to specs, plans and files instead of ' +
    'copying them. Leave out what is finished and no longer matters. Never include secrets, environment values or raw ' +
    'logs. Write in the language the user writes in. Short bullets, at most about 40 lines. Do not use tools. Reply ' +
    'with the handoff only, no preamble or farewell.',
].join('\n')

/** The full handoff when no skill of the person's is picked: a turn that may check git and save the handoff, then
 * replies with it. Slower than the quick fork, and it leaves HANDOFF.md in the project for the next chat to read. */
export const HANDOFF_FULL_PROMPT = [
  'Write a handoff so this work can continue in a fresh chat that has no other context. You may use tools for this.',
  '',
  '1. Check the real state: git status, the last few commits, whether the branch is pushed, open PRs if gh is set up.',
  '2. Rewrite HANDOFF.md in the project root from scratch (keep it under 80 lines): branch and open PRs, what is half done,',
  '   next steps with the first one runnable, what only the user can do, and pointers to specs, plans and files.',
  '   Never put secrets or environment values in it.',
  '3. Reply with the handoff itself, in the same shape:',
  '',
  HANDOFF_PROMPT.split('\n').slice(2).join('\n').replace('Do not use tools. ', ''),
].join('\n')

/** The first message of the fresh chat: the handoff, then what to do with it. */
export function handoffMessage(handoff: string, after: HandoffAfter, skill?: string): string {
  const ask =
    after === 'confirm'
      ? 'Read this, say in two lines where things stand and what is next, then wait for me.'
      : 'Continue with the next step. If it is marked "needs user", say what you need and wait.'
  // A full handoff is the person's own skill: it saves the handoff (a file, memories), and its last words in the chat
  // are often only a note that it did. The new chat is told to read what the skill saved before anything else.
  if (skill)
    return (
      `Handoff from the previous chat: it ran /${skill}, which saved the handoff. Its last words there:\n\n${handoff.trim()}\n\n` +
      `First read the handoff /${skill} saved: the files named above, or HANDOFF.md in the project if none is named. ${ask}`
    )
  return `Handoff from the previous chat:\n\n${handoff.trim()}\n\n${ask}`
}

/** The choice the handoff bar opens on: the one made last, else quick and the configured after. */
export async function lastHandoffChoice($: EngineInterface): Promise<HandoffChoice> {
  const kept = (await $.store.get('handoffChoice').catch(() => null)) as Partial<HandoffChoice> | null
  const kind = kept?.kind === 'full' ? 'full' : 'quick'
  const after = (['continue', 'confirm', 'copy'] as const).find(a => a === kept?.after) ?? config.handoffAfter
  return { kind, after }
}

/** Opens the handoff bar above the prompt: the footer's ⇄ and the swamp band's Handoff. */
export async function openHandoffBar($: EngineInterface) {
  if ((await read($, handoffStage)) !== null) return
  const choice = await lastHandoffChoice($)
  await update($, handoffPick, () => choice)
  $.ui.invalidate('ui.render')
}

/** The Enter mark as Claude's prompt box draws it: a return arrow, down the right side and back left. */
export function enterSvg(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><g fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 2.5V7.2A1.8 1.8 0 0 1 9.7 9H2.8"/><path d="M5.3 6.4 2.7 9l2.6 2.6"/></g></svg>`
}
/** The compact bar's Compact: a white pill like the app's primary buttons, GO_CELLS wide. */
// The narrowest bar (in cells) that still has room for a Compact button beside Auto and Handoff.
export const COMPACT_BUTTON_MIN_COLUMNS = 80
export const GO_CELLS = 12
export const GO_W = Math.round(GO_CELLS * 7.9)
export function goPillSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${GO_W}" height="20" viewBox="0 0 ${GO_W} 20"><rect width="${GO_W}" height="20" rx="5" fill="#ffffff"/></svg>`
}
export async function closeHandoffBar($: EngineInterface) {
  await update($, handoffPick, () => null)
  $.ui.invalidate('ui.render')
}

/** What the handoff does, by the choice: who writes it, then what follows. */
export function handoffWhat(choice: HandoffChoice, skill: string): { by: string; then: string } {
  const by = choice.kind === 'full' ? (skill ? `/${skill}, slower` : 'Checks git and saves HANDOFF.md, slower') : 'Done in seconds'
  const then =
    choice.after === 'copy'
      ? 'Copied, chat stays.'
      : choice.after === 'confirm'
          ? 'Clears chat, then waits.'
          : 'Clears chat, carries on.'
  return { by, then }
}

/** What a handoff fork came to, in a few words for /promptpacer debug: its reason when it wrote nothing. */
export function forkOutcome(result: unknown, ms: number): string {
  const took = `${(ms / 1000).toFixed(1)}s`
  if (result instanceof Error) return `threw: ${result.message.slice(0, 120)} (${took})`
  const r = result as ModelForkResult | undefined
  if (!r || typeof r !== 'object' || !('isAnswered' in r)) return `threw: ${String(result).slice(0, 120)} (${took})`
  if (r.isAnswered) {
    const u = r.usage
    const input = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens
    const cached = input ? Math.round((u.cache_read_input_tokens / input) * 100) : 0
    return r.text.trim() ? `answered, ${u.output_tokens} out, ${cached}% cached (${took})` : `answered with blank text (${took})`
  }
  if (r.reason === 'api-error') return `api-error ${r.status ?? 'no response'} ${r.error} (${took})`
  return `${r.reason} (${took})`
}

/** The user and plugin skills, for the handoff picker in the settings and the setup guide. */
export async function loadInstalledSkills($: EngineInterface) {
  // Read here, once, not while drawing: a slow or refused lookup must not cost the panel.
  const installed = await $.command.list().catch(() => [])
  // At most 25, handoff-like ones first: a picker with hundreds of options is more than the slot takes.
  const names = [...new Set(installed.filter(c => c.source === 'user' || c.source === 'plugin').map(c => c.name))]
    .filter(name => !name.startsWith('promptpacer'))
    .sort((a, b) => Number(!/handoff/i.test(a)) - Number(!/handoff/i.test(b)) || a.localeCompare(b))
    .slice(0, 25)
  await update($, installedSkills, () => names)
}

/** When this chat asked for the settings: a save in ANOTHER chat (the pane can be seated there) closes them here. */
export let settingsOpenedAt = 0
// VS Code: whether this load has asked the app to open the settings pane.
export let settingsPaneAsked = false
export function setSettingsPaneAsked(value: boolean) { settingsPaneAsked = value }
export function setSettingsOpenedAt(value: number) { settingsOpenedAt = value }

/** Opens the promptpacer settings panel above the prompt: the app does not let a plugin open its /plugin dialog. */
export async function openPluginSettings($: EngineInterface) {
  await loadInstalledSkills($)
  settingsOpenedAt = Date.now()
  // VS Code: the pane may be gone while the state still says open (closed without a ui.close, or the open failed);
  // asking again must open it again, as the gear button does.
  if (!(await Promise.resolve().then(() => $.ui.panes()).catch(() => [])).some(pane => pane.id === SETTINGS_PANE)) settingsPaneAsked = false
  await update($, settingsOpen, () => true)
  // Before a chat's first message the app may start the mod's session afresh for each command, and the state with
  // it: the request also goes to the store, which outlives that, and the next drawing picks it up.
  // The store is shared by every chat, so the request names this one: another chat must not open its panel too.
  await $.store.set('openSettingsAt', { at: Date.now(), session: await $.session.id().catch(() => '') })
  $.ui.invalidate('ui.render')
}

/** The settings rows the panel changes, by field: saved as the plugin's own setting and used at once. */
// Small purple marks beside the settings rows' titles: text glyphs, which draw wherever text does (an Svg there did not).
export const ICON_EFFORT = '◔'
export const ICON_JUDGE = '⚖︎'
export const ICON_HANDOFF = '⇄'
export const ICON_SHOW = '◉'
export const SETTING_FIELDS = {
  judge: 'judge',
  bias: 'effortBias',
  floor: 'effortFloor',
  ceiling: 'effortCeiling',
  handoffAfter: 'handoffAfter',
  handoffSkill: 'handoffSkill',
  hide: 'hide',
  swampAt: 'swampAt',
  layout: 'layout',
  compactWith: 'compactWith',
  handoffButton: 'handoffButton',
  detailRows: 'detailRows',
  ctxPos: 'ctxPos',
  ctxMode: 'ctxMode',
  mainMode: 'mainMode',
  mainPos: 'mainPos',
  ctxJoin: 'ctxJoin',
  ctxOrder: 'ctxOrder',
  useOrder: 'useOrder',
  whereOrder: 'whereOrder',
  useMode: 'useMode',
  whereMode: 'whereMode',
  ctxPct: 'ctxPct',
  ctxTokens: 'ctxTokens',
  frame: 'frame',
  sep: 'sep',
  groupSep: 'groupSep',
  showCost: 'showCost',
  showLines: 'showLines',
  where: 'where',
  whereGit: 'whereGit',
  whereName: 'whereName',
  whereBranch: 'whereBranch',
  use5h: 'use5h',
  use7d: 'use7d',
  useBar: 'useBar',
  statusUsage: 'statusUsage',
  useJoin: 'useJoin',
  whereJoin: 'whereJoin',
  groupOrder: 'groupOrder',
  mainLine: 'mainLine',
  ctxLine: 'ctxLine',
  useLine: 'useLine',
  whereLine: 'whereLine',
  btnAuto: 'btnAuto',
  btnCompact: 'btnCompact',
  btnSettings: 'btnSettings',
  usePct: 'usePct',
  useReset: 'useReset',
  modelAuto: 'modelAuto',
  helpers: 'helpers',
  theme: 'theme',
  appearance: 'appearance',
} as const

export async function saveSetting($: EngineInterface, field: keyof typeof SETTING_FIELDS, value: string) {
  const { deny } = await $.config
    .set({ key: `promptpacer.${SETTING_FIELDS[field]}`, value })
    .catch((error: unknown) => ({ deny: error instanceof Error ? error.message : String(error) }))
  // Some Claude Code builds have no /config row for a plugin's settings and refuse the write: the choice is kept in
  // the mod's own store then, and read back at the next session start. A write that lands clears that copy.
  const kept = ((await $.store.get('savedSettings').catch(() => null)) ?? {}) as Record<string, string>
  const { [SETTING_FIELDS[field]]: _old, ...others } = kept
  const stored = await $.store
    .set('savedSettings', deny ? { ...kept, [SETTING_FIELDS[field]]: value } : others)
    .then(() => true)
    .catch(() => false)
  if (deny && !stored) $.ui.toast(`promptpacer: could not save ${field}: ${String(deny).slice(0, 120)}`)
  const raw: Record<string, unknown> = {
    judge: config.judge,
    effortBias: String(config.bias),
    effortFloor: config.floor,
    effortCeiling: config.ceiling,
    handoffAfter: config.handoffAfter,
    handoffSkill: config.handoffSkill,
    hide: config.hide.join(','),
    swampAt: String(config.swampAt),
    layout: config.layout,
    compactWith: config.compactWith,
    handoffButton: config.handoffButton,
    detailRows: config.detailRows,
    ctxPos: config.ctxPos,
    ctxMode: config.ctxMode,
    mainMode: config.mainMode,
    mainPos: config.mainPos,
    ctxJoin: config.ctxJoin,
    ctxOrder: config.ctxOrder,
    useOrder: config.useOrder,
    whereOrder: config.whereOrder,
    useMode: config.useMode,
    whereMode: config.whereMode,
    ctxPct: config.ctxPct,
    ctxTokens: config.ctxTokens,
    frame: config.frame,
    sep: config.sep,
    groupSep: config.groupSep,
    showCost: config.showCost,
    showLines: config.showLines,
    where: config.where,
    whereGit: config.whereGit,
    whereName: config.whereName,
    whereBranch: config.whereBranch,
    use5h: config.use5h,
    use7d: config.use7d,
    useBar: config.useBar,
    statusUsage: config.statusUsage,
    useJoin: config.useJoin,
    whereJoin: config.whereJoin,
    groupOrder: config.groupOrder,
    mainLine: config.mainLine,
    ctxLine: config.ctxLine,
    useLine: config.useLine,
    whereLine: config.whereLine,
    btnAuto: config.btnAuto,
    btnCompact: config.btnCompact,
    btnSettings: config.btnSettings,
    usePct: config.usePct,
    useReset: config.useReset,
    modelAuto: config.modelAuto,
    helpers: config.helpers,
    theme: config.theme,
    appearance: config.appearance,
    [SETTING_FIELDS[field]]: value,
  }
  config = { ...readConfig(raw), typesafeKey: config.typesafeKey }
  applyTheme()
  $.ui.invalidate('ui.render')
}

/** How long the "Settings saved" card stays above the prompt. */
export const SAVED_CARD_MS = 2500
/** The card after Save: the bar's own colours, one line, nothing moving. */
export function savedCardTree($: EngineInterface, e: RenderInput<'AbovePrompt'>) {
  const { Box, Text } = themedEls($.ui.resolve(e))
  const line = (
    <Box key="saved" flexDirection="row" alignItems="center" gap={1} paddingX={1} {...(e.surface === 'vscode' ? { backgroundColor: '#00000000', borderStyle: 'round' as const, borderColor: '#00000000' } : { backgroundColor: DASH_BG, borderStyle: 'round' as const, borderColor: DASH_EDGE })}>
      <Text color={accent()}>✓</Text>
      <Text bold>Settings saved</Text>
    </Box>
  )
  return line
}

/** A TYPESAFE_API_KEY line set in an .env file's text: replaced where it is, added where it is not. */
export function withJevKey(text: string, key: string): string {
  const line = `TYPESAFE_API_KEY=${key}`
  if (/^\s*TYPESAFE_API_KEY\s*=.*$/m.test(text)) return text.replace(/^\s*TYPESAFE_API_KEY\s*=.*$/m, line)
  return `${text}${text && !text.endsWith('\n') ? '\n' : ''}${line}\n`
}

/**
 * A key pasted in the panel goes to ~/.config/jev/.env, the file the jev skills read: a plugin cannot write the
 * app's secret settings. From then on that file wins over an older key in the settings.
 */
export async function saveJevKey($: EngineInterface, key: string, setJudge = true) {
  const clean = key.trim()
  if (!clean) return
  const home = (await envUserProfile($)) ?? (await envHome($))
  if (!home) {
    $.ui.toast('promptpacer: no home folder found to save the key in.')
    return
  }
  const path = `${home}/.config/jev/.env`
  const before = await $.fs.read(path).catch(() => '')
  try {
    await $.fs.write(path, withJevKey(typeof before === 'string' ? before : '', clean))
  } catch (error) {
    $.ui.toast(`promptpacer: could not save the key: ${(error instanceof Error ? error.message : String(error)).slice(0, 120)}`)
    return
  }
  await $.store.set('keyFromFile', true)
  keyFromFile = true
  askJevFile = undefined
  if (setJudge && config.judge !== 'jev') await saveSetting($, 'judge', 'jev')
  await update($, judgeDown, () => null)
  warned.clear()
  $.ui.toast('promptpacer: key saved. Jev judges from the next message.')
  $.ui.invalidate('ui.render')
}

/** A TypeSafe key the jev judge would use (see jevKey). */
export async function findTypesafeKey($: EngineInterface): Promise<boolean> {
  return Boolean(await jevKey($))
}


export type SetupStep = 'pick' | 'jev' | 'lean' | 'handoff' | 'look' | 'done'

/** The lean's five stops, cheaper to smarter: a name, and what it does to the judge's pick (see tipped). */
export const LEAN_STOPS = [
  ['Cheapest', 'more picks go lower'],
  ['Cheaper', 'unsure picks go lower'],
  ['Balanced', 'the judge decides'],
  ['Smarter', 'unsure picks go higher'],
  ['Smartest', 'more picks go higher'],
] as const

/** The guide's step after this one: the judge (with its key or URL), the lean, the handoff, then done. */
export function setupNext(step: SetupStep): SetupStep | null {
  if (step === 'pick' || step === 'jev') return 'lean'
  if (step === 'lean') return 'handoff'
  if (step === 'handoff') return 'look'
  if (step === 'look') return 'done'
  return null
}

/** The step Back goes to: the judge's key or URL goes back to the pick, as does the lean. */
export function setupBack(step: SetupStep): SetupStep | null {
  if (step === 'jev' || step === 'lean') return 'pick'
  if (step === 'handoff') return 'lean'
  if (step === 'look') return 'handoff'
  if (step === 'done') return 'look'
  return null
}

/** "2/3" for the step shown; the closing step has no number. */
export function setupCounter(step: SetupStep): string {
  const n = { pick: 1, jev: 1, lean: 2, handoff: 3, look: 4, done: 0 }[step]
  return n ? `${n}/4` : ''
}

/** Shows a step of the guide; the handoff step needs the installed skills to pick from. */
export async function goSetup($: EngineInterface, step: SetupStep | null) {
  if (step === 'handoff') await loadInstalledSkills($)
  await update($, setupStep, () => step)
}

/** The guide's choices over the saved settings: what each step shows. */
export function setupShown(draft: SettingsDraft, saved: JudgeConfig) {
  return {
    judge: (draft.judge ?? saved.judge) as JudgeConfig['judge'],
    bias: draft.bias !== undefined ? Number(draft.bias) : saved.bias,
    handoffSkill: draft.handoffSkill ?? saved.handoffSkill,
    hide: (draft.hide ?? saved.hide.join(',')).split(',').filter(Boolean) as Hideable[],
    appearance: (draft.appearance ?? saved.appearance) as JudgeConfig['appearance'],
  }
}

/** Saves what the guide changed, only the fields that differ, then empties its draft. */
export async function flushSetup($: EngineInterface) {
  const draft = await read($, setupDraft)
  await update($, setupDraft, () => ({}))
  const saved: Record<string, string> = {
    judge: config.judge,
    bias: String(config.bias),
    handoffSkill: config.handoffSkill,
    hide: config.hide.join(','),
    appearance: config.appearance,
  }
  const changes: Record<string, string> = {}
  for (const field of ['hide', 'judge', 'bias', 'handoffSkill', 'appearance'] as const) {
    const value = draft[field]
    if (value !== undefined && value.trim() !== saved[field]) changes[field] = value.trim()
  }
  await $.store.set('setupSave', changes)
  await drainSetupSave($)
}

export let drainingSetup = false

/**
 * Saves the setup's changes one at a time from the store. Each saved setting reloads the plugin, which cuts off a loop
 * here, so a field leaves the store before it is saved and the reloaded plugin carries on with the rest.
 */
export async function drainSetupSave($: EngineInterface) {
  if (drainingSetup) return
  drainingSetup = true
  try {
    for (;;) {
      const queue = ((await $.store.get('setupSave').catch(() => null)) ?? {}) as Record<string, string>
      const [field] = Object.keys(queue)
      if (!field) return
      const { [field]: value, ...rest } = queue
      await $.store.set('setupSave', Object.keys(rest).length ? rest : null)
      if (field in SETTING_FIELDS) await saveSetting($, field as keyof typeof SETTING_FIELDS, value!)
    }
  } finally {
    drainingSetup = false
  }
}

/** The judge is settled (picked or skipped): the guide does not open by itself again, and the footer shows ⚙. */
export async function markSetupDone($: EngineInterface) {
  await Promise.all([update($, setupPending, () => false), $.store.set('setupDone', true)])
}

/** Closes the guide at its last step, saving what was picked. */
export async function finishSetup($: EngineInterface) {
  await markSetupDone($)
  await goSetup($, null)
  await flushSetup($)
}

/** The ✕: closes the guide; what was picked so far is kept. */
export async function closeSetup($: EngineInterface) {
  await goSetup($, null)
  await flushSetup($)
}

/** The person picked a judge in the guide: then the judge's key or URL, or the next step. Saved at the end. */
export async function pickJudge($: EngineInterface, choice: 'haiku' | 'jev') {
  // Haiku is saved as Auto: Jev whenever a TypeSafe key is there, Haiku otherwise and whenever Jev does not answer.
  await update($, setupDraft, d => ({ ...d, judge: choice === 'haiku' ? 'auto' : choice }))
  await markSetupDone($)
  if (choice === 'haiku') {
    $.ui.toast('promptpacer: Haiku 5.5 judges, no key needed. Add a Jev key later for faster answers.')
    return goSetup($, 'lean')
  }
  if (choice === 'jev' && (await findTypesafeKey($))) {
    $.ui.toast('promptpacer: Jev judges with the TypeSafe key it found.')
    return goSetup($, 'lean')
  }
  await goSetup($, choice)
}

/** 1234 -> "1.2k", 87 -> "87". */
export function tokens(n: number): string {
  const v = Math.abs(n)
  const text = v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
  return n < 0 ? `-${text}` : text
}

export const share = (part: number, whole: number) => `${Math.round((part / whole) * 100)} %`

/**
 * What /promptpacer stats answers: what the prompts Auto steered cost, measured, split by kind and by effort,
 * and what the judge took. No "saved" figure: what a prompt would have cost at another effort is not known,
 * since effort mostly changes how many tool calls it makes. Cost is in tokens weighted as priced (WEIGHT).
 */
export function savedText(raw: Spent): string {
  const t = asSpent(raw)
  const judged = t.judge.jev + t.judge.haiku
  const helperRuns = EFFORTS.reduce((n, e) => n + (t.helpers.runs[e] ?? 0), 0)
  if (t.prompts === 0 && judged === 0 && t.moved === 0 && helperRuns === 0) return 'nothing measured yet'
  const input = t.input * WEIGHT.input
  const write = t.write * WEIGHT.write
  const cached = t.read * WEIGHT.read
  const out = t.out * WEIGHT.out
  const total = input + write + cached + out
  const lines = [
    `${t.prompts} prompts, ${t.requests} requests, cost about ${tokens(Math.round(total))} tokens weighted by price` +
      (total > 0 ? ` (cache reads ${share(cached, total)}, cache writes ${share(write, total)}, output ${share(out, total)})` : ''),
  ]
  const per = EFFORTS.filter(e => t.byEffort[e]?.prompts).map(e => {
    const b = t.byEffort[e]!
    return `${EFFORT_LABELS[e]} ${b.prompts}, average ${tokens(Math.round(b.cost / b.prompts))}`
  })
  if (per.length) lines.push(`Per prompt: ${per.join('; ')}`)
  if (t.moved) {
    lines.push(`Cheaper model: ${t.moved} prompt${t.moved === 1 ? '' : 's'} moved down, ${t.redone} redone (${share(t.redone, t.moved)})`)
  }
  if (helperRuns) {
    const per = EFFORTS.filter(e => t.helpers.runs[e]).map(e => `${EFFORT_LABELS[e]} ${t.helpers.runs[e]}`)
    lines.push(`Helpers: ${helperRuns} subagent${helperRuns === 1 ? '' : 's'} (${per.join(', ')}), ${t.helpers.requests} requests, cost about ${tokens(Math.round(t.helpers.cost))} tokens`)
  }
  if (judged) {
    lines.push(`Judge: Jev ${t.judge.jev}, Haiku ${t.judge.haiku}, average ${Math.round(t.judge.ms / judged)} ms, ${tokens(t.judge.tokens)} tokens in all`)
  }
  return lines.join('\n')
}

export async function toggleAutoEffort($: EngineInterface) {
  const turnOn = !(await read($, isAuto))
  await update($, isAuto, () => turnOn)
  await $.store.set('isAuto', turnOn)
}

/** Everything a redraw needs, read together: the reads go out at once instead of one after the other. */
// The context figures from the last usage check, for the cache tooltip.
// The ceiling used when Claude Code does not report its auto-compact point (tokens): the context percent is measured up to it.
export const CONTEXT_WINDOW_CAP = 400_000
// Auto-compact fires this far before the window fills (33.3k, as /context shows it): 366.7k for a 400k window. Used only
// when the session does not report its own threshold.
export const COMPACT_BUFFER = 33_300
/** The colour halfway (by `t`) from `a` to `b`; `a` itself when either is not #rrggbb. */
export function mixHex(a: string, b: string, t: number): string {
  const ok = (c: string) => /^#[0-9a-f]{6}$/i.test(c)
  if (!ok(a) || !ok(b)) return a
  const ch = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16)
  return '#' + [0, 1, 2].map(i => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('')
}
// The folder and git branch of the session, read at most every 10 s.
export let whereInfo: { name: string; branch: string; git?: { changed: number; untracked: number; ahead: number; behind: number; conflicts: number } } | null = null
export let whereAt = 0
export let whereWithGit = false
/** The last folder and branch read, at once. A stale one is read again in the background and the band redrawn when it
 * changed: `git status` in a big repository can take seconds, and the draw must not wait on it. */
export function readWhere($: EngineInterface, withGit: boolean) {
  if (Date.now() - whereAt < 10_000 && whereWithGit === withGit) return whereInfo
  whereAt = Date.now()
  whereWithGit = withGit
  const before = JSON.stringify(whereInfo)
  void refreshWhere($, withGit).then(info => {
    whereInfo = info
    if (JSON.stringify(info) !== before) $.ui.invalidate('ui.render')
  }).catch(() => undefined)
  return whereInfo
}
export async function refreshWhere($: EngineInterface, withGit: boolean): Promise<typeof whereInfo> {
  const dir = await $.session.cwd().catch(() => '')
  if (!dir) return null
  const name = dir.split(/[\\/]/).filter(Boolean).pop() ?? dir
  // v2 porcelain: one call gives the branch, ahead/behind and every changed, untracked and conflicted path.
  const out = await $.process.run(['git', '-C', dir, 'status', '--porcelain=v2', '--branch', withGit ? '-uall' : '-uno'], { timeoutMs: 4000 }).catch(() => null)
  if (!out || out.exitCode !== 0) return { name, branch: '' }
  let branch = ''
  let oid = ''
  const git = { changed: 0, untracked: 0, ahead: 0, behind: 0, conflicts: 0 }
  for (const line of String(out.stdout ?? '').split('\n')) {
    if (line.startsWith('# branch.head ')) branch = line.slice(14).trim()
    else if (line.startsWith('# branch.oid ')) oid = line.slice(13).trim()
    else if (line.startsWith('# branch.ab ')) {
      const m = /\+(\d+) -(\d+)/.exec(line)
      if (m) { git.ahead = Number(m[1]); git.behind = Number(m[2]) }
    } else if (line.startsWith('1 ') || line.startsWith('2 ')) git.changed++
    else if (line.startsWith('u ')) git.conflicts++
    else if (line.startsWith('? ')) git.untracked++
  }
  if (branch === '(detached)') branch = oid ? `@${oid.slice(0, 7)}` : ''
  return { name, branch, git: withGit ? git : undefined }
}
// Claude's own orange, for the model mark.
export const CLAUDE_COLOR = '#D97757'
export let compactThreshold: number | undefined
/** What each session's /context said last: the point where its auto-compact runs, and the tokens the live count leaves out.
 * Kept per session: two chats may run on different models and windows. */
export const contextReads = new Map<string, { at: number; window?: number; gap?: number }>()
export let lastContext: { tokens: number; window: number; percent: number } | null = null
// The session cost from the last usage read, for the line's cost item.
export let lastCost: number | null = null
// Lines the chat changed, as Claude Code counts them: summed from the transcript's tool results (recountLines), and
// moved on live by each tool.call in between.
export let sessionLines = { added: 0, removed: 0 }
/** The lines one tool result changed: Edit, MultiEdit and Write give their diff, Bash the working-tree diff it saw, and
 * a subagent's result the lines its own tools changed. */
export function linesOf(tool: string, result: unknown, isError?: boolean): { added: number; removed: number } {
  let added = 0, removed = 0
  const out = result as Record<string, unknown> | undefined
  if (isError || !out || typeof out !== 'object') return { added, removed }
  const hunks = (x: unknown) => {
    for (const h of Array.isArray(x) ? x : []) for (const l of ((h as { lines?: unknown }).lines as string[] | undefined) ?? []) {
      if (typeof l !== 'string') continue
      if (l.startsWith('+')) added++
      else if (l.startsWith('-')) removed++
    }
  }
  if (tool === 'Edit' || tool === 'MultiEdit') hunks(out.structuredPatch)
  else if (tool === 'Write') {
    if (out.type === 'create' && typeof out.content === 'string') added += out.content ? out.content.split('\n').length : 0
    else hunks(out.structuredPatch)
  } else if (tool === 'Bash') {
    const d = out.bashEditDiff as { changedLines?: ({ added: number; removed: number } | null)[]; files?: { hunks?: unknown }[] } | undefined
    if (d?.changedLines) for (const x of d.changedLines) { added += x?.added ?? 0; removed += x?.removed ?? 0 }
    else for (const f of d?.files ?? []) hunks(f.hunks)
  } else if (tool === 'Agent' || tool === 'Task') {
    const s = out.toolStats as { linesAdded?: number; linesRemoved?: number } | undefined
    added += s?.linesAdded ?? 0
    removed += s?.linesRemoved ?? 0
  }
  return { added, removed }
}
/** One tool call's lines, added at once so the line moves while the turn runs. A subagent's own calls come through here
 * too, so its Agent result is left to the recount. */
export function countChanged($: EngineInterface, tool: string, r: unknown) {
  if (tool === 'Agent' || tool === 'Task') return
  try {
    const x = linesOf(tool, (r as { result?: unknown }).result, (r as { isError?: boolean }).isError)
    if (x.added || x.removed) {
      sessionLines = { added: sessionLines.added + x.added, removed: sessionLines.removed + x.removed }
      $.ui.invalidate('ui.render')
    }
  } catch {
    // A count that fails leaves the tool's answer as it was.
  }
}
/** The whole chat's lines, as the VS Code extension counts them, else summed from the transcript's tool results. Right
 * after a reload and when a turn ends. */
export async function recountLines($: EngineInterface) {
  try {
    const rows = await $.session.messages()
    if (!Array.isArray(rows)) return
    const fromHistory = await linesFromFileHistory($, rows, await fileHistoryDir($)).catch(() => null)
    if (fromHistory) sessionLines = fromHistory
    else {
      let added = 0, removed = 0
      for (const m of rows) for (const t of m.toolUses ?? []) {
        const x = linesOf(t.tool, t.result, (t as { isError?: boolean }).isError)
        added += x.added
        removed += x.removed
      }
      sessionLines = { added, removed }
    }
    $.ui.invalidate('ui.render')
  } catch {
    // The live count stays.
  }
}

/** Each file's last count, by path, with the copy, size and time it was made from. */
export const lineCounts = new Map<string, { key: string; added: number; removed: number }>()
/** Claude Code keeps, before a file tool first changes a file, a copy of it in <config>/file-history/<session>/, named
 * by the first 16 hex of the SHA-256 of the file's path with @v1, @v2... The VS Code extension's +N -M is each file's
 * first copy against the file now, summed; a file Write created has no copy and counts whole. This reads the same.
 * shortcut: the folder and its names are Claude Code's own, not an API; null (the transcript count) when they differ. */
export async function fileHistoryDir($: EngineInterface): Promise<string | null> {
  const sid = await $.session.id().catch(() => '')
  const home = await envHome($)
  const config = (await envConfigDir($)) ?? (home ? `${home}/.claude` : undefined)
  return sid && config ? `${config}/file-history/${sid}` : null
}
export async function linesFromFileHistory($: EngineInterface, rows: { toolUses?: { tool: string; input: Record<string, unknown>; result?: unknown }[] }[], dir: string | null) {
  if (!dir) return null
  const entries = await $.fs.list(dir).catch(() => null)
  if (!entries) return null
  // The first copy of each file, by its name's hash.
  const first = new Map<string, number>()
  for (const f of entries) {
    const m = /^([0-9a-f]{16})@v(\d+)$/.exec(f.name)
    if (m && (!first.has(m[1]!) || Number(m[2]) < first.get(m[1]!)!)) first.set(m[1]!, Number(m[2]))
  }
  // The files the chat's file tools touched, and whether a Write created it.
  const paths = new Map<string, boolean>()
  for (const r of rows) for (const t of r.toolUses ?? []) {
    if (!['Edit', 'MultiEdit', 'Write', 'NotebookEdit'].includes(t.tool)) continue
    const p = t.input.file_path ?? t.input.notebook_path
    if (typeof p !== 'string' || !p) continue
    const created = t.tool === 'Write' && (t.result as { type?: string } | undefined)?.type === 'create'
    paths.set(p, (paths.get(p) ?? false) || created)
  }
  if (!paths.size) return { added: 0, removed: 0 }
  let added = 0, removed = 0, matched = 0
  const jobs: (() => Promise<void>)[] = []
  for (const [path, created] of paths) {
    const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(path)))
    const hash = Array.from(bytes.slice(0, 8), b => b.toString(16).padStart(2, '0')).join('')
    const v = first.get(hash)
    if (v === undefined && !created) continue
    matched++
    jobs.push(async () => {
      const before = v === undefined ? '/dev/null' : `${dir}/${hash}@v${v}`
      const st = await $.fs.stat(path).catch(() => null)
      const now = st ? path : '/dev/null'
      // A file unchanged since the last count keeps its numbers: only the files the turn touched run git again.
      const key = `${before}|${st?.size ?? ''}|${st?.mtimeMs ?? ''}`
      let got = lineCounts.get(path)
      if (got?.key !== key) {
        const out = await $.process.run(['git', 'diff', '--no-index', '--numstat', '--', before, now], { timeoutMs: 8000 }).catch(() => null)
        const m = out ? /^(\d+)\t(\d+)\t/.exec(String(out.stdout ?? '')) : null
        got = { key, added: m ? Number(m[1]) : 0, removed: m ? Number(m[2]) : 0 }
        if (out) lineCounts.set(path, got)
      }
      added += got.added
      removed += got.removed
    })
  }
  // Eight git processes at a time, not one after the other.
  for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(job => job()))
  return matched ? { added, removed } : null
}

export let lastRates: { kind: string; percentUsed: number; resetsAt?: string }[] = []
/** A small ring filled to `percent`, for the context in the swamp band. */
export function ringSvg(percent: number, color: string): string {
  const p = Math.max(0, Math.min(100, percent))
  const c = 2 * Math.PI * 6
  return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="${color}" stroke-opacity=".25" stroke-width="2.2"/><circle cx="8" cy="8" r="6" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="${((c * p) / 100).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 8 8)"/></svg>`
}

/** The dashboard's settings icon: an outlined cog of eight teeth, drawn rather than a glyph, since the gear character
 * is a different shape in every font. */
export function settingsSvg(color: string): string {
  const step = (2 * Math.PI) / 8
  const pts: string[] = []
  for (let i = 0; i < 8; i++) {
    const a = i * step
    const at = (f: number, r: number) => `${(7 + r * Math.cos(a + f * step)).toFixed(2)},${(7 + r * Math.sin(a + f * step)).toFixed(2)}`
    pts.push(at(-0.42, 4.6), at(-0.27, 4.6), at(-0.2, 6.1), at(0.2, 6.1), at(0.27, 4.6), at(0.42, 4.6))
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><g fill="none" stroke="${color}" stroke-width="1.3" stroke-linejoin="round" shape-rendering="geometricPrecision"><path d="M${pts.join('L')}Z"/><circle cx="7" cy="7" r="2"/></g></svg>`
}

/** The settings rows' icons, drawn in the cog's outline style (14 px, 1.3 stroke) rather than font glyphs, which
 * differ per font. */
export function rowIconSvg(kind: 'effort' | 'model' | 'judge' | 'handoff' | 'show' | 'quick' | 'full', color: string): string {
  const shapes = {
    // A gauge: an open arc with a needle.
    effort: '<path d="M2.6 10.4A5 5 0 1 1 11.4 10.4"/><path d="M7 8.2L9.6 5.2"/><circle cx="7" cy="8.6" r=".9"/>',
    // Layers: the models, stacked.
    model: '<path d="M7 2 12.2 4.7 7 7.4 1.8 4.7Z"/><path d="M1.8 7.3 7 10 12.2 7.3"/><path d="M1.8 9.9 7 12.6 12.2 9.9"/>',
    // Scales: a beam on a post, two pans.
    judge: '<path d="M7 2.4V11.6M4.4 11.6H9.6M2.6 4.2H11.4"/><path d="M2.6 4.2L1.2 7.6A1.5 1.5 0 0 0 4 7.6Z"/><path d="M11.4 4.2L10 7.6A1.5 1.5 0 0 0 12.8 7.6Z"/>',
    // An arrow into a bar: hand off.
    handoff: '<path d="M1.8 7H9.4M6.6 4.2L9.4 7L6.6 9.8"/><path d="M11.8 2.6V11.4"/>',
    // A pencil: customize. The tip down left, a line across the ferrule.
    show: '<path d="M9.6 2.1 11.9 4.4 4.9 11.4 2.1 11.9 2.6 9.1Z"/><path d="M8.1 3.6 10.4 5.9"/>',
    // Quick and Full are drawn solid below: an outline at 14 px was too thin to read.
    quick: '',
    full: '',
  }[kind]
  if (kind === 'quick' || kind === 'full') {
    const solid = kind === 'quick'
      // A bolt: the quick handoff, done in seconds.
      ? 'M8.6 1 2.8 8.2H6.6L5.4 13 11.2 5.8H7.4Z'
      // A pen: the full handoff, written out by your skill.
      : 'M10.2 1.5 12.5 3.8 5.3 11 2.3 11.7 3 8.7ZM9 2.7 11.3 5'
    return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><path d="${solid}" fill="${color}" stroke="${color}" stroke-width="0.6" stroke-linejoin="round"/></svg>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><g fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" shape-rendering="geometricPrecision">${shapes}</g></svg>`
}


/** k/M for token counts: 420000 -> "420k", 1000000 -> "1.0M". */
export function kTokens(n: number): string {
  return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}k`
}

export async function snap($: EngineInterface) {
  const [auto, autoModel, current, judging, wanted, shownByApp, modelNow, switchedNow, pausedNow, cacheNow, compacting] = await Promise.all([
    read($, isAuto),
    read($, isAutoModel),
    read($, pick),
    read($, isJudging),
    read($, suggestion),
    read($, appEffort),
    read($, model),
    read($, switched),
    read($, paused),
    read($, cacheLeft),
    read($, isCompacting),
  ])
  return { auto, autoModel, current, judging, wanted, shownByApp, modelNow, switchedNow, pausedNow, cacheNow, compacting }
}
export type Snap = Awaited<ReturnType<typeof snap>>

/** The hover cards' text: what Auto did and why, and what the cache countdown means with the context it guards. */
export function hoverTips(v: Snap): { effort: string; cache: string } {
  const effortTip = !v.auto
    ? 'Auto is off: the effort stays as you set it. The power button turns Auto on.'
    : v.pausedNow
      ? 'Auto waits on this model: an effort change would rewrite its prompt cache.'
      : !effortOf(v, v.modelNow ?? 'sonnet')
        ? 'This model runs without an effort level, so Auto has nothing to set.'
      : [
          v.current ? `Auto picked ${EFFORT_LABELS[v.current.effort]}${v.current.by !== 'manual' ? ` (${v.current.by})` : ''}` : 'Auto picks the effort for each message',
          v.current?.why ? `Why: ${v.current.why}` : '',
          `Lean: ${['much cheaper', 'cheaper', 'as the judge says', 'smarter', 'much smarter'][config.bias + 2]} · range ${config.floor} to ${config.ceiling}`,
        ]
          .filter(Boolean)
          .join(' · ')
  const ctx = lastContext && lastContext.window ? ` · Context ${lastContext.percent}% · ${kTokens(lastContext.tokens)}/${kTokens(lastContext.window)}` : ''
  const cacheTip =
    v.cacheNow === 0
      ? `Prompt cache cold: the next message reads the whole chat again at full price. Compact first to save.${ctx}`
      : `Prompt cache warm for ${cacheLabel(v.cacheNow ?? 0)} more: the next message reads the chat from cache, cheap and fast.${ctx}`
  return { effort: effortTip, cache: cacheTip }
}

/** The effort to show: yours or the judge's, else what the app itself runs with; none on Haiku. */
export function effortOf(v: Snap, inUse: ModelKey): Effort | undefined {
  if (inUse === 'haiku') return undefined
  // Chat's effort (Auto off): the app's own effort goes out, so show it; a pick the judge made earlier is not in use.
  if (v.current && (v.auto || v.current.by === 'manual')) return v.current.effort
  return EFFORTS.includes(v.shownByApp as Effort) ? (v.shownByApp as Effort) : undefined
}

// For /promptpacer debug: how often the app asked for the band, when, and the last error drawing it.
// /promptpacer probe N: 1 a bare box, 2 the panel's frame and header only, 3 the panel without pickers or fields.
export let probeLevel = 0
export let renderCalls = 0
export let lastRenderProps = ''
export let lastRenderBranch = ''
// Every time the app asked for the band, with what it sent, written (with PROMPTPACER_LOG set) to ~/.claude/promptpacer-render-<chat>.log each second
// (the last 300): how often the band is really redrawn in the app, which the render rig cannot see (hover flicker).
export const renderLog: string[] = []
export let renderLogWritten = 0
export async function writeRenderLog($: EngineInterface) {
  if (renderLog.length === renderLogWritten) return
  if (renderLog.length > 600) renderLog.splice(0, renderLog.length - 300)
  renderLogWritten = renderLog.length
  // Written only when PROMPTPACER_LOG is set: otherwise it rewrote a file a second while Claude worked, one per chat.
  if (!(await envLog($))) return
  const home = (await envUserProfile($)) ?? (await envHome($))
  // One file per chat: a shared file was overwritten whole by whichever chat drew last.
  if (home) await $.fs.write(`${home}/.claude/promptpacer-render-${loadedSession}.log`, renderLog.slice(-300).join('\n') + '\n').catch(() => undefined)
}
export let lastRenderAt = 0
export let loadedSession = '-'
// When this module loaded, for the render log's "first draw" line.
export let loadedAt = Date.now()
export let firstDrawLogged = false
export let drawsTimed = 0
export let lastRenderError = ''
export let sessionStarted = 0
// When the app's SessionStart came and what it said, for /promptpacer debug: a cold band that shows late is either a
// late signal or a redraw the app did not take.
export let classicStart: { at: number; said: string } | null = null
// /promptpacer cold shows the band whatever the chat's size, until the next response (a test of the band itself).
export let coldForced = false
export const HANDOFF_POLL_MS = 1000
// Prompts left that stay on the chat's model, after a cheaper answer was redone.
export let stayUp = 0
export const MODEL_RANK: ModelKey[] = ['haiku', 'sonnet', 'opus', 'fable']
/** The model a verdict sends this prompt to: a cheaper one than the chat's, or null for the chat's own. Never Fable. */
export function routeTo(verdict: ModelKey, inUse: ModelKey): ModelKey | null {
  if (verdict === 'fable') return null
  return MODEL_RANK.indexOf(verdict) < MODEL_RANK.indexOf(inUse) ? verdict : null
}

// What one input token costs on each model, in Sonnet's price: Opus about 2x (measured: the same prompt cost 1.97x on Opus), Haiku about a third. These are the ratios
// the savings estimate uses; they only have to be right enough to tell which side of a switch is cheaper.
export const MODEL_PRICE: Record<ModelKey, number> = { haiku: 1 / 3, sonnet: 1, opus: 2, fable: 5 }
/**
 * Whether sending this one prompt to a cheaper model pays. The chat's context is read from the cache (a tenth of the input
 * price) where that model's cache is warm, and written to it (1.25 times) where it is cold. A switch to a cold model
 * writes the whole context first, which can cost more than staying on the chat's own warm one at a low effort.
 */
export function routeWorth(to: ModelKey, inUse: ModelKey, contextTokens: number, warm: { to: boolean; inUse: boolean }): boolean {
  if (!(contextTokens > 0)) return true
  // Claude Code writes the 1-hour cache, which costs twice the input price (measured), not the 5-minute 1.25.
  const write = 2
  const stay = contextTokens * MODEL_PRICE[inUse] * (warm.inUse ? WEIGHT.read : write)
  const move = contextTokens * MODEL_PRICE[to] * (warm.to ? WEIGHT.read : write)
  return move < stay
}
// Until when each model's prompt cache is warm for this chat: set by every main response on it.
export const warmUntil: Partial<Record<ModelKey, number>> = {}
// On the mod's clock, the same one the cache countdown runs on.
export function markWarm(modelId: string, usage: unknown, now: number) {
  const key = keyOf(modelId)
  if (key) warmUntil[key] = now + CACHE_TTL[cacheTtlOf(usage) ?? '5m']
}
export const isWarm = (key: ModelKey, now: number) => (warmUntil[key] ?? 0) > now

// When Haiku last wrote a compaction (for /promptpacer debug).
export let lastHaikuCompact = 0

// The moving art's timer: one at a time, blitting the next frame to the band that drew it. A blit the surface refuses
// (the band went away, another drew instead) ends it, so nothing has to stop it from outside.
export let artTimer: { cancel(): void } | null = null
export let artShown: { requestId: string; kind: ArtKind } | null = null
export let artFrameCount = 0

/** A band's art on the terminal: a Raster on the right, moving for alert kinds; null where it has no room. */
export function bandArt($: EngineInterface, e: RenderInput<'AbovePrompt'>, kind: ArtKind) {
  const els = themedEls($.ui.resolve(e))
  const columns = typeof e.props.bodyColumns === 'number' ? e.props.bodyColumns : 0
  if (e.surface !== 'terminal' || !('Raster' in els) || columns < ART_MIN_WIDTH) return null
  // The still sparkles (the resting dashboard, the guide) are 16 by 4 pixels: in a terminal they read as noise, not
  // art. Only the art that says something stays: the alerts, compacting and the done tick.
  if (kind === 'calm' || kind === 'brand') return null
  const { Box, Raster } = els
  artShown = { requestId: e.requestId, kind }
  if (MOVING.has(kind) && !artTimer) {
    artTimer = $.clock.every(ART_FRAME_MS, () => {
      const shown = artShown
      if (!shown || !MOVING.has(shown.kind)) {
        artTimer?.cancel()
        artTimer = null
        return
      }
      artFrameCount++
      void $.ui
        .blit({ requestId: shown.requestId, key: 'art', cells: artFrame(shown.kind, artFrameCount) })
        .then(r => {
          if ('deny' in r && r.deny) {
            artTimer?.cancel()
            artTimer = null
          }
        })
        .catch(() => undefined)
    })
  }
  return (
    <Box key="art-box" flexShrink={0}>
      <Raster key="art" columns={ART_COLUMNS} rows={ART_ROWS} cells={artFrame(kind, artFrameCount)} />
    </Box>
  )
}

/** A bar on the terminal (setup, handoff): the title and words on the left with the brand's still art beside them,
 * the controls on a row of their own that wraps, so nothing is cut at 80 columns. */
export function terminalPanel($: EngineInterface, e: RenderInput<'AbovePrompt'>, key: string, title: string, words: RenderChildren, controls: RenderChildren[]) {
  const { Box, Text } = themedEls($.ui.resolve(e))
  return (
    <Box key={key} flexDirection="column" paddingX={1} backgroundColor={brandBg()} borderStyle="round" borderColor={brandEdge()}>
      <Box flexDirection="row" gap={1} alignItems="center">
        <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
          <Text color={accent()} bold wrap="truncate">{title}</Text>
          {typeof words === 'string' ? <Text key={`${key}-what`} dimColor wrap="truncate">{words}</Text> : words}
        </Box>
        {bandArt($, e, 'brand')}
      </Box>
      <Box key={`${key}-actions`} flexDirection="row" flexWrap="wrap" justifyContent="flex-end" columnGap={1} alignItems="center">
        {controls}
      </Box>
    </Box>
  )
}

export type TerminalBand = { key: string; kind: ArtKind; color: string; bg: string; edge: string; title: string; detail: string; buttons: RenderChildren[]; autoInBar?: boolean; word?: { text: string; color: string; rest: string } }

/** The dashboard's two lines: the effort with the cache and the context, then the judge's reason and the last reply. */
export function dashboardLines(d: {
  auto: boolean
  paused: boolean
  judging: boolean
  effort: Effort | undefined
  cacheNow: number | null
  contextPercent: number | null
  reason: string
  last: { cost: number; ms: number } | null
}): { head: string; what: string; rest: string; detail: string } {
  const level = d.effort ? EFFORT_LABELS[d.effort] : 'Auto'
  // Auto on or off is the button's to say (and the terminal's effort row's), not the text's.
  const what = d.judging ? 'Deciding…' : !d.auto ? 'Off' : d.paused ? `${level} · Auto paused` : level
  const head = [
    `✦ ${what}`,
    d.cacheNow === null ? null : `cache ${cacheLabel(d.cacheNow)}`,
    d.contextPercent === null ? null : `${Math.round(d.contextPercent)}% context`,
  ]
  const last = d.last ? `last reply ≈${tokens(Math.round(d.last.cost))} tokens · ${Math.max(1, Math.round(d.last.ms / 1000))}s` : null
  const shown = head.filter(Boolean) as string[]
  return {
    head: shown.join(' · '),
    what,
    rest: shown.slice(1).map(part => ` · ${part}`).join(''),
    detail: [d.reason, last].filter(Boolean).join(' · '),
  }
}

/** How long the effort word glows after it changes: held at full colour, then faded out; and the step of the fade. */
export const FLASH_HOLD_MS = 1000
export const FLASH_MS = 1800
/** The fade's steps, [ms, share of the way to white]: five, so it reads as a fade without a tick. Each step is a redraw,
 * and every redraw rebuilds the band (images restart, buttons under a pointer are swapped), so keep them few. */
export const FLASH_STEPS: readonly (readonly [number, number])[] = [[1000, 0.15], [1160, 0.35], [1320, 0.55], [1480, 0.75], [1640, 0.9]]
/** The glow: a stronger violet than the accent, so a switch is seen at a glance. */
export let FLASH_COLOR = '#9b7bff'
/** The effort word's colour `ms` after it changed: the glow, held, then easing out to the band's white. */
export function flashColor(ms: number | null): string {
  if (ms === null || ms >= FLASH_MS) return DASH_TEXT
  if (ms < FLASH_HOLD_MS) return FLASH_COLOR
  const k = [...FLASH_STEPS].reverse().find(([at]) => ms >= at)?.[1] ?? 0
  const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2].map(i => Math.round(ch(FLASH_COLOR, i) + (ch(DASH_TEXT, i) - ch(FLASH_COLOR, i)) * k).toString(16).padStart(2, '0')).join('')}`
}
// The word the dashboard last showed and when it last changed, so a new effort glows and fades. Not while the judge
// decides: the word it lands on is compared with the one before.
export let flashWord: string | null = null
export let flashAt: number | null = null

export async function effortFlash($: EngineInterface, what: string, judging: boolean, entering = false): Promise<string> {
  const now = await $.clock.now()
  // The dashboard coming back (after Handoff, settings or an alert) takes the word as it is: a change made while it was
  // away is not a switch to point at.
  if (entering && !judging) {
    flashWord = what
    flashAt = null
  }
  if (!judging) {
    // Auto switched off or on is not a new verdict: the switch says it, so the word changes without the flash.
    if (flashWord !== null && flashWord !== what) flashAt = what === 'Off' || flashWord === 'Off' ? null : now
    flashWord = what
  }
  const since = flashAt === null ? null : now - flashAt
  if (since === 0) {
    // One redraw at each step of the fade and one at its end, not a tick: see FLASH_STEPS.
    for (const at of [...FLASH_STEPS.map(([t]) => t), FLASH_MS]) $.clock.after(at + 20, () => $.ui.invalidate('ui.render'))
  }
  return flashColor(since)
}

// Compact: the model's name and arrow start white when the judge changes the model or the effort, then ease to the
// effort's colour. Same steps as the effort word's fade (FLASH_STEPS), so the redraws are the ones already scheduled.
export let fadeKey: string | null = null
export let fadeAt: number | null = null
export async function compactFade($: EngineInterface, key: string, color: string, judging: boolean, entering: boolean): Promise<string> {
  const now = await $.clock.now()
  if (entering && !judging) { fadeKey = key; fadeAt = null }
  if (!judging) {
    if (fadeKey !== null && fadeKey !== key) fadeAt = now
    fadeKey = key
  }
  const ms = fadeAt === null ? null : now - fadeAt
  if (ms === 0) for (const at of [...FLASH_STEPS.map(([t]) => t), FLASH_MS]) $.clock.after(at + 20, () => $.ui.invalidate('ui.render'))
  if (ms === null || ms >= FLASH_MS) return color
  const k = [...FLASH_STEPS].reverse().find(([at]) => ms >= at)?.[1] ?? 0
  return mixHex(DASH_TEXT, color, k)
}

// Uninstall's first press arms it; a second within UNINSTALL_ARM_MS uninstalls. Then the plugins reload and the mod is
// gone from this chat; its settings stay in settings.json, so a reinstall picks them up.
export const UNINSTALL_ARM_MS = 4000
export let uninstallArmedAt = 0
export let uninstalling = false
export const UNINSTALL_RED = '#ff6b6b'
/** A bin: the lid and its handle, the can with two ribs. */
export function binSvg(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 14 14"><g fill="none" stroke="${color}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 3.8H11.8M5.4 3.8V2.4H8.6V3.8M3.4 3.8L4 12H10L10.6 3.8M5.9 6V9.8M8.1 6V9.8"/></g></svg>`
}
export const GITHUB_MARK = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z'
export const GITHUB_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path fill="#ffffff" d="${GITHUB_MARK}"/></svg>`
export const REPO_URL = 'https://github.com/ccastilhos/promptpacer'
// GitHub's own dark ground, and the width of the panel that carries the star link on the Updated card.
export const GITHUB_BLACK = '#000000'
export const STAR_PANEL = 32
export function uninstallButton($: EngineInterface, els: Els) {
  const { Box, Text, Button, Svg } = els
  const armed = Date.now() - uninstallArmedAt < UNINSTALL_ARM_MS
  const press = async () => {
    if (uninstalling) return
    if (!armed) {
      uninstallArmedAt = Date.now()
      $.ui.invalidate('ui.render')
      $.clock.after(UNINSTALL_ARM_MS + 50, () => $.ui.invalidate('ui.render'))
      return
    }
    uninstalling = true
    $.ui.invalidate('ui.render')
    const r = await runClaude($, ['plugin', 'uninstall', pluginId($)], { timeoutMs: 120_000 }).catch(error => ({ exitCode: 1, stdout: '', stderr: String(error) }))
    uninstalling = false
    if (r.exitCode !== 0) {
      const why = (r.stderr || r.stdout).trim().split('\n').pop() ?? ''
      $.ui.toast(`promptpacer: uninstall failed: ${noClaudeHint(why, await homeDir($)) ?? why}`)
      $.ui.invalidate('ui.render')
      return
    }
    $.ui.toast('promptpacer is uninstalled. Thanks for trying it.')
    const reloaded = await $.command.run({ command: 'reload-plugins', args: RELOAD_ARGS } as never).then(() => true, () => false)
    if (!reloaded) await typeCommand($, `/reload-plugins ${RELOAD_ARGS}`)
  }
  const label = uninstalling ? 'Uninstalling…' : armed ? 'Press again to uninstall' : 'Uninstall'
  if (!Svg) return <Button key="settings-uninstall" plain dimColor={!armed} label={label} onPress={press} />
  // A bin and the word, grey; red under the pointer, and red while armed (the red bin is laid over the grey one, since
  // a hover can only reveal). A blank button over both takes the press.
  const red = armed || uninstalling
  return (
    <Box key="settings-uninstall-box" position="relative" flexDirection="row" alignItems="center" flexShrink={0}>
      <Box position="relative" width={2} height={1} alignItems="center">
        <Box position="absolute" top={0} left={0}>
          <Svg source={binSvg(DASH_DIM)} alt="bin" width={14} height={14} />
        </Box>
        <Box position="absolute" top={0} left={0} display={red ? 'flex' : 'none'} hover={red ? undefined : { scope: 'uninstall', display: 'flex' }}>
          <Svg source={binSvg(UNINSTALL_RED)} alt="bin" width={14} height={14} />
        </Box>
      </Box>
      <Text color={red ? UNINSTALL_RED : DASH_DIM} hover={{ scope: 'uninstall', color: UNINSTALL_RED }}>{label}</Text>
      <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
        <Button key="settings-uninstall" plain hover={{ scope: 'uninstall', backgroundColor: '#00000000' }} label={' '.repeat(label.length + 3)} onPress={press} />
      </Box>
    </Box>
  )
}

/** The handoff or compact card: words, the moving art while it runs, green with a check once it has landed. `above` is
 * what sits over it (the reply it hangs under), or nothing for the band above the prompt. */
/** Not for the terminal: it draws no Svg, and says a handoff in its own lines. */
export function handoffCardTree($: EngineInterface, e: Exclude<RenderInput<'AssistantMessage'> | RenderInput<'AbovePrompt'>, { surface: 'terminal' }>, fresh: HandoffCard, above: unknown, onDismiss?: () => unknown) {
  const { Box, Text, Svg, Button } = themedEls($.ui.resolve(e))
  const by = fresh.full ? 'Full' : 'Quick'
  const words = ({
    writing: ['✦ Handing off…', `${by} handoff being written. ${fresh.full ? 'Your skill takes a little while.' : 'A few seconds.'}`],
    done: ['✦ Handoff complete', 'Carried on from the last chat. The old one is cleared.'],
    copied: ['✦ Handoff copied', 'Paste it into a new chat. This one stays.'],
    compacting: ['✦ Compacting…', 'The chat is being summed up. Takes a minute or so.'],
    compacted: ['✦ Compact complete', 'The chat is summed up; the next message reads far less.'],
  } as Record<HandoffCard['kind'], [string, string]>)[fresh.kind]
  // Compacting is a wait in the background, not a result: one quiet line over the band's calm art, not the loud glow.
  const quiet = fresh.kind === 'compacting'
  const card = (
    <Box key="reply-handoff" position="relative" flexDirection="row" alignItems="center" paddingX={1} overflow="hidden"
      backgroundColor={cardLanded(fresh.kind) ? DONE_BG : brandBg()} borderStyle="round" borderColor={cardLanded(fresh.kind) ? DONE_EDGE : brandEdge()}>
      {/* VS Code paints no layer behind the words: the running art would open up as a dark block, so it stays out there. */}
      {e.surface === 'vscode' ? null : <Box key="reply-handoff-art" position="absolute" top={-1} right={0} bottom={-1}>
        {quiet ? (
          <Svg source={DASH_SVG} alt="compacting" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />
        ) : cardRunning(fresh.kind) ? (
          <Svg source={HANDOFF_SVG} alt="handing off" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />
        ) : (
          <Svg source={cardLanded(fresh.kind) ? DONE_SVG : BRAND_SVG} alt="promptpacer" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />
        )}
      </Box>}
      <Box key="reply-handoff-words" position="relative" flexDirection={quiet ? 'row' : 'column'} gap={quiet ? 1 : 0} flexShrink={1} minWidth={0}>
        {markTitle({ Box, Text, Svg }, 'reply-handoff-title', cardLanded(fresh.kind) ? DONE_ACCENT : accent(), words[0], cardLanded(fresh.kind) ? DONE_MARK_SVG : MARK_SVG)}
        <Text wrap="truncate">{words[1]}</Text>
      </Box>
      {onDismiss ? (
        <Box key="reply-handoff-close" position="relative" flexGrow={1} flexDirection="row" justifyContent="flex-end">
          <Box position="absolute" top={0} left={0} />
          {/* A box just the ✕'s size: in the wide one its hover lit up anywhere on the card's right half. */}
          <Box key="card-close-box" position="relative" flexShrink={0}>
            <Box position="absolute" top={0} left={0} />
            <Button key="card-close" plain role="dismiss" label="✕" hover={{ backgroundColor: CARD_CLOSE_HOVER }} onPress={onDismiss} />
          </Box>
        </Box>
      ) : null}
    </Box>
  )
  if (above === undefined) return card
  return (
    <Box key="reply" flexDirection="column" gap={1}>
      {above as never}
      {card}
    </Box>
  )
}

/** Where the mod learns of a new version: the newest entry of public.json on main, written only by tools/publish.sh.
 * Releases between publishes (releases.json) reach the dev channel, never this card. */
// The API, not raw.githubusercontent.com: the raw file sits behind a cache that lagged two releases behind.
export const RELEASES_URL = 'https://api.github.com/repos/ccastilhos/promptpacer/contents/public.json?ref=main'
export const WHATS_NEW_URL = `${REPO_URL}/releases`
/** The site, the link Share copies for a friend. */
export const SITE_URL = REPO_URL
/** Where a bug is reported: a page on the site that opens a prefilled GitHub issue. */
export const REPORT_BUG_URL = `${REPO_URL}/issues/new`
// HTTPS: the repository is public, so no key is needed (SSH failed for anyone without a GitHub SSH key).
export const REPO_GIT = 'https://github.com/ccastilhos/promptpacer.git'
/** The promptpacer release this fork is built on, and where the original announces its releases. */
export const BASED_ON = '1.72.0'
export const UPSTREAM_RELEASES_URL = 'https://api.github.com/repos/HeyCubit/effortless/contents/public.json?ref=main'
/** How often a session looks for a new version, and how long ✕ on the offer keeps it away. */
export const UPDATE_CHECK_MS = 6 * 3600_000
export const UPDATE_SNOOZE_MS = 24 * 3600_000
/** How long "Updated" stays above the prompt when nothing else clears it. */
export const UPDATED_CARD_MS = 30_000
export type UpdateCard = { stage: 'offer' | 'updating' | 'done' | 'failed'; version: string; note: string; at: number; detail?: string }

/** Whether version `a` is newer than `b`, both `major.minor.patch`. */
export function isNewer(a: string, b: string): boolean {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0)
  return false
}
/** The newest release in releases.json's text (newest first), or nothing when it does not parse. */
export function latestRelease(text: string): { version: string; note: string } | undefined {
  try {
    const list = JSON.parse(text) as { version?: unknown; note?: unknown }[]
    const top = Array.isArray(list) ? list[0] : undefined
    if (!top || typeof top.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(top.version)) return undefined
    return { version: top.version, note: typeof top.note === 'string' ? top.note : '' }
  } catch {
    return undefined
  }
}
/** Whether ✕ still keeps `version` away at `now`: the same version, put away less than UPDATE_SNOOZE_MS ago. */
export function updateSnoozed(hidden: { version: string; at: number } | null, version: string, now: number): boolean {
  return !!hidden && hidden.version === version && now - hidden.at < UPDATE_SNOOZE_MS
}
export async function installedVersion($: EngineInterface): Promise<string | undefined> {
  const text = await $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`).catch(() => '')
  try {
    const v = (JSON.parse(typeof text === 'string' ? text : '') as { version?: unknown }).version
    return typeof v === 'string' ? v : undefined
  } catch {
    return undefined
  }
}
/** Looks for a newer version and offers it, unless ✕ put that version away less than UPDATE_SNOOZE_MS ago. */
// What the last check found, for /promptpacer update to say (installed, git, web, marketplace).
export let lastUpdateCheck = 'not checked yet'
/** Claude Code's plugins folder. A plugin run from a folder of its own (a checkout) has no cache/ in its path: the
 * folder under the config dir then, so the release check does not leave a data/ folder inside the checkout. */
export async function pluginsHome($: EngineInterface): Promise<string> {
  const root = $.plugin.root
  if (/[\\/]cache[\\/]/.test(root)) return root.replace(/[\\/]cache[\\/].*$/, '')
  const home = (await envUserProfile($)) ?? (await envHome($))
  const config = (await envConfigDir($)) ?? (home ? `${home}/.claude` : undefined)
  return config ? `${config}/plugins` : root
}
/** public.json as it is on stable, read with git: a depth-1 fetch without file contents into a small repo of its own, then
 * the one file. Git has no cache in the way, unlike the host's web fetch, and works on the dev channel too. */
export async function latestFromGit($: EngineInterface): Promise<{ version: string; note: string } | undefined> {
  const dir = `${await pluginsHome($)}/data/promptpacer-release-check`
  const git = (...args: string[]) => $.process.run(['git', '-C', dir, ...args], { timeoutMs: 60_000 })
  if ((await git('rev-parse', '--git-dir').catch(() => null))?.exitCode !== 0) {
    await $.process.run(['git', 'init', '-q', dir], { timeoutMs: 30_000 })
  }
  // The address itself, not a remote: a folder made by an older version keeps the SSH remote it was given.
  const fetched = await git('fetch', '-q', '--depth', '1', '--filter=blob:none', REPO_GIT, 'main')
  if (fetched.exitCode !== 0) return undefined
  const shown = await git('show', 'FETCH_HEAD:public.json')
  return shown.exitCode === 0 ? latestRelease(shown.stdout) : undefined
}
/** The newest public release: from git first; where git is missing or offline, public.json on main over the web and the
 * marketplace's own copy after `claude plugin marketplace update`, whichever is newer. */
export async function latestAvailable($: EngineInterface): Promise<{ latest?: { version: string; note: string }; how: string }> {
  const fromGit = await latestFromGit($).catch(() => undefined)
  if (fromGit) return { latest: fromGit, how: `git ${fromGit.version}` }
  const res = await $.http.fetch(`${RELEASES_URL}&t=${Date.now()}`, { headers: { accept: 'application/vnd.github.raw', 'user-agent': 'promptpacer' } }).catch((error: unknown) => ({ ok: false, status: 0, text: String(error) }))
  const fromWeb = res.ok ? latestRelease(res.text) : undefined
  const web = res.ok ? (fromWeb ? `web ${fromWeb.version}` : 'web: unreadable') : `web refused (${res.status || res.text.slice(0, 80)})`
  const marketplace = `${await pluginsHome($)}/marketplaces/promptpacer/public.json`
  const readLocal = async () => {
    const text = await $.fs.read(marketplace).catch(() => '')
    return latestRelease(typeof text === 'string' ? text : '')
  }
  // Always refreshed: the host's web fetch can answer from its own cache, git does not.
  await runClaude($, ['plugin', 'marketplace', 'update', 'promptpacer'], { timeoutMs: 120_000, env: GITHUB_OVER_HTTPS }).catch(() => null)
  const local = await readLocal()
  const best = fromWeb && (!local || !isNewer(local.version, fromWeb.version)) ? fromWeb : local
  return { latest: best, how: `git failed; ${web}; marketplace ${local?.version ?? 'unreadable'}` }
}
/** Says in the settings whether the original promptpacer is past the release this fork is built on. Information only:
 * the original's update would replace this plugin, so nothing here installs it. */
export async function checkUpstream($: EngineInterface) {
  const res = await $.http.fetch(`${UPSTREAM_RELEASES_URL}&t=${Date.now()}`, { headers: { accept: 'application/vnd.github.raw', 'user-agent': 'promptpacer' } }).catch(() => null)
  const newest = res && res.ok ? latestRelease(res.text) : undefined
  await update($, upstreamNote, () => (newest && isNewer(newest.version, BASED_ON) ? `effortless ${newest.version} is out. This fork is built on ${BASED_ON}.` : ''))
}
export const upstreamNote = atom({ plugin: 'promptpacer', key: 'upstreamNote' } as const, '')
export async function checkUpdate($: EngineInterface) {
  void checkUpstream($).catch(() => undefined)
  const shown = await read($, updateCard)
  if (shown && shown.stage !== 'offer') {
    lastUpdateCheck = `skipped while the ${shown.stage} card shows`
    return
  }
  const { latest, how } = await latestAvailable($)
  const mine = await installedVersion($)
  lastUpdateCheck = `installed ${mine ?? 'unreadable'}; ${how}`
  if (!latest || !mine || !isNewer(latest.version, mine)) {
    if (shown) await update($, updateCard, () => null)
    // A version found earlier is stale once this one is as new (installed some other way): the button looks again.
    await update($, updateCheck, cur => (cur.startsWith('found ') ? 'idle' : cur))
    return
  }
  const now = await $.clock.now()
  const hidden = (await $.store.get('updateHidden').catch(() => null)) as { version: string; at: number } | null
  if (updateSnoozed(hidden, latest.version, now)) return
  if (shown?.version !== latest.version) await update($, updateCard, () => ({ stage: 'offer', version: latest.version, note: latest.note, at: now }))
}
// The Settings header's "Check for updates": idle, checking, up to date, or the version found (then the button installs it).
export const updateCheck = atom({ plugin: 'promptpacer', key: 'updateCheck' } as const, 'idle')
/** Looks now, ignoring a Later pressed earlier (asking is a decision to look), and says what it found in the button. */
export async function checkUpdateNow($: EngineInterface) {
  await update($, updateCheck, () => 'checking')
  await $.store.set('updateHidden', null).catch(() => undefined)
  // An Updated or failed card left from earlier made checkUpdate skip the look and the button said Up to date.
  await update($, updateCard, c => (c && (c.stage === 'done' || c.stage === 'failed') ? null : c))
  await checkUpdate($).catch((error: unknown) => { lastUpdateCheck = `check failed: ${String(error).slice(0, 120)}` })
  const card = await read($, updateCard)
  await update($, updateCheck, () => (card && card.stage === 'offer' ? `found ${card.version}` : 'newest'))
  // "Up to date" goes back to the button after a few seconds; a found version stays until it is installed or put away.
  if (!(card && card.stage === 'offer')) $.clock.after(5000, () => void update($, updateCheck, cur => (cur === 'newest' ? 'idle' : cur)))
}
// The repo is public, so HTTPS needs no key (only this repo's address is rewritten). Without it, git reaches GitHub
// over SSH and fails for anyone with no SSH key there ("make sure you have the correct access rights").
export const GITHUB_OVER_HTTPS = { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'url.https://github.com/ccastilhos/.insteadOf', GIT_CONFIG_VALUE_0: 'git@github.com:ccastilhos/' }
/** The line of a failed `claude plugin` run that says what went wrong: git's own `fatal:`/`error:` line, else the
 * CLI's ✘ line, else the last line. The last line alone was often the tail of a wrapped sentence. */
export function updateFailure(output: string): string {
  const lines = output.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  const line = lines.find(l => /^(fatal|error):/i.test(l)) ?? lines.find(l => l.startsWith('✘')) ?? lines.at(-1) ?? ''
  const why = line.replace(/^(fatal|error):\s*/i, '').replace(/^✘\s*/, '')
  return why.length > 160 ? `${why.slice(0, 159)}…` : why
}
/**
 * Where `claude` may be: on PATH, then where the official installers put it. The desktop app starts with the PATH it
 * had at login, so a CLI installed since is not on it until the next sign-in.
 */
export function claudeCandidates(home: string | undefined): string[] {
  if (!home) return ['claude']
  const win = /^[A-Za-z]:/.test(home)
  const sep = home.includes('\\') ? '\\' : '/'
  return ['claude', [home.replace(/[\\/]+$/, ''), '.local', 'bin', win ? 'claude.exe' : 'claude'].join(sep)]
}
// What the engine says when a command cannot be started at all, as opposed to one that ran and failed.
export const NOT_STARTED = /ENOENT|not found or is in an unsafe location|failed to start/i
/** For a `claude` that would not start: what to install, in the person's own shell; undefined for any other error. */
export function noClaudeHint(error: string, home: string | undefined): string | undefined {
  if (!NOT_STARTED.test(error)) return undefined
  const install = home && /^[A-Za-z]:/.test(home) ? 'irm https://claude.ai/install.ps1 | iex' : 'curl -fsSL https://claude.ai/install.sh | bash'
  return `This needs the Claude Code CLI. Install it with ${install}, then reopen the app.`
}
export async function homeDir($: EngineInterface) { return ((await envUserProfile($)) ?? (await envHome($))) || undefined }
/** `claude <args>`, from the next place it may be when one will not start. */
export async function runClaude($: EngineInterface, args: string[], opts: Parameters<EngineInterface['process']['run']>[1]) {
  let last: unknown
  for (const bin of claudeCandidates(await homeDir($))) {
    try {
      return await $.process.run([bin, ...args], opts)
    } catch (error) {
      last = error
      if (!NOT_STARTED.test(String(error))) throw error
    }
  }
  throw last
}
const BAR_ID = 'calanta.claude-barra'
/** The status bar extension that comes with the plugin, installed in VS Code when it is missing or older. Runs at each
 * chat's start, so a new plugin version brings its extension along. Nothing outside VS Code or with the switch off. */
export async function installStatusBar($: EngineInterface) {
  if ((await $.env.get('CLAUDE_CODE_ENTRYPOINT')) !== 'claude-vscode') return
  const dir = `${$.plugin.root}/vscode-status-bar`
  const ours = String(JSON.parse(String(await $.fs.read(`${dir}/package.json`))).version ?? '')
  // Windows has code.cmd, which only cmd starts; the variable keeps cmd from running a `code` out of the project folder.
  // On a Mac `code` is often not on the PATH.
  const bins = /^[A-Za-z]:/.test((await homeDir($)) ?? '') ? [['cmd', '/d', '/c', 'code']] : [['code'], ['/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code']]
  for (const bin of bins) {
    const code = (...args: string[]) => $.process.run([...bin, ...args], { timeoutMs: 60_000, env: { NoDefaultCurrentDirectoryInExePath: '1' } })
    const list = await code('--list-extensions', '--show-versions').catch(() => null)
    if (!list || list.exitCode !== 0) continue
    const have = list.stdout.split(/\r?\n/).find(l => l.startsWith(`${BAR_ID}@`))?.split('@')[1]
    if (have && !isNewer(ours, have)) return
    const r = await code('--install-extension', `${dir}/claude-barra.vsix`, '--force')
    if (r.exitCode !== 0) $.ui.toast('promptpacer: could not install the status bar extension. The README says how to do it by hand.')
    else $.ui.toast(have ? 'promptpacer: status bar extension updated. Reload the window to use it.' : 'promptpacer: installed its extension that shows the usage in the status bar.')
    return
  }
}
/** Update pressed: the marketplace and the plugin are updated as `claude plugin` does, then the plugins reloaded so
 * the new version runs in this chat. The new module shows "Updated" (see session.start). */
export async function runUpdate($: EngineInterface, card: UpdateCard) {
  await update($, updateCard, () => ({ ...card, stage: 'updating' }))
  const step = async (args: string[]) => {
    const r = await runClaude($, args, { timeoutMs: 180_000, env: GITHUB_OVER_HTTPS })
    if (r.exitCode !== 0) throw new Error(updateFailure(r.stderr || r.stdout) || `claude ${args.join(' ')} failed`)
  }
  try {
    // This install's own marketplace: promptpacer for users, promptpacer-dev on the dev channel.
    await step(['plugin', 'marketplace', 'update', pluginId($).split('@')[1]!])
    await step(['plugin', 'update', pluginId($)])
  } catch (error) {
    const message = String(error instanceof Error ? error.message : error)
    // No CLI anywhere (a desktop-only install): say what to install, not the engine's ENOENT.
    const home = await homeDir($)
    await update($, updateCard, () => ({ ...card, stage: 'failed' as const, detail: noClaudeHint(message, home) ?? message }))
    return
  }
  // The desktop app keeps this chat on the folder it started with, and a reload reads that folder again: so the new
  // version's files go into it, or the reload would bring back the old code.
  await syncRunningCopy($).catch(() => undefined)
  const now = await $.clock.now()
  await $.store.set('updatedTo', { version: card.version, note: card.note, at: now })
  // Installed, not yet running: only the new code, once loaded, says "Loaded in this chat" (afterLoad).
  await update($, updateCard, () => ({ ...card, stage: 'done' as const, at: now, detail: UPDATE_LOADING }))
  // The reload loads the new version here; where the app takes no command from a plugin, it is typed for Enter.
  const reloaded = await $.command.run({ command: 'reload-plugins', args: RELOAD_ARGS } as never).then(() => true, () => false)
  if (!reloaded && (await typeCommand($, `/reload-plugins ${RELOAD_ARGS}`)))
    await update($, updateCard, c => (c ? { ...c, detail: 'Press Enter to load it' } : c))
  // Still this code's words after a while: the reload did not load the new version, so a new chat has to.
  $.clock.after(UPDATE_LOAD_WAIT_MS, () => void update($, updateCard, c => (c && c.at === now && c.detail === UPDATE_LOADING ? { ...c, detail: 'Installed. Open a new chat to load it.' } : c)))
}
/** The command that puts the installed version's files over the running copy, or nothing when they are the same folder or
 * either is not a plugin cache folder (a working copy is never written over). */
export function syncPlan(running: string, installed: string | undefined): string[] | undefined {
  const norm = (x: string) => x.replace(/[\\/]+$/, '').replaceAll('\\', '/')
  const cached = (x: string) => /\/cache\//.test(norm(x))
  if (!installed || norm(installed) === norm(running) || !cached(installed) || !cached(running)) return undefined
  return /^[A-Za-z]:|\\/.test(running)
    ? ['robocopy', installed, running, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP']
    : ['cp', '-R', `${installed}/.`, running]
}
/** Copies the files of the version just installed into the folder this chat runs from, when the two differ. A failed
 * copy leaves the reload as it was. */
export async function syncRunningCopy($: EngineInterface) {
  const home = $.plugin.root.replace(/[\\/]cache[\\/].*$/, '')
  const record = JSON.parse(String(await $.fs.read(`${home}/installed_plugins.json`))) as { plugins?: Record<string, { installPath?: unknown }[]> }
  const installed = record.plugins?.[pluginId($)]?.map(x => x.installPath).filter((x): x is string => typeof x === 'string').at(-1)
  const argv = syncPlan($.plugin.root, installed)
  if (!argv) return
  const r = await $.process.run(argv, { timeoutMs: 120_000 })
  // robocopy answers below 8 when it copied (1 = files copied).
  if (argv[0] === 'robocopy' ? r.exitCode >= 8 : r.exitCode !== 0) throw new Error(`copy failed (${r.exitCode})`)
}
// The reload is queued until Claude is idle: pressed mid-reply, it waits for the reply to finish.
export const UPDATE_LOADING = 'Installed. Loads as soon as Claude is idle.'
/** A plain /reload-plugins holds back a change that would make the next message re-read the chat without the cache
 * (new commands do), says "installed but not applied" and keeps the old code running. Update was pressed: apply it. */
export const RELOAD_ARGS = '--force'
export const UPDATE_LOAD_WAIT_MS = 15_000
/** The update card above the prompt: the offer, the moving art while it updates, green once done. */
/** Not for the terminal: it has /promptpacer update instead, and draws no Svg. */
export function updateCardTree($: EngineInterface, e: Exclude<RenderInput<'AbovePrompt'>, { surface: 'terminal' }>, card: UpdateCard) {
  const { Box, Text, Svg, Button, Link } = themedEls($.ui.resolve(e))
  const landed = card.stage === 'done'
  const words = ({
    offer: [`✦ promptpacer ${card.version} is out`, card.note || 'A new version is ready.'],
    updating: ['✦ Updating…', `Getting ${card.version}. Takes a few seconds.`],
    done: [`✦ Updated to ${card.version}`, card.detail ?? 'Loaded in this chat.'],
    failed: ['✦ Update failed', card.detail ?? 'Try again, or run claude plugin update promptpacer@promptpacer.'],
  } as Record<UpdateCard['stage'], [string, string]>)[card.stage]
  const share = async () => {
    const r = await $.ui.copy({ text: SITE_URL, surface: e.surface }).catch(() => ({ isCopied: false as const }))
    $.ui.toast(r.isCopied ? 'Link copied. Send it to a friend.' : 'promptpacer: could not copy the link')
  }
  const hide = async () => {
    if (card.stage === 'offer') await $.store.set('updateHidden', { version: card.version, at: await $.clock.now() })
    await update($, updateCard, () => null)
  }
  const divider = (key: string) => (
    <Box key={key} flexShrink={0} marginX={1}>
      <Svg source={DIVIDER_SVG} alt="divider" width={1} height={18} />
    </Box>
  )
  // Each control in a box of its own: under one shared box, hovering one lit the other too.
  const own = (key: string, el: unknown) => (
    <Box key={key} position="relative" flexShrink={0}>
      <Box position="absolute" top={0} left={0} />
      {el as never}
    </Box>
  )
  const installLine = card.stage === 'failed' ? card.detail?.match(/(irm \S+ \| iex|curl -fsSL \S+ \| bash)/)?.[1] : undefined
  // The offer is Update or Later (Later puts this version away for a day); "Updated" has the link and a ✕; a failed
  // update has Try again and ✕. Nothing while it runs.
  const controls =
    card.stage === 'offer'
      ? [
          own('update-go-box', <Button key="update-go" variant="primary" label="Update" onPress={() => runUpdate($, card)} />),
          own('update-later-box', <Button key="update-later" variant="secondary" label="Later" onPress={hide} />),
        ]
      : card.stage === 'failed'
        ? [
            // No CLI: the install line can be cut off on a narrow card, so it is a press away whole.
            ...(installLine
              ? [own('update-copy-box', <Button key="update-copy" variant="secondary" label="Copy install command" onPress={async () => {
                  const r = await $.ui.copy({ text: installLine, surface: e.surface }).catch(() => ({ isCopied: false as const }))
                  $.ui.toast(r.isCopied ? 'Install command copied. Paste it in PowerShell or Terminal, then reopen the app.' : `promptpacer: run ${installLine}`)
                }} />)]
              : []),
            own('update-go-box', <Button key="update-go" variant="primary" label="Try again" onPress={() => runUpdate($, card)} />),
            own('update-close-box', <Button key="update-close" plain label="✕" hover={{ backgroundColor: CARD_CLOSE_HOVER }} onPress={hide} />),
          ]
        : landed
          ? [
              // White and bold: the app's blue link was hard to see on the green and the check.
              own('update-link-box', <Text color="#ffffff" bold><Link href={WHATS_NEW_URL} label="What's new →" /></Text>),
              divider('update-div-1'),
              own('update-share-box', e.surface === 'vscode' ? (
                // VS Code lays nothing over the words: Share is a button with its own label.
                <Button key="update-share-go" plain label="Share" onPress={share} />
              ) : (
                // The icon and the word, with a blank button laid over both: its hover veil covers the icon too.
                <Box key="update-share" position="relative" flexDirection="row" alignItems="center" gap={1} paddingX={1} flexShrink={0}>
                  <Svg source={SHARE_MARK_SVG} alt="Share" width={14} height={14} />
                  <Text>Share</Text>
                  <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
                    <Button key="update-share-go" plain hover={{ backgroundColor: UPDATED_HOVER }} label={' '.repeat(23)} onPress={share} />
                  </Box>
                </Box>
              )),
              divider('update-div-2'),
              own('update-star-box', (
                <Box key="update-star" flexDirection="row" alignItems="center" gap={1}>
                  <Svg source={GITHUB_MARK_SVG} alt="GitHub" width={14} height={14} />
                  <Link href={REPO_URL} label="Star on GitHub" />
                </Box>
              )),
              own('update-close-box', <Button key="update-close" plain label="✕" hover={{ backgroundColor: UPDATED_HOVER }} onPress={hide} />),
            ]
          : []
  return (
    <Box key="update-card" position="relative" flexDirection="row" alignItems="center" paddingX={1} overflow="hidden"
      backgroundColor={landed ? UPDATED_BG : brandBg()} borderStyle="round" borderColor={landed ? UPDATED_EDGE : brandEdge()}>
      {/* VS Code paints no layer behind the words: the art would open up as a dark block above them. */}
      {landed && e.surface !== 'vscode' ? (
        <Box key="update-glow" position="absolute" top={-1} left={0} bottom={-1}>
          <Svg source={UPDATED_GLOW_SVG} alt="promptpacer" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />
        </Box>
      ) : (
        (e.surface === 'vscode' ? null : <Box key="update-art" position="absolute" top={-1} right={0} bottom={-1}>
          <Svg source={card.stage === 'updating' ? HANDOFF_SVG : BRAND_SVG} alt={card.stage === 'updating' ? 'updating' : 'promptpacer'} width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />
        </Box>)
      )}
      <Box key="update-words" position="relative" flexDirection="column" flexShrink={1} minWidth={0}>
        {markTitle({ Box, Text, Svg }, 'update-title', landed ? DONE_ACCENT : accent(), words[0], landed ? DONE_MARK_SVG : MARK_SVG)}
        <Text wrap="truncate">{words[1]}</Text>
      </Box>
      <Box key="update-controls" position="relative" flexGrow={1} flexDirection="row" justifyContent="flex-end" alignItems="center" gap={1}>
        {/* Positioned by an empty absolute child, so it paints over the art and takes the clicks. */}
        <Box position="absolute" top={0} left={0} />
        {controls}
      </Box>
    </Box>
  )
}

/** How long "Compact complete" stays above the prompt when nothing else clears it. */
export const COMPACT_CARD_MS = 20_000
/** A settings part's body on desktop is as tall as the overview's row of cards, so the panel keeps its height going in
 * and out of a part. In lines (a Box height is a number of lines or a percentage) at the app's 19 px line: 56 px makes
 * the band 121.5 px tall in every part, as with the cards, measured on tools/render-band. */
export const SETTINGS_BODY_H = 56 / 19
/** The card ✕'s hover: the app's ghost fill is lost on the green and violet cards, so a darker wash of the card itself. */
export const CARD_CLOSE_HOVER = '#00000040'
/** A handoff's or compact's card for the band above the prompt: while it runs, and once landed until the next message
 * is sent, the ✕ is pressed or its time has passed (COMPACT_CARD_MS, HANDOFF_CARD_MS). */
export async function compactCard($: EngineInterface, working = false) {
  const card = await read($, handoffCard)
  if (!card || cardRunning(card.kind)) return card
  const keep = card.kind === 'compacted' ? COMPACT_CARD_MS : HANDOFF_CARD_MS
  if (working || (card.kind === 'compacted' && card.seen) || (await $.clock.now()) - card.at >= keep) return null
  return card
}

/** The glow behind the white Handoff button. Check a change on tools/render-band before shipping: an earlier glow looked
 * tight in a preview but far bigger and blurrier in the app. */
export const HANDOFF_GLOW = true
/** Context share from which the dashboard's Handoff button turns white: below it a handoff saves little. */
export const HANDOFF_LOUD_AT = 30
export const HANDOFF_ADVICE_LEVEL = 50
/** Handoff's box: it fades in, grey, up to HANDOFF_BOX_AT, then lightens to white by HANDOFF_LOUD_AT, where the glow
 * takes over (it grows to 80%). A glow only ever sits around the white box. */
export const HANDOFF_BOX_AT = 15
export const HANDOFF_PILL_W = 66
export const HANDOFF_PILL_H = 19
/** Handoff's look at `percent` of context, a step each percent: no box at 0, the grey box by HANDOFF_BOX_AT, white by
 * HANDOFF_LOUD_AT. The label goes from dim to white, and dark once the box is light enough to need it. */
export function handoffLook(percent: number, hovered = false): { fill: string; opacity: number; edge: string; label: string } {
  // Hovered, the box is there even on a fresh chat and a few steps lighter.
  const p = Math.max(hovered ? HANDOFF_BOX_AT : 0, Math.min(HANDOFF_LOUD_AT, Math.round(percent) + (hovered ? 5 : 0)))
  const mix = (a: string, b: string, k: number) => {
    const ch = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
    return `#${[0, 1, 2].map(i => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * k).toString(16).padStart(2, '0')).join('')}`
  }
  if (p <= HANDOFF_BOX_AT) {
    const k = p / HANDOFF_BOX_AT
    return { fill: HOVER_BOX, opacity: k, edge: mix(DASH_BG, '#3a3a40', k), label: mix(DASH_DIM, '#ececf0', k) }
  }
  const k = (p - HANDOFF_BOX_AT) / (HANDOFF_LOUD_AT - HANDOFF_BOX_AT)
  return { fill: mix(HOVER_BOX, '#ececf0', k), opacity: 1, edge: mix('#3a3a40', '#ffffff', k), label: k > 0.45 ? '#141416' : '#ececf0' }
}
/** Handoff's box as drawn (see handoffLook). */
export function handoffPillSvg(percent: number, hovered = false): string {
  const l = handoffLook(percent, hovered)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${HANDOFF_PILL_W}" height="${HANDOFF_PILL_H}" viewBox="0 0 ${HANDOFF_PILL_W} ${HANDOFF_PILL_H}"><rect x=".5" y=".5" width="${HANDOFF_PILL_W - 1}" height="${HANDOFF_PILL_H - 1}" rx="6" fill="${l.fill}" fill-opacity="${l.opacity.toFixed(3)}" stroke="${l.edge}" stroke-opacity="${l.opacity.toFixed(3)}"/></svg>`
}
/** How hard the glow behind Handoff pulls: 0 below HANDOFF_LOUD_AT, then 1 to 5, one step per 10% of context. */
export function handoffGlowStep(percent: number): number {
  return percent < HANDOFF_LOUD_AT ? 0 : Math.min(5, 1 + Math.floor((percent - HANDOFF_LOUD_AT) / 10))
}
/** The glow behind the Handoff button, one design per step, drawn on a screenshot of the real bar: a tight violet rim
 * just past the button (about 121 by 32 px there), wider, softer and brighter each step, pulsing between a low and a
 * peak. Centred on the button by the layer the dashboard puts it in. */
export const GLOW_LEVELS: ReadonlyArray<{ spread: number; blur: number; peak: number; low: number; period: number }> = [
  { spread: 0, blur: 0, peak: 0, low: 0, period: 0 },
  { spread: 1.5, blur: 1.2, peak: 0.55, low: 0.2, period: 3.4 },
  { spread: 2, blur: 1.5, peak: 0.65, low: 0.25, period: 2.8 },
  { spread: 2.5, blur: 1.8, peak: 0.75, low: 0.3, period: 2.3 },
  { spread: 3, blur: 2.1, peak: 0.85, low: 0.35, period: 1.9 },
  { spread: 3.5, blur: 2.4, peak: 0.95, low: 0.4, period: 1.5 },
]
/** The glow's drawing in CSS px, measured on a faithful render of the desktop band (tools/render-band): the primary
 * Handoff button is 77 by 20 with a 6 px radius, and the band leaves 8 px above and below it. The drawing is no wider
 * than the layer it sits in, so the app never scales it (a Svg is at most as wide as its box). */
export const GLOW_W = HANDOFF_PILL_W + 16
export const GLOW_H = HANDOFF_PILL_H + 16
export const GLOW_BUTTON = { w: HANDOFF_PILL_W, h: HANDOFF_PILL_H, r: 6 }
export function handoffGlowSvg(step: number, nowMs = 0): string {
  const { spread: e, blur, peak, low, period } = GLOW_LEVELS[Math.max(0, Math.min(GLOW_LEVELS.length - 1, step))]!
  // The pulse's place from the clock, so a redraw does not restart it from the low point.
  const lock = (svg: string) => inPhase(svg, nowMs % (period * 1000))
  const x = (GLOW_W - GLOW_BUTTON.w) / 2 - e
  const y = (GLOW_H - GLOW_BUTTON.h) / 2 - e
  return lock(`<svg xmlns="http://www.w3.org/2000/svg" width="${GLOW_W}" height="${GLOW_H}" viewBox="0 0 ${GLOW_W} ${GLOW_H}"><style>.g{animation:p ${period}s ease-in-out infinite}@keyframes p{0%,100%{opacity:${low}}50%{opacity:${peak}}}</style><defs><filter id="b" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs><g class="g" filter="url(#b)"><rect x="${x}" y="${y}" width="${GLOW_BUTTON.w + 2 * e}" height="${GLOW_BUTTON.h + 2 * e}" rx="${GLOW_BUTTON.r + e}" fill="${accent()}"/></g></svg>`)
}

/** How long the switch's knob takes to slide after a click. */
export const AUTO_SLIDE_MS = 260
/** Auto as a switch: a pill with its knob right and violet when on, left and grey when off. `slide` draws the move from
 * the other side, for the redraw right after a click only (every redraw replays an image's animation). */
export function autoSwitchSvg(on: boolean, slideMs: number | null = null): string {
  const slide = slideMs !== null && slideMs < AUTO_SLIDE_MS
  const t = `${AUTO_SLIDE_MS / 1000}s cubic-bezier(.3,.7,.2,1)`
  const css = slide
    ? `<style>.k{animation:k ${t}}.p{animation:p ${t}}@keyframes k{from{transform:translateX(${on ? -11 : 11}px);fill:${on ? '#8b8b93' : '#ffffff'}}}@keyframes p{from{fill:${on ? '#2c2c31' : accent()};stroke:${on ? '#4a4a52' : accent()}}}</style>`
    : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="26" height="15" viewBox="0 0 26 15">${css}<rect class="p" x=".5" y=".5" width="25" height="14" rx="7" fill="${on ? accent() : '#2c2c31'}" stroke="${on ? accent() : '#4a4a52'}"/><circle class="k" data-keep="1" cx="${on ? 18.5 : 7.5}" cy="7.5" r="5" fill="${on ? '#ffffff' : '#8b8b93'}"/></svg>`
  return slide ? inPhase(svg, slideMs) : svg
}
/** The handoff bar's Quick | Full switch: a dark track with both words in it and a light knob under the picked one,
 * as tall as Go (20 px, 5 px radius, measured on tools/render-band) so the row's controls line up,
 * KIND_CELLS wide each half (the words are app Text laid over it; an image would draw them in another font). */
export const KIND_CELLS = 9
/** One cell of the desktop band in CSS px (`1ch` of its font, measured on tools/render-band). */
export const CELL_PX = 7.9
export const KIND_W = Math.round(KIND_CELLS * 2 * CELL_PX)
export const KIND_H = 20
export const KIND_SLIDE_MS = 300
export const KIND_SLIDE_DELAY_MS = 70
/** How long the bar's edges glow after Auto is switched on. */
export const AUTO_GLOW_MS = 2600
export const AUTO_GLOW_W = 1100
export const AUTO_GLOW_H = 37
/** The image starts inside the band's side borders but over its top and bottom ones (the layer's top and bottom are the
 * band's outer edge, its sides the inner), so the line is inset 0.75 px at the sides and 1.75 px at top and bottom: 1 px
 * inside the border all round.
 * The glow inside the bar's edges as Auto comes on: a violet light that rises along the rim, holds, and fades once. Drawn
 * for AUTO_GLOW_MS only (every redraw would replay it). Stretched across the band's width (preserveAspectRatio none: the
 * app scales a Svg to its box's width and keeps its height); drawn at about the band's real width so the sides stay
 * as thick as the top and bottom. Clipped to the bar's inside, so the light falls inward. */
/** The cold band's rim: the Auto glow's light in ice, breathing slowly for as long as the band shows, so a cold chat
 * looks alive rather than parked. Placed by the clock (inPhase), so a redraw picks up where the breath was. */
export const COLD_GLOW_MS = 4200
/** This install's id: promptpacer@promptpacer for users, promptpacer@promptpacer-dev on the dev channel. Read off the
 * cache path (…/plugins/cache/<marketplace>/promptpacer/<version>). */
export function pluginId($: EngineInterface) { return `promptpacer@${$.plugin.root.match(/cache[\\/]([^\\/]+)[\\/]/)?.[1] ?? 'promptpacer'}` }

/** The rim in the brand's violet while the judge decides: it lights up and stays at full while it thinks, then fades from
 * full once the verdict is in. Two images, each placed by the clock on every draw (inPhase): the app swaps the whole
 * band on every redraw and a new image starts its animation over, so nothing here may depend on an image surviving.
 * The rise ends at full and holds there (forwards); the fade starts at full. The fade waits for the rise to finish, so
 * a quick verdict never fades from half-way. */
export const JUDGE_RISE_MS = 500
export const JUDGE_FADE_MS = 450
export const JUDGE_GLOW_MAX = 0.85
/** CSS's ease-in-out, cubic-bezier(.42,0,.58,1): the progress at time t (0 to 1), by bisection on the curve's x. */
export function easeInOut(t: number): number {
  const at = (a: number, b: number, u: number) => 3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u
  let lo = 0, hi = 1
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (at(0.42, 0.58, mid) < t) lo = mid
    else hi = mid
  }
  return at(0, 1, (lo + hi) / 2)
}
/** The rim's brightness `elapsedMs` into its rise or fade, read off the same curve the browser draws. */
export function judgeBrightnessAt(kind: 'rise' | 'fade', elapsedMs: number): number {
  const p = Math.min(1, Math.max(0, elapsedMs / (kind === 'rise' ? JUDGE_RISE_MS : JUDGE_FADE_MS)))
  return kind === 'rise' ? JUDGE_GLOW_MAX * easeInOut(p) : JUDGE_GLOW_MAX * (1 - easeInOut(p))
}
/** The rim as one short piece: from its brightness now to its brightness JUDGE_STEP_MS later, in a straight line, then held.
 * The app draws old copies of the band again at moments the mod does not see (measured on a screen recording: a copy
 * from 130 ms into a fade came back 570 ms in, and the fade started over from full). A long animation replayed from a
 * stale copy jumps far; a piece this short is wrong for at most one step, and the schedule draws the next one. The rim
 * at full is a still image with no animation, so a replay changes nothing. */
export const JUDGE_STEP_MS = 50
/** How far each piece runs: longer than the gap between the app's redraws (measured 100 to 120 ms, however often the mod
 * asks), so a piece never ends and stands still before the next one is drawn. A piece of 50 ms did, in visible steps. */
export const JUDGE_PIECE_MS = 150
export function judgeGlowSvg(kind: 'rise' | 'fade', elapsedMs = 0): string {
  const W = AUTO_GLOW_W, H = AUTO_GLOW_H
  const dur = kind === 'rise' ? JUDGE_RISE_MS : JUDGE_FADE_MS
  const from = judgeBrightnessAt(kind, elapsedMs)
  // Five points along the true curve, so the piece is where the curve is at every moment and the next one starts on it.
  const span = Math.max(1, Math.min(JUDGE_PIECE_MS, dur - elapsedMs))
  const points = [0, 0.25, 0.5, 0.75, 1].map(k => `${(k * 100).toFixed(0)}%{opacity:${judgeBrightnessAt(kind, elapsedMs + k * span).toFixed(3)}}`).join('')
  const still = kind === 'rise' && elapsedMs >= dur
  const css = still
    ? `.r{opacity:${JUDGE_GLOW_MAX}}`
    : `.r{opacity:${from.toFixed(3)};animation:r ${(span / 1000).toFixed(3)}s linear forwards}@keyframes r{${points}}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><style>${css}</style><defs><filter id="b" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><g class="r"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="none" stroke="${accent()}" stroke-width="4" opacity=".16" filter="url(#b)"/><rect x=".75" y="1.75" width="${W - 1.5}" height="${H - 3.5}" rx="8.25" fill="none" stroke="#b9a7ff" stroke-width="1.5" vector-effect="non-scaling-stroke"/></g></svg>`
}
/** What the glow is at `now`: nothing, rising or holding, or fading. `endedAt` is null while the judge decides. */
export function judgeGlowAt(startedAt: number, endedAt: number | null, now: number): string | null {
  if (now < startedAt) return null
  const fadeFrom = endedAt === null ? Infinity : Math.max(endedAt, startedAt + JUDGE_RISE_MS)
  if (now < fadeFrom) return judgeGlowSvg('rise', now - startedAt)
  if (now < fadeFrom + JUDGE_FADE_MS) return judgeGlowSvg('fade', now - fadeFrom)
  return null
}
/** Redraws the band every JUDGE_STEP_MS from `from` ms over `span` ms, so each piece of the rise or fade is drawn in turn. */
export function drawGlowSteps($: EngineInterface, from: number, span: number) {
  for (let at = Math.max(0, from); at <= from + span + JUDGE_STEP_MS; at += JUDGE_STEP_MS) $.clock.after(at + 5, () => $.ui.invalidate('ui.render'))
}
export let drawLead = 20
// When the judge started, and when it gave its verdict (null while it decides).
export let judgeStartedAt = 0
export let judgeEndedAt: number | null = 0
/** The verdict is in: the rim starts fading now, together with the effort word's flash, not after the effort and model
 * are applied (that came a beat later and read as a second glow). Redraws when the fade swaps in and once it is over. */
export async function endJudgeGlow($: EngineInterface, why: string) {
  if (judgeEndedAt !== null) return
  judgeEndedAt = await $.clock.now().catch(() => Date.now())
  const fadeAt = Math.max(judgeEndedAt, judgeStartedAt + JUDGE_RISE_MS) - judgeEndedAt
  renderLog.push(`${new Date().toISOString()} ${loadedSession} glow: ${why} ${judgeEndedAt - judgeStartedAt} ms after start, fade in ${fadeAt} ms`)
  drawGlowSteps($, fadeAt, JUDGE_FADE_MS)
  $.ui.invalidate('ui.render')
}

export function coldGlowSvg(): string {
  const W = AUTO_GLOW_W, H = AUTO_GLOW_H
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><style>.r{opacity:.15;animation:r ${COLD_GLOW_MS / 1000}s ease-in-out infinite}@keyframes r{0%,100%{opacity:.15}50%{opacity:.6}}</style><defs><filter id="b" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="1.5"/></filter></defs><g class="r"><rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="none" stroke="${ICE}" stroke-width="4" opacity=".16" filter="url(#b)"/><rect x=".75" y="1.75" width="${W - 1.5}" height="${H - 3.5}" rx="8.25" fill="none" stroke="#cfeeff" stroke-width="1.5" vector-effect="non-scaling-stroke"/></g></svg>`
}
export function autoGlowSvg(on: boolean): string {
  const W = AUTO_GLOW_W, H = AUTO_GLOW_H
  const rim = `x="0" y="0" width="${W}" height="${H}" rx="8"`
  const [wash, line, strength] = on ? [accent(), '#b9a7ff', 0.9] : ['#8b8b93', '#c8c8d0', 0.6]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><style>.r{opacity:0;animation:r ${AUTO_GLOW_MS / 1000}s ease-in-out}@keyframes r{0%{opacity:0}15%{opacity:${strength}}45%{opacity:${(strength * 0.85).toFixed(2)}}100%{opacity:0}}</style><defs><filter id="b" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="1.5"/></filter><filter id="s" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation=".8"/></filter></defs><g class="r"><rect ${rim} fill="none" stroke="${wash}" stroke-width="4" opacity=".14" filter="url(#b)"/><rect x=".75" y="1.75" width="${W - 1.5}" height="${H - 3.5}" rx="8.25" fill="none" stroke="${line}" stroke-width="1.5" vector-effect="non-scaling-stroke"/></g></svg>`
}
export let helpersSeen: string | undefined
/** Changes one agent's record, if the panel knows it. */
export async function agentSet($: EngineInterface, id: string, fn: (a: AgentRec) => AgentRec) {
  await update($, agentsState, list => (list.some(a => a.id === id) ? list.map(a => (a.id === id ? fn(a) : a)) : list))
}

/** An agent's loop ended: done when it answered, failed otherwise. */
export async function agentEnded($: EngineInterface, id: string, reason: string) {
  const now = await $.clock.now()
  await agentSet($, id, a => ({ ...a, state: reason === 'answer' ? 'done' : 'failed', endedAt: now, toolSince: undefined, now: undefined }))
}

/** Adds a request's weighted tokens to its agent. */
export async function agentCost($: EngineInterface, id: string, cost: number) {
  await agentSet($, id, a => ({ ...a, cost: (a.cost ?? 0) + cost }))
}

// Effort for helpers: the effort the judge picked for each subagent, by its id. A subagent's first request can come
// before its spawn resolves with the id (seen 2026-10-10), so a pick waits under the spawn's description and type
// until a request from an unknown subagent claims it through $.agent.list().
export const helperPicks = new Map<string, Effort>()
/** What the judge reads for a subagent: its task, said to be one, so it judges the subagent's work. */
export function helperQuestion(prompt: string, type: string): string {
  return `${prompt.slice(0, 4000)}

[This is the task Claude gave a ${type} subagent, not a message from the person. Judge the effort that subagent needs to do it well.]`
}

/** The lowest effort a helper gets: medium, or the person's Min when higher, never above their Max. A helper's answer
 * goes back to the chat unchecked, and at low it miscounted where medium did not (bench/results/helpers-2026-10-10.md). */
export function helperFloor(floor: Effort, ceiling: Effort): Effort {
  const i = Math.min(Math.max(EFFORTS.indexOf(floor), EFFORTS.indexOf('medium')), EFFORTS.indexOf(ceiling))
  return EFFORTS[i]!
}

/** The judge's effort for a subagent's task, within the person's slider, Min and Max and save mode; null without a verdict. */
export async function helperEffort($: EngineInterface, prompt: string, type: string): Promise<Pick | null> {
  const { verdict } = await judge($, helperQuestion(prompt, type), null)
  if (!verdict || verdict.why === UNSURE) return null
  const saving = (await read($, saveUntil)) !== null
  const leaned = tipped(verdict.effort, verdict.sure, config.bias)
  const effort = capped(bounded(leaned, helperFloor(config.floor, config.ceiling), config.ceiling), saving)
  return { ...verdict, effort, why: effort !== leaned && EFFORTS.indexOf(leaned) < EFFORTS.indexOf(effort) ? `${verdict.why} (helpers start at medium)` : verdict.why }
}

/** Counts one request of a helper the judge steered, for /promptpacer stats. */
export async function helperTally($: EngineInterface, usage: Parameters<typeof weighted>[0]) {
  await update($, saved, old => {
    const t = asSpent(old)
    return { ...t, helpers: { ...t.helpers, requests: t.helpers.requests + 1, cost: t.helpers.cost + weighted(usage) } }
  })
}

/** A file read or changed by the main chat or an agent: added to the map, its imports read the first time. */
export async function fileTouched($: EngineInterface, path: string, edited: boolean, by: string) {
  const rel = relPath(path, await $.session.root())
  if (!rel) return
  const now = await $.clock.now()
  const known = (await read($, agentFiles)).find(f => f.path === rel)
  let imports: string[] | undefined
  if (!known || edited) imports = importsOf(rel, await $.fs.read(path).then(t => t.slice(0, 512_000), () => ''))
  await update($, agentFiles, list => withTouch(list, rel, edited, by, now, imports))
}

/** From the 1 s timer: an agent long in one tool call turns to waiting. Writes only when one changes. */
export async function agentWaits($: EngineInterface) {
  const list = await read($, agentsState)
  if (!list.length) return
  const next = withWaits(list, await $.clock.now())
  if (next) await update($, agentsState, () => next)
}

// A compaction written by Haiku 5.5: Anthropic names compaction among the jobs it is built for, at a fraction of the
// chat model's price. Claude Code compacts with the chat's own model and has no setting for another, and the
// summarizer's request does not pass through turn.step, so the mod answers session.compact itself: the transcript as
// text, Haiku's summary back as the conversation. Anything that fails falls through to Claude Code's own compaction.
export const COMPACT_MODEL = 'claude-haiku-5-5'
/** The transcript's most text sent to Haiku: about 600k tokens, inside its window with room for the summary. */
export const COMPACT_MAX_CHARS = 2_400_000
export const COMPACT_SYSTEM = `You compact a conversation between a user and Claude Code, an AI coding agent, so the work can continue
in a fresh context that holds only your summary. Whoever reads it next knows nothing else about the conversation.

Write a detailed summary with these sections:
1. Primary request and intent: everything the user asked for, in detail, including changes of mind.
2. Key technical concepts: technologies, frameworks, constraints and decisions.
3. Files and code: every file read, created or edited, why it matters, and the important snippets or signatures.
4. Errors and fixes: what went wrong, how it was fixed, and any feedback the user gave about it.
5. Problem solving: what was solved and what is still being worked out.
6. All user messages: every message the user wrote that is not a tool result, briefly and in order.
7. Pending tasks: what the user asked for that is not done.
8. Current work: exactly what was being done right before this summary, with file names and code. The last few
messages come nearly uncut: carry the code and errors from them over in full, since the next step builds on them.
9. Next step: the next step, only if it follows directly from the user's latest request, quoting that request.

Be precise: keep names, paths, numbers, commands and error messages exact. Leave out pleasantries.
Reply with the summary only.`

/** The transcript as plain text for the summarizer: each message, its tool calls and their results, the long ones cut. */
// The last messages go to Haiku nearly whole: the work in progress (the code just written, the error just seen) lives
// in their tool calls and results, and a 400-character cut lost it mid-task.
export const COMPACT_TAIL = 6
export const COMPACT_TAIL_CHARS = 20_000
export function compactTranscript(messages: readonly { role: string; text: string; toolUses?: readonly { tool: string; input: unknown; text?: string }[]; toolResults?: readonly { text?: string }[] }[], toolChars = 2000, tailChars = COMPACT_TAIL_CHARS): string {
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)} …[${s.length - n} more characters]` : s)
  const tailFrom = messages.length - COMPACT_TAIL
  return messages
    .map((m, i) => {
      const inTail = i >= tailFrom
      const inputChars = inTail ? tailChars : 400
      const resultChars = inTail ? tailChars : toolChars
      const lines = [`${m.role === 'user' ? 'USER' : 'CLAUDE'}: ${m.text}`.trimEnd()]
      for (const t of m.toolUses ?? []) {
        lines.push(`  [${t.tool} ${cut(JSON.stringify(t.input ?? {}), inputChars)}]`)
        if (t.text) lines.push(`  → ${cut(t.text, resultChars)}`)
      }
      if (!m.toolUses?.length) for (const r of m.toolResults ?? []) if (r.text) lines.push(`  → ${cut(r.text, resultChars)}`)
      return lines.join('\n')
    })
    .join('\n\n')
}

/** Haiku's summary of the transcript, or why there is none. */
export async function haikuCompaction($: EngineInterface, messages: Parameters<typeof compactTranscript>[0], instructions?: string, model = COMPACT_MODEL): Promise<{ text: string } | { fail: string }> {
  let transcript = compactTranscript(messages)
  if (transcript.length > COMPACT_MAX_CHARS) transcript = compactTranscript(messages, 300, 4000)
  if (transcript.length > COMPACT_MAX_CHARS) return { fail: 'the chat is too long for Haiku' }
  const r = await $.model.complete({
    model,
    system: COMPACT_SYSTEM,
    prompt: `${transcript}\n\n---\nWrite the summary now.${instructions?.trim() ? `\nThe user asked the summary to keep or stress: ${instructions.trim()}` : ''}`,
    maxTokens: 16000,
    effort: 'medium',
    timeoutMs: 240_000,
  })
  if (!r.isAnswered) return { fail: 'reason' in r ? String(r.reason) : 'no answer' }
  return r.text.trim().length > 200 ? { text: r.text.trim() } : { fail: 'the summary came back empty' }
}

/** The quick handoff written by Haiku from the transcript, for a chat whose cache went cold; null when it fails. */
export async function haikuHandoff($: EngineInterface, messages: Parameters<typeof compactTranscript>[0]): Promise<string | null> {
  let transcript = compactTranscript(messages)
  if (transcript.length > COMPACT_MAX_CHARS) transcript = compactTranscript(messages, 300, 4000)
  if (transcript.length > COMPACT_MAX_CHARS) return null
  const r = await $.model.complete({
    model: COMPACT_MODEL,
    system: 'You read a conversation between a user and Claude Code, an AI coding agent, and write the handoff the user asks for.',
    prompt: `${transcript}\n\n---\n${HANDOFF_PROMPT}`,
    maxTokens: 4000,
    effort: 'medium',
    timeoutMs: 120_000,
  })
  return r.isAnswered && r.text.trim().length > 100 ? r.text.trim() : null
}

// Setters for the state register.tsx changes: an imported binding cannot be assigned from another file.
export function setCacheExpires(value: typeof cacheExpires) { cacheExpires = value }
export function setClassicStart(value: typeof classicStart) { classicStart = value }
export function setColdForced(value: typeof coldForced) { coldForced = value }
export function setConfig(value: typeof config) { config = value }
export function setDrawLead(value: typeof drawLead) { drawLead = value }
export function setDrawsTimed(value: typeof drawsTimed) { drawsTimed = value }
export function setFirstDrawLogged(value: typeof firstDrawLogged) { firstDrawLogged = value }
export function setHelpersSeen(value: typeof helpersSeen) { helpersSeen = value }
export function setJudgeEndedAt(value: typeof judgeEndedAt) { judgeEndedAt = value }
export function setJudgeStartedAt(value: typeof judgeStartedAt) { judgeStartedAt = value }
export function setKeyFromFile(value: typeof keyFromFile) { keyFromFile = value }
export function setLastHaikuCompact(value: typeof lastHaikuCompact) { lastHaikuCompact = value }
export function setLastRenderAt(value: typeof lastRenderAt) { lastRenderAt = value }
export function setLastRenderBranch(value: typeof lastRenderBranch) { lastRenderBranch = value }
export function setLastRenderError(value: typeof lastRenderError) { lastRenderError = value }
export function setLastRenderProps(value: typeof lastRenderProps) { lastRenderProps = value }
export function setLastResponseAt(value: typeof lastResponseAt) { lastResponseAt = value }
export function setLoadedAt(value: typeof loadedAt) { loadedAt = value }
export function setLoadedSession(value: typeof loadedSession) { loadedSession = value }
export function setPluginOptions(value: typeof pluginOptions) { pluginOptions = value }
export function setProbeLevel(value: typeof probeLevel) { probeLevel = value }
export function setRenderCalls(value: typeof renderCalls) { renderCalls = value }
export function setSessionLines(value: typeof sessionLines) { sessionLines = value }
export function setSessionStarted(value: typeof sessionStarted) { sessionStarted = value }
export function setStayUp(value: typeof stayUp) { stayUp = value }
