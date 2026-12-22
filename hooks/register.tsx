import { atom, read, update } from 'claude-code'
import type { EngineInterface, ModelForkResult, Register, RenderChildren, RenderInput } from 'claude-code'

import type { AgentRec, Effort, HandoffAfter, HandoffChoice, ModelKey, Pick, SettingsDraft, Spent } from '../types'
import { agentsPane, demoAgents, demoFiles, demoSteps, importsOf, relPath, toolLine, touchOf, withTouch, withWaits } from './agents'
import { ART_COLUMNS, ART_FRAME_MS, ART_MIN_WIDTH, ART_ROWS, type ArtKind, artFrame, MOVING } from './art'
import { MARK_SVG } from './brand-mark'
import { countChanged, recountLines, type LineBreak, setSettingsOpenedAt, setSettingsPaneAsked, settingsPaneAsked } from './core'
import { accent, type Els, isLight, setLight, setTheme, type SvgEl, themedEls, type ThemeName, THEMES, tintHex } from './theme'
import { PILL_H, stepsFromTodos, type TaskToolInput, thinkingSvg, THINK_W, withTaskCreated, withTaskUpdated } from './progress'
import { installStatusBar, AUTO_GLOW_H, AUTO_GLOW_MS, AUTO_GLOW_W, AUTO_SLIDE_MS, BASED_ON, BIAS_WORDS, BOG, BOG_BG, BOG_EDGE, BRAND_SVG, CACHE_RED_MIN, CACHE_TICK_MS, CACHE_TTL, CACHE_YELLOW_MIN, CARDS, CARD_CLOSE_HOVER, CARD_HOVER, CARD_HOVER_EDGE, CELL_PX, CLAUDE_COLOR, CLAUDE_MARK, CLOCK_FRAMES, COLD_GLOW_MS, COLD_MIN_TOKENS, COMPACT_BUFFER, COMPACT_BUTTON_MIN_COLUMNS, COMPACT_CARD_MS, COMPACT_FADE_MS, COMPACT_MAX_CHARS, COMPACT_MODEL, COMPACT_SYSTEM, COMPACT_TAIL, COMPACT_TAIL_CHARS, COMPACT_WRITERS, CONTEXT_WINDOW_CAP, DASH_BG, DASH_DIM, DASH_EDGE, DASH_HEAD, DASH_MARK_OFF, DASH_MARK_SIZE, DASH_SVG, DASH_TEXT, DIVIDER_SVG, DONE_ACCENT, DONE_BG, DONE_EDGE, DONE_MARK_SVG, DONE_SVG, DOWN_SVG, EFFORTS, EFFORT_LABELS, EMBER, EMBER_BG, EMBER_EDGE, EMBER_SVG, EMPTY_SPENT, FIGURE_SPACE, FLASH_COLOR, FLASH_HOLD_MS, FLASH_MS, FLASH_STEPS, FROST_HEIGHT, FROST_SVG, FROST_WIDTH, GITHUB_BLACK, GITHUB_MARK, GITHUB_MARK_SVG, GITHUB_OVER_HTTPS, GLOW_BUTTON, GLOW_H, GLOW_LEVELS, GLOW_W, GO_CELLS, GO_W, HANDOFF_ADVICE_LEVEL, HANDOFF_BOX_AT, HANDOFF_CARD_MS, HANDOFF_CHECK_EVERY, HANDOFF_CHECK_FROM, HANDOFF_FULL_PROMPT, HANDOFF_GLOW, HANDOFF_LOUD_AT, HANDOFF_PILL_H, HANDOFF_PILL_W, HANDOFF_POLL_MS, HANDOFF_PROMPT, HANDOFF_SVG, HANDOFF_SYSTEM, HIDEABLE, HOT_FINAL, HOT_PERCENT, HOVER_BOX, ICE, ICE_BG, ICE_EDGE, ICON_EFFORT, ICON_HANDOFF, ICON_JUDGE, ICON_SHOW, INTRO_MS, INTRO_SVG, JEV_EFFORTS, JEV_MODELS, JEV_TASK, JEV_TIMEOUT_MS, JEV_URL, JUDGE_FADE_MS, JUDGE_GLOW_MAX, JUDGE_PIECE_MS, JUDGE_RISE_MS, JUDGE_STEP_MS, JUDGE_SYSTEM, JUDGE_TEST_PROMPT, KIND_CELLS, KIND_H, KIND_SLIDE_DELAY_MS, KIND_SLIDE_MS, KIND_W, LEAN_STOPS, LEVEL_OF, LEVEL_WORD, MODELS, MODEL_CHOICES, MODEL_PRICE, MODEL_RANK, NAMED_LEVEL, NOT_STARTED, NO_PLATE, RED, REDO_RE, REDO_STAY_PROMPTS, REDRAW_SETTLE_MS, RELEASES_URL, RELOAD_ARGS, REPORT_BUG_URL, REPO_GIT, REPO_URL, SAVED_CARD_MS, SETTINGS_BODY_H, SETTINGS_MARK, SETTINGS_PANE, SETTINGS_TITLE, SETTING_FIELDS, SHARE_MARK_SVG, SITE_URL, SLATE, SLATE_BG, SLATE_EDGE, STAR_PANEL, SWAMP_REGROW, SWAMP_STEPS, SWAMP_SVG, SWAMP_TOKENS, SWITCHED_MS, TITLE_MARK_SIZE, TURN_STALE_MS, TYPESAFE_MARK, UNINSTALL_ARM_MS, UNINSTALL_RED, UNSURE, UPDATED_BG, UPDATED_CARD_MS, UPDATED_EDGE, UPDATED_GLOW_SVG, UPDATED_HOVER, UPDATE_CHECK_MS, UPDATE_LOADING, UPDATE_LOAD_WAIT_MS, UPDATE_SNOOZE_MS, UPSTREAM_RELEASES_URL, VS_EFFORT, WEIGHT, WHATS_NEW_URL, YELLOW, agentCost, agentEnded, agentSet, agentWaits, appearanceCheckedAt, applyAppearance, applyTheme, artFrameCount, artShown, artTimer, asSpent, askHaiku, askHome, askJev, askJevFile, askLog, askModelUi, askTemp, askTmpdir, askUserProfile, autoGlowSvg, autoSwitchSvg, bandArt, binSvg, bounded, brandBg, brandEdge, brandHead, cacheClock, cacheClockSvg, cacheColor, cacheExpires, cacheLabel, cacheMemo, cacheMinutes, cacheRestored, cacheSafe, cacheTouched, cacheTtl, cacheTtlOf, capped, cardLanded, cardRunning, checkHandoff, checkHot, checkSwamp, checkUpdate, checkUpdateNow, checkUpstream, chipSvg, classicStart, claudeCandidates, claudeIsLight, closeHandoffBar, closeHot, closeSettingsPane, closeSetup, coldForced, coldGlowSvg, coldWorth, compactCard, compactCold, compactFade, compactFadeSvg, compactThreshold, compactTranscript, config, contextFrom, contextReads, countPrompt, dashboardLines, drainSetupSave, drainingSetup, drawGlowSteps, drawLead, drawsTimed, easeInOut, effortFlash, effortOf, endJudgeGlow, endsOnQuestion, enterSvg, envHome, envLog, envModelUi, envTemp, envTmpdir, envUserProfile, fadeAt, fadeKey, fileTouched, findTypesafeKey, finishSetup, firstDrawLogged, flashAt, flashColor, flashWord, flushSetup, forkOutcome, goPillSvg, goSetup, haikuAfter, haikuCompaction, haikuHandoff, handoffCardTree, handoffEvidence, handoffGlowStep, handoffGlowSvg, handoffLook, handoffMessage, handoffPillSvg, handoffWhat, helperEffort, helperFloor, helperPicks, helperQuestion, helperTally, helpersSeen, homeDir, hotClosedLoaded, hotClosedNow, hotVisible, hotWindow, hoverTips, inPhase, installedVersion, isFollowUp, isNewer, isWarm, jevKey, judge, judgeBrightnessAt, judgeEndedAt, judgeFailure, judgeGlowAt, judgeGlowSvg, judgeQuestion, judgeStartedAt, judgeTesting, kTokens, keepsEffort, keyFromFile, keyOf, lastAssistantText, lastContext, lastCost, lastFooter, lastHaikuCompact, lastHandoffChoice, lastRates, lastRenderAt, lastRenderBranch, lastRenderError, lastRenderProps, lastResponseAt, lastTyped, lastUpdateCheck, latestAvailable, latestFromGit, latestRelease, loadInstalledSkills, loadedAt, loadedSession, looksLikeRedo, markSetupDone, markTitle, markWarm, mixHex, mostlyCached, namedEffort, noClaudeHint, openHandoffBar, openPluginSettings, parseHandoffAnswer, parseJevAnswer, parseJevKey, parseVerdict, pickJudge, pluginId, pluginOptions, previewPercent, probeLevel, promptsSinceHandoffCheck, proof, proofLines, proofPath, readConfig, readWhere, recentContext, refreshAppearance, refreshWhere, rememberCache, renderCalls, renderLog, renderLogWritten, repliesSeen, resetLabel, restoreCache, ringSvg, routeTo, routeWorth, rowIconSvg, runClaude, runUpdate, saveJevKey, saveSetting, savedCardTree, savedText, sessionLines, sessionModel, sessionStarted, setHandoffCard, setTurnBusy, settingsOpenedAt, settingsSvg, setupBack, setupCounter, setupNext, setupShown, share, showCache, snap, stayUp, stopSvg, surfaceEls, switchSvg, syncPlan, syncRunningCopy, tally, terminalPanel, testJudge, tipped, toggleAutoEffort, toggleSave, tokens, toldAboutEnter, turnBusy, turnBusyAt, typeCommand, typedSkill, uninstallArmedAt, uninstallButton, uninstalling, updateCardTree, updateFailure, updateSnoozed, usageLogged, warmUntil, warnJudge, warned, weighted, whereAt, whereInfo, whereWithGit, withAttachments, withJevKey, withMidTurn, writeRenderLog, setCacheExpires, setClassicStart, setColdForced, setConfig, setDrawLead, setDrawsTimed, setFirstDrawLogged, setHelpersSeen, setJudgeEndedAt, setJudgeStartedAt, setKeyFromFile, setLastHaikuCompact, setLastRenderAt, setLastRenderBranch, setLastRenderError, setLastRenderProps, setLastResponseAt, setLoadedAt, setLoadedSession, setPluginOptions, setProbeLevel, setRenderCalls, setSessionLines, setSessionStarted, setStayUp } from './core'
import type { EnvAsk, HandoffCard, Hideable, HotClosed, JudgeConfig, Judged, Mode, Pos, SettingsCard, SetupStep, Snap, TerminalBand, UpdateCard } from './core'
import { benchReport, runBench, type BenchCase } from './bench'
// The state this file reads and writes: the scan wants each atom in a const of the file that uses it.
const isAuto = atom({ plugin: 'promptpacer', key: 'isAuto' } as const, true)
const isAutoModel = atom({ plugin: 'promptpacer', key: 'isAutoModel' } as const, false)
const pick = atom({ plugin: 'promptpacer', key: 'pick' } as const, null)
const isJudging = atom({ plugin: 'promptpacer', key: 'isJudging' } as const, false)
const suggestion = atom({ plugin: 'promptpacer', key: 'suggestion' } as const, null)
const appEffort = atom({ plugin: 'promptpacer', key: 'appEffort' } as const, null)
const model = atom({ plugin: 'promptpacer', key: 'model' } as const, null)
const switched = atom({ plugin: 'promptpacer', key: 'switched' } as const, null)
const saved = atom({ plugin: 'promptpacer', key: 'saved' } as const, EMPTY_SPENT)
const paused = atom({ plugin: 'promptpacer', key: 'paused' } as const, false)
const cacheLeft = atom({ plugin: 'promptpacer', key: 'cacheLeft' } as const, null)
const isCompacting = atom({ plugin: 'promptpacer', key: 'isCompacting' } as const, false)
const compactAsk = atom({ plugin: 'promptpacer', key: 'compactAsk' } as const, false)
const handoffStage = atom({ plugin: 'promptpacer', key: 'handoffStage' } as const, null)
const handoffPick = atom({ plugin: 'promptpacer', key: 'handoffPick' } as const, null)
const swamped = atom({ plugin: 'promptpacer', key: 'swamped' } as const, null)
const handoffAdvice = atom({ plugin: 'promptpacer', key: 'handoffAdvice' } as const, null)
const handoffCard = atom({ plugin: 'promptpacer', key: 'handoffCard' } as const, null)
const updateCard = atom({ plugin: 'promptpacer', key: 'updateCard' } as const, null)
const lastAnswer = atom({ plugin: 'promptpacer', key: 'lastAnswer' } as const, '')
const lastTurn = atom({ plugin: 'promptpacer', key: 'lastTurn' } as const, null)
const swampHiddenAt = atom({ plugin: 'promptpacer', key: 'swampHiddenAt' } as const, null)
const setupPending = atom({ plugin: 'promptpacer', key: 'setupPending' } as const, false)
const settingsOpen = atom({ plugin: 'promptpacer', key: 'settingsOpen' } as const, false)
const installedSkills = atom({ plugin: 'promptpacer', key: 'installedSkills' } as const, [])
const settingsDraft = atom({ plugin: 'promptpacer', key: 'settingsDraft' } as const, {})
const judgeDown = atom({ plugin: 'promptpacer', key: 'judgeDown' } as const, null)
const settingsTab = atom({ plugin: 'promptpacer', key: 'settingsTab' } as const, 'effort')
const lookSub = atom({ plugin: 'promptpacer', key: 'lookSub' } as const, 'groups')
const lookOpen = atom({ plugin: 'promptpacer', key: 'lookOpen' } as const, 'mainPos')
const settingsCard = atom({ plugin: 'promptpacer', key: 'settingsCard' } as const, null)
const judgeTest = atom({ plugin: 'promptpacer', key: 'judgeTest' } as const, null)
const judgeDownHidden = atom({ plugin: 'promptpacer', key: 'judgeDownHidden' } as const, null)
const hot = atom({ plugin: 'promptpacer', key: 'hot' } as const, null)
const hotHidden = atom({ plugin: 'promptpacer', key: 'hotHidden' } as const, null as HotClosed | null)
const agentsState = atom({ plugin: 'promptpacer', key: 'agents' } as const, [])
const agentsOpen = atom({ plugin: 'promptpacer', key: 'agentsOpen' } as const, null)
const agentFiles = atom({ plugin: 'promptpacer', key: 'agentFiles' } as const, [])
const agentSteps = atom({ plugin: 'promptpacer', key: 'agentSteps' } as const, null)
const agentsModule = atom({ plugin: 'promptpacer', key: 'agentsModule' } as const, null)
const saveUntil = atom({ plugin: 'promptpacer', key: 'saveUntil' } as const, null)
const isColdHidden = atom({ plugin: 'promptpacer', key: 'isColdHidden' } as const, false)
const setupStep = atom({ plugin: 'promptpacer', key: 'setupStep' } as const, null)
const setupDraft = atom({ plugin: 'promptpacer', key: 'setupDraft' } as const, {})
const upstreamNote = atom({ plugin: 'promptpacer', key: 'upstreamNote' } as const, '')
const updateCheck = atom({ plugin: 'promptpacer', key: 'updateCheck' } as const, 'idle')
export * from './core'
export * from './bench'
// What is typed in that field. Kept here, not in state: a write per key would redraw the bar under the cursor.
let compactNote = ''
// When the compact bar opened: its first half second fades the swamped band's colours out (see compactFadeSvg).
let compactOpenedAt = 0
// The weighted tokens of the main thread's requests since the prompt; kept in lastTurn when the turn ends.
let turnCost = 0
// The band last drawn above the prompt, and when it appeared (see introShows).
let introKind = ''
let introAt = 0
// How far the entrance on screen is, for introLayer.
let introElapsed = 0
// Set when a band replaces another, taken by the first draw of the new one.
let introFresh = false
async function introShows($: EngineInterface, kind: string): Promise<boolean> {
  const now = await $.clock.now()
  if (kind !== introKind) {
    introKind = kind
    introAt = now
    introFresh = true
    $.clock.after(INTRO_MS + 100, () => $.ui.invalidate('ui.render'))
  }
  introElapsed = now - introAt
  return introElapsed < INTRO_MS
}
function introLayer(els: { Box: Els['Box']; Svg?: SvgEl }, key: string, show: boolean, wash = '#8b6cff', light = '#b9a7ff') {
  const { Box: B, Svg: S } = els
  if (!S || !show) return null
  return (
    <B key={`${key}-intro`} position="absolute" top={-1} left={0} right={0} bottom={-1}>
      <S source={inPhase(INTRO_SVG.replace('#8b6cff', wash).replace('#b9a7ff', light), introElapsed)} alt="" width={1600} height={240} />
    </B>
  )
}
// A lower verdict for a message typed mid-turn, applied when that turn ends (see prompt.submit).
let heldPick: Pick | null = null

/** Records the model the session now runs; the pick follows it, so the band never shows a stale one. */
async function modelIs($: EngineInterface, id: string) {
  const pause = !cacheSafe(id) && keyOf(id) !== 'haiku'
  if (pause !== (await read($, paused))) await update($, paused, () => pause)
  const key = keyOf(id)
  if (!key || key === (await read($, model))) return
  await update($, model, () => key)
  // The engine's effort can differ per model, so a change across a switch is not the person's doing;
  // and a model turned down earlier may be suggested again.
  engineEffort = undefined
  declined = null
  const current = await read($, pick)
  if (current && current.model !== key) await choose($, { ...current, model: key })
  if ((await read($, suggestion)) === key) await update($, suggestion, () => null)
}

// The effort the engine itself last asked for on the main loop (the app's setting; this mod only
// rewrites the request, never the setting). It changing means the person set it (the app's Effort
// control, their own /effort): that wins and Auto goes off.
let engineEffort: string | undefined
// The pick was carried over from the last chat (the store), not made in this one: the app's effort may overrule it.
let pickCarried = false
// The last main-chat request, for /promptpacer debug: what the app asked for and what the mod sent instead, if anything.
let lastRequest: { index: number; appModel: string; appEffort: unknown; model: string; effort: unknown; at: number } | null = null
// A model the person turned down; not suggested again until they pick something else.
let declined: ModelKey | null = null

/** A model change reloads the context, so it only happens when the person says yes. */
async function switchModel($: EngineInterface, model: ModelKey) {
  try {
    await $.command.run({ command: 'model', args: model })
    declined = null
    await update($, suggestion, () => null)
    const current = await read($, pick)
    if (current) await choose($, { ...current, model })
  } catch {
    $.ui.toast('Could not switch the model right now')
  }
}

// Redraws still owed after a chat was opened again: the app may draw the band before it is ready for one, so the
// session's 1 s timer asks again a few times (see redrawSoon).
let redrawsOwed = 0
// The countdown's minute the band was last redrawn for (see cacheClockSvg).
let clockMinute = -1
// When the redraws were asked for: once the band has been drawn after that, none are owed any more. Each redraw
// rebuilds the band and restarts its animations, so asking blindly 4 more times reset the cold band's spin 4 times.
let redrawAskedAt = 0
function redrawSoon(times = 5) {
  redrawsOwed = Math.max(redrawsOwed, times)
  redrawAskedAt = Date.now()
}

// The handoff's text once its turn has ended, waiting for the chat to go idle so it can be cleared and resent.
let handoffText: string | undefined
let handoffDriving = false

/** Starts a handoff: asks for it (built-in prompt or the person's own skill); the rest follows when it is written. */
// A handoff asked for and not begun: begun from the session's timer, where a prompt may be sent (a command or a press
// may hold the turn, and the app refuses a prompt sent from there).
let handoffQueued = false
// Quick: a fork with the built-in prompt, seconds. Full: the person's own skill as a turn, which may check and save.
let handoffFull = false
// What follows this handoff once it is written (HandoffAfter).
let handoffThen: HandoffAfter = 'continue'

async function startHandoff($: EngineInterface, full = false, after: HandoffAfter = config.handoffAfter) {
  if ((await read($, handoffStage)) !== null) return
  await update($, handoffStage, () => 'writing')
  handoffFull = full
  handoffThen = after
  handoffQueued = true
  await setHandoffCard($, 'writing', handoffFull)
}

/** Compact pressed: on desktop a bar asks for an optional note first; the terminal compacts at once. */
async function openCompact($: EngineInterface, e: { surface: string }) {
  if (e.surface === 'terminal') return compactCold($)
  compactNote = ''
  compactOpenedAt = await $.clock.now()
  await update($, compactAsk, () => true)
}
/** Go in the handoff bar: keeps the choice for next time and starts the handoff. */
async function goHandoff($: EngineInterface, choice: HandoffChoice) {
  await $.store.set('handoffChoice', choice).catch(() => undefined)
  await closeHandoffBar($)
  await startHandoff($, choice.kind === 'full', choice.after)
}

/** Writes the handoff: quick by a fork with the built-in prompt, full by the person's own skill as a turn. Runs from the timer. */
async function writeHandoff($: EngineInterface) {
  if (!handoffQueued) return
  handoffQueued = false
  try {
    if (handoffFull) {
      // The person's skill, or the built-in full prompt as a turn: either way its reply is the handoff.
      if (config.handoffSkill) await $.command.run({ command: config.handoffSkill, args: '' })
      else await $.prompt.submit({ text: HANDOFF_FULL_PROMPT })
      return
    }
    // A cold cache: a fork would reread the whole chat at full price and write it to the cache again (one handoff took
    // 8% of a person's 5-hour limit). Haiku writes it from the transcript instead, at a fraction of the price.
    const now = await $.clock.now().catch(() => Date.now())
    if ((await read($, cacheLeft)) === 0 || (cacheExpires > 0 && now >= cacheExpires)) {
      const messages = await $.session.messages().catch(() => [])
      const got = messages.length ? await haikuHandoff($, messages).catch(() => null) : null
      await $.store.set('lastFork', { at: Date.now(), outcome: got ? 'cold cache: written by Haiku' : 'cold cache: Haiku failed, forked' }).catch(() => undefined)
      if (got) {
        handoffText = got
        return
      }
    }
    // The built-in handoff is written by a fork: the same model over this chat as it stands, its start read from the
    // prompt cache, no tools and no turn in the chat. Much quicker than a turn that may go exploring first.
    const startedAt = Date.now()
    const forked = await $.model.fork({ prompt: HANDOFF_PROMPT }).catch((error: unknown) => error)
    const outcome = forkOutcome(forked, Date.now() - startedAt)
    // Kept in the store: before a chat's first message the mod's session may start afresh, and its variables with it.
    await $.store.set('lastFork', { at: Date.now(), outcome }).catch(() => undefined)
    const answered = forked as ModelForkResult
    if (answered?.isAnswered && answered.text.trim()) {
      handoffText = answered.text
      return
    }
    // Nothing to fork (no reply yet) or the fork failed: write it as a turn, as before, and say why.
    if (!outcome.startsWith('nothing-to-fork')) $.ui.toast(`promptpacer: the fork wrote no handoff (${outcome}); writing it as a turn`)
    await $.prompt.submit({ text: HANDOFF_PROMPT })
  } catch (error) {
    await update($, handoffStage, () => null)
    $.ui.toast(`promptpacer: handoff failed: ${(error instanceof Error ? error.message : String(error)).slice(0, 140)}`)
  }
}

/** Clears the chat and sends the written handoff into it. Runs from the session's timer, when nothing waits on it. */
export async function finishHandoff($: EngineInterface) {
  await writeHandoff($)
  if (handoffText === undefined || handoffDriving) return
  handoffDriving = true
  const text = handoffText
  handoffText = undefined
  try {
    if (handoffThen === 'copy') {
      // The chat stays: the handoff goes to the clipboard, ready to paste into another chat. Should the clipboard
      // refuse, it goes in the prompt box instead, to cut from there.
      const message = handoffMessage(text, 'continue', handoffFull ? config.handoffSkill : undefined)
      const copied = await $.ui.copy({ text: message }).catch(() => ({ isCopied: false as const }))
      // Under the reply already there, so the next reply takes it away.
      await setHandoffCard($, 'copied', handoffFull, true)
      if (copied.isCopied) $.ui.toast('promptpacer: handoff copied. Paste it into a new chat.')
      else {
        await $.prompt.fill({ text: message, mode: 'replace' })
        $.ui.toast('promptpacer: the clipboard refused, so the handoff is in the prompt box')
      }
      return
    }
    await update($, handoffStage, () => 'clearing')
    await $.command.run({ command: 'clear', args: '' })
    // Under the first reply of the cleared chat, gone with the one after it.
    await setHandoffCard($, 'done', handoffFull)
    await $.prompt.submit({ text: handoffMessage(text, handoffThen, handoffFull ? config.handoffSkill : undefined) })
  } catch (error) {
    await update($, handoffCard, () => null)
    $.ui.toast(`promptpacer: handoff failed: ${(error instanceof Error ? error.message : String(error)).slice(0, 140)}`)
  } finally {
    handoffDriving = false
    await update($, handoffStage, () => null)
  }
}

/** Saves every change in the panel's draft, then closes the panel. Nothing changed applies before this. */
async function saveDraft($: EngineInterface, keepOpen = false) {
  const draft = await read($, settingsDraft)
  const { key, ...rest } = draft
  // The key goes to its file first; the settings then go through the store queue, since each one reloads the plugin.
  if (key?.trim()) await saveJevKey($, key, false)
  const changes: Record<string, string> = {}
  for (const field of Object.keys(SETTING_FIELDS) as (keyof typeof SETTING_FIELDS)[]) {
    const value = rest[field]
    if (value !== undefined) changes[field] = value
  }
  if (key?.trim() && (changes.judge ?? config.judge) !== 'jev') changes.judge = 'jev'
  // Panel open: the draft stays until the save is done, or the panel shows the old value and only then the new one.
  if (!keepOpen) await update($, settingsDraft, () => ({}))
  // VS Code: the panel stays open after Save (the change already applies); Close closes it.
  if (!keepOpen) {
    await update($, settingsOpen, () => false)
    setSettingsPaneAsked(false)
    // A request still waiting in the store (shared by every chat) must not open the panel in another chat after the reload.
    await $.store.set('openSettingsAt', null).catch(() => undefined)
    void closeSettingsPane($)
    // Said by a card above the prompt, not a toast. Kept in the store: each setting written reloads the plugin.
    await $.store.set('settingsSavedAt', await $.clock.now().catch(() => Date.now()))
    // The store is shared by every chat: only the one where it was saved says so.
    await $.store.set('settingsSavedBy', await $.session.id().catch(() => ''))
  }
  $.ui.invalidate('ui.render')
  await $.store.set('setupSave', changes)
  await drainSetupSave($)
  if (keepOpen) {
    await update($, settingsDraft, () => ({}))
    $.ui.invalidate('ui.render')
  }
}

/** You picked an effort (terminal rows): Auto for effort goes off and the requests follow; Enter on /effort moves the app. */
async function pickEffort($: EngineInterface, level: Effort) {
  const t0 = Date.now()
  const inUse = (await read($, model)) ?? (await sessionModel($))
  const t1 = Date.now()
  // Together, so the app redraws once for the click and not once per write.
  await Promise.all([
    update($, isAuto, () => false),
    $.store.set('isAuto', false),
    choose($, { model: inUse, effort: level, why: 'your pick', by: 'manual' }),
  ])
  const t2 = Date.now()
  await typeCommand($, `/effort ${level}`)
  const t3 = Date.now()
  void proof($, `click ${level}: ${t3 - t0} ms (read ${t1 - t0}, state ${t2 - t1}, typed command ${t3 - t2})`)
}

async function choose($: EngineInterface, next: Pick | null) {
  pickCarried = false
  const before = await read($, pick)
  await Promise.all([update($, pick, () => next), $.store.set('pick', next)])
  // A change Auto made is shown as "Low → High" for a moment, so the switch is seen.
  if (next && next.by !== 'manual' && before && before.model !== 'haiku' && before.effort !== next.effort) {
    const change = { from: before.effort, to: next.effort }
    await update($, switched, () => change)
    $.clock.after(SWITCHED_MS, () => void update($, switched, () => null))
  }
}

let lastStatusJson = ''

let handoffTimer: { cancel: () => void } | undefined
// The model this prompt's requests run on when the judge picked a cheaper one than the chat's, else null. The chat's
// own model stays as it is: each request is sent to the cheaper model in turn.step, so the chat model's cache stays warm
// for the next prompt that needs it.
let routed: ModelKey | null = null
/** An alert band on the terminal: title and buttons, the detail on a line of its own, art on the right, and the effort
 * row under it, so effort stays in sight while a band shows. */
async function terminalBand($: EngineInterface, e: RenderInput<'AbovePrompt'>, b: TerminalBand) {
  const { Box, Text } = themedEls($.ui.resolve(e))
  const { rows } = await effortRows($, e, { auto: !b.autoInBar })
  return (
    <Box key={`${b.key}-col`} flexDirection="column">
      <Box key={b.key} flexDirection="row" gap={1} alignItems="center" paddingX={1} backgroundColor={b.bg} borderStyle="round" borderColor={b.edge}>
        <Box flexDirection="column" flexGrow={1} flexShrink={1} minWidth={0}>
          <Box flexDirection="row" gap={1} alignItems="center">
            <Box flexShrink={0}>
              {b.word ? (
                <Box flexDirection="row">
                  <Text color={b.color} bold>{'✦ '}</Text>
                  <Text key={`${b.key}-word`} color={b.word.color} bold>{b.word.text}</Text>
                  <Text color={b.color} bold>{b.word.rest}</Text>
                </Box>
              ) : (
                <Text color={b.color} bold>{`✦ ${b.title}`}</Text>
              )}
            </Box>
            <Box flexGrow={1} />
            {b.buttons}
          </Box>
          <Text dimColor wrap="truncate">{b.detail}</Text>
        </Box>
        {bandArt($, e, b.kind)}
      </Box>
      {rows}
    </Box>
  )
}

/** This install's version, read from its plugin.json at session start: the report page fills it in. */
let ownVersion = ''
/** The session's timers. A reload starts the module over, maybe with no session start (the countdown froze on "Cold"),
 * so the band's first draw starts them too. A session start always starts them: a timer started inside a request may
 * end with it. */
let timersFrom: 'start' | 'draw' | null = null
function startTimers($: EngineInterface, from: 'start' | 'draw') {
  if (timersFrom === 'start' || (timersFrom === 'draw' && from === 'draw')) return
  timersFrom = from
  $.clock.every(UPDATE_CHECK_MS, () => void checkUpdate($).catch(() => undefined))
  // The cache countdown's clock. A timer started inside a request ends with that request, so it lives here.
  $.clock.every(CACHE_TICK_MS, () => void showCache($).catch(() => undefined))
  $.clock.every(CACHE_TICK_MS, () => void checkSwamp($).catch(() => undefined))
  // Read the usage at once too, so the context ring is there from the start rather than a tick later.
  void checkSwamp($).then(() => $.ui.invalidate('ui.render')).catch(() => undefined)
  // A written handoff is cleared and resent from here: a hook the turn waits on may not run commands.
  handoffTimer?.cancel()
  handoffTimer = $.clock.every(HANDOFF_POLL_MS, () => {
    void agentWaits($).catch(() => undefined)
    if (redrawsOwed > 0) {
      // Drawn since the ask: the band is up to date, so a redraw would only restart its animations.
      if (lastRenderAt > redrawAskedAt + REDRAW_SETTLE_MS) redrawsOwed = 0
      else {
        redrawsOwed--
        $.ui.invalidate('ui.render')
      }
    }
    // Right after a start the app may not have the usage yet: ask each second until it has, so the ring shows.
    if (!lastContext || !lastContext.window) void checkSwamp($).then(() => lastContext?.window && $.ui.invalidate('ui.render')).catch(() => undefined)
    // The dashboard's countdown ticks inside its own image; the band is redrawn once a minute to start the next one.
    if (cacheExpires > 0 && !config.hide.includes('timer'))
      void $.clock.now().then(now => {
        const minute = Math.floor((cacheExpires - now) / 60_000)
        if (now < cacheExpires + HANDOFF_POLL_MS && minute !== clockMinute) {
          clockMinute = minute
          $.ui.invalidate('ui.render')
        }
      })
    void writeRenderLog($).catch(() => undefined)
    void finishHandoff($).catch(() => undefined)
  })
}

// /reload-plugins loads the module again without a session start, so the band's first draw runs afterLoad too.
let loadChecked = false
/** Once per load: "Updated" when this load is the version the card installed, then a look for a newer one. */
async function afterLoad($: EngineInterface) {
  if (loadChecked) return
  loadChecked = true
  // A reload has no session start, so this load reads its own version here too.
  ownVersion = (await installedVersion($)) ?? ownVersion
  startTimers($, 'draw')
  const updatedTo = (await $.store.get('updatedTo').catch(() => null)) as { version: string; note: string; at: number } | null
  // A "Loading it…" left by the copy before this load is over either way.
  await update($, updateCard, c => (c && c.detail === UPDATE_LOADING ? { ...c, detail: 'Installed. Open a new chat to load it.' } : c))
  if (updatedTo) {
    await $.store.set('updatedTo', null)
    // The reload brought back older code (the chat's folder was not refreshed): the old code's timer died with the
    // reload, so the card would say "Loading it…" for good. Say what to do instead.
    const loaded = (await installedVersion($)) === updatedTo.version
    await update($, updateCard, () => ({ stage: 'done', version: updatedTo.version, note: updatedTo.note, at: Date.now(), ...(loaded ? {} : { detail: 'Installed. Open a new chat to load it.' }) }))
  }
  await checkUpdate($)
}
// Handoff is calm until Haiku says a fresh chat would suit now (handoffAdvice); then it is the white box with a glow.
// What the band last read from handoffAdvice, so the drawing helpers need no await.
let adviceNow: string | null = null
// "Always" (the Handoff button setting) keeps the slot as Handoff, calm in a grey box, and loud only once advised.
const handoffLevel = () => (adviceNow ? HANDOFF_ADVICE_LEVEL : config.handoffButton === 'always' ? HANDOFF_BOX_AT : 0)
const handoffLoud = () => adviceNow !== null
const handoffSlot = () => handoffLoud() || config.handoffButton === 'always'
/** The track and the knob under `kind`; `slideMs` slides the knob over from the other half, for the redraw right
 * after a click only (every redraw replays an image's animation). */
export function kindSwitchSvg(kind: 'quick' | 'full', slideMs: number | null = null): string {
  const half = KIND_W / 2
  const at = (k: 'quick' | 'full') => (k === 'full' ? half + 0.5 : 2)
  const slide = slideMs !== null && slideMs < KIND_SLIDE_DELAY_MS + KIND_SLIDE_MS
  // It starts a beat after the click: the click redraws the whole bar, its large art included, and a slide in those
  // same frames stuttered. SMIL, not CSS: it moves the knob's own x, held at the old side until it begins.
  const from = at(kind === 'full' ? 'quick' : 'full')
  const begin = slideMs === null ? 0 : KIND_SLIDE_DELAY_MS - slideMs
  const move = slide
    ? `<animate attributeName="x" from="${from}" to="${at(kind)}" begin="${(begin / 1000).toFixed(3)}s" dur="${KIND_SLIDE_MS / 1000}s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".3 .7 .2 1"/>`
    : ''
  // The track is the app's Select (white at 5%, a 1 px inset edge of white at 10%, 6 px corners), so the row reads as
  // one set; the knob sits 2 px inside it.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${KIND_W}" height="${KIND_H}" viewBox="0 0 ${KIND_W} ${KIND_H}"><rect x=".5" y=".5" width="${KIND_W - 1}" height="${KIND_H - 1}" rx="5.5" fill="#ffffff" fill-opacity=".05" stroke="#ffffff" stroke-opacity=".1"/><rect x="${slide ? from : at(kind)}" y="2" width="${half - 2.5}" height="${KIND_H - 4}" rx="4" data-keep="1" fill="#ececf0">${move}</rect>${slide ? `<!--${kindFlipAt}-->` : ''}</svg>`
}
// When the handoff bar's Quick | Full last changed, for the knob's slide. Stamped into the slide's image too: going
// back and forth drew the same image twice, and the app reused it without playing the slide again.
let kindFlipAt = 0
// The glow's clock is read as late as the draw allows, and set ahead by how long the rest of a draw takes (measured,
// smoothed): a fade placed where it was when the draw began showed up that much behind, a little brighter at every
// redraw, which read as lag and as a second glow.
let glowReadAt: number | null = null
// When the bar last saw Auto off or on, when Auto came on (for the edge glow), and when it last changed (for the slide).
let autoSeen: boolean | undefined
let autoOnAt = -Infinity
let autoFlipAt = 0
let helpersFlipAt = 0

/** The dashboard: what promptpacer is doing, and Auto, Handoff and settings. The slot above the prompt at rest. */
async function dashboardBand($: EngineInterface, e: RenderInput<'AbovePrompt'>) {
  const els = surfaceEls($, e)
  const { Box, Text, Button } = els
  const v = await snap($)
  adviceNow = (await read($, handoffAdvice)) ?? null
  // A compaction or a new chat empties the context, so advice from before it no longer holds.
  if (adviceNow !== null && lastContext && lastContext.percent < HANDOFF_CHECK_FROM) {
    adviceNow = null
    await update($, handoffAdvice, () => null)
  }
  await introShows($, 'dash')
  // The first draw since another band stood here.
  const entering = introFresh
  introFresh = false
  const nowMs = await $.clock.now()
  if (autoSeen !== undefined && autoSeen !== v.auto) {
    autoFlipAt = nowMs
    // No redraw to end the slide or the glow: both finish inside their images (the glow fades to nothing), and every
    // redraw rebuilds the buttons under a resting pointer, which flickers their hover.
    autoOnAt = nowMs
  }
  autoSeen = v.auto
  const effortNow = effortOf(v, v.modelNow ?? (await sessionModel($)))
  const by = v.current?.by
  const reason = v.current
    ? `${by === 'manual' || by === 'named' ? 'You' : by === 'jev' ? 'Jev' : 'Haiku'}: ${v.current.why}`
    : v.auto
      ? 'Auto picks the effort at the next prompt'
      : 'You pick the effort'
  // Desktop draws the cache after the context ring, grey, with a hover that explains both; the terminal says it inline.
  const drawn = e.surface !== 'terminal' && 'Svg' in els
  // A cold cache is the cold band's to say; the resting bar shows the countdown only while there is one.
  const cacheShown = config.hide.includes('timer') || (v.cacheNow !== null && v.cacheNow <= 0) ? null : v.cacheNow
  const { head, what, rest: restBase, detail } = dashboardLines({
    auto: v.auto,
    paused: Boolean(v.pausedNow),
    judging: Boolean(v.judging),
    effort: effortNow,
    cacheNow: drawn ? null : cacheShown,
    // Desktop draws the context as a ring and a figure (as the swamp band does); the terminal says it in words.
    // VS Code draws no ring either: the context goes in words, as in the terminal.
    contextPercent: (e.surface === 'terminal' || e.surface === 'vscode') && lastContext && lastContext.window ? lastContext.percent : null,
    // A prompt on a cheaper model names it in the judge's line ("On Sonnet · Haiku: a small fix"), not beside the effort word.
    reason: adviceNow ? `Handoff would suit: ${adviceNow}` : config.hide.includes('reason') ? '' : reason,
    // The last reply's cost is left out of the bar: it was noise there. lastTurn still records it.
    last: null,
  })
  // VS Code: cache and context as an icon before the number.
  const vsContext = lastContext && lastContext.window ? Math.round(lastContext.percent) : null
  // Narrow column: something goes only when the line no longer fits beside the buttons. The model goes first, then the
  // cache, then the context; nothing wraps. VS Code's font is proportional: a letter takes about 0.75 of a
  // bodyColumns column (measured from a screenshot, 2026-12-15); the 3 buttons take about 13 columns.
  const vsCols = typeof e.props.bodyColumns === 'number' ? e.props.bodyColumns : 999
  const vsModel = MODELS.find(m => m.key === (routed ?? v.modelNow))?.label ?? ''
  const vsCache = cacheShown === null ? null : cacheLabel(cacheShown)
  const vsFits = (model: boolean, cache: boolean, ctx: boolean) =>
    Math.ceil(0.75 * (2 + what.length + (model && vsModel ? 3 + vsModel.length : 0) + (cache && vsCache ? 5 + vsCache.length : 0)
      + (ctx && vsContext !== null ? 6 + String(vsContext).length : 0))) + 13 + 2 <= vsCols
  const vsShow = vsFits(true, true, true) ? [true, true, true] : vsFits(false, true, true) ? [false, true, true]
    : vsFits(false, false, true) ? [false, false, true] : [false, false, false]
  const vsParts = ([vsCache === null || !vsShow[1] ? null : ['⧗', vsCache], vsContext === null || !vsShow[2] ? null : ['▦', `${vsContext}%`]].filter(Boolean)) as [string, string][]
  const rest = e.surface === 'vscode' ? vsParts.map(([icon, value]) => ` · ${icon} ${value}`).join('') : restBase
  const toggleSettings = async () => {
    if (await read($, settingsOpen)) {
      // The pane was closed with its own cross: the next press shows it again instead of closing nothing.
      if (e.surface === 'vscode' && !(await $.ui.panes()).some(pane => pane.id === SETTINGS_PANE)) {
        setSettingsPaneAsked(false)
        $.ui.invalidate('ui.render')
        return
      }
      await update($, settingsDraft, () => ({}))
      await update($, settingsOpen, () => false)
      setSettingsPaneAsked(false)
      void closeSettingsPane($)
      $.ui.invalidate('ui.render')
    } else await openPluginSettings($)
  }
  const buttons = [
    // Auto sits in the bar on both: in the terminal the effort row under the band drops its own (autoInBar), since
    // there it was cut off at the window's foot. The hotkey only in the terminal; the app draws it faint on grey.
    e.surface === 'terminal' ? (
      <Button key="dash-auto" hotkey="a" variant={v.auto ? 'primary' : undefined} label={v.auto ? 'Auto on' : 'Auto off'} onPress={() => toggleAutoEffort($)} />
    ) : (
      e.surface === 'vscode' ? (
        // VS Code: plain, for the same narrow outline as ⚙.
        config.btnAuto === 'off' ? null : <Box key="dash-auto-box" width={4} flexShrink={0} justifyContent="center" alignItems="center"><Button key="dash-auto" plain dimColor={!v.auto} label={"⚡\uFE0E"} onPress={() => toggleAutoEffort($)} /></Box>
      ) : (
        <Button key="dash-auto" variant="secondary" dimColor={!v.auto} label={v.auto ? 'Auto on' : 'Auto off'} onPress={() => toggleAutoEffort($)} />
      )
    ),
    // Once the slot is Handoff (advised, or the setting says always), Compact stays beside it as quiet text, so both are
    // a press away. Desktop only, where there is room for it; the terminal compacts in one press from its own rows.
    ...(e.surface !== 'terminal' && 'Svg' in els && !config.hide.includes('handoff') && handoffSlot() && (typeof e.props.bodyColumns !== 'number' || e.props.bodyColumns >= COMPACT_BUTTON_MIN_COLUMNS)
      ? [<Button key="dash-compact" plain dimColor label="Compact" onPress={() => openCompact($, e)} />]
      : []),
    ...(config.hide.includes('handoff')
      ? []
      : [
          // One button in one place: Compact until Haiku says a fresh chat would suit, then Handoff, loud. Pressing it opens
          // the matching card, which can switch to the other. Desktop draws it: no box on a fresh chat, then a
          // step a percent of context to a white box at HANDOFF_FULL_AT (handoffLook), the label as Text over the box and
          // a blank button over both to take the click. The terminal keeps the plain buttons: grey, white from
          // HANDOFF_LOUD_AT.
          'Svg' in els && e.surface !== 'terminal' ? (
            <Box key="dash-handoff-wrap" flexShrink={0} flexDirection="row">
              {/* No glow while a reply runs: the band redraws then, and each redraw restarted the glow, so it flickered. */}
              {HANDOFF_GLOW && handoffLoud() && !e.props.isWorking ? (
                <Box key="dash-glow" position="absolute" top={0} bottom={0} left={-2} right={-2} alignItems="center" justifyContent="center">
                  {els.Svg && <els.Svg source={handoffGlowSvg(handoffGlowStep(handoffLevel()), nowMs)} alt="handoff glow" width={GLOW_W} height={GLOW_H} />}
                </Box>
              ) : null}
              {/* The H key, once Handoff is loud: on a button of its own, clipped away, since a blank button with a
                  hotkey draws its letter over the label. */}
              {handoffLoud() ? (
                <Box key="dash-handoff-key" width={0} height={1} overflow="hidden">
                  <Button key="dash-handoff-h" plain hotkey="h" label="Handoff" onPress={() => openHandoffBar($)} />
                </Box>
              ) : null}
              {/* Its width is a spacer in the flow, not the image: the app can lay an image out at no width, and the
                  label (centred over it) then ran into Auto. */}
              <Box key="dash-handoff-box" flexShrink={0} flexDirection="row" alignItems="center">
                <Box width={9} height={1} flexShrink={0} />
                <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
                  {els.Svg && <els.Svg source={handoffPillSvg(handoffLevel())} alt="Handoff box" width={HANDOFF_PILL_W} height={HANDOFF_PILL_H} />}
                </Box>
                {/* Its hover: a lighter pill shown over the box, not the app's ghost fill, which is sized to the blank
                    label and sat off the drawn box. */}
                <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center"
                  display="none" hover={{ scope: 'handoff', display: 'flex' }}>
                  {els.Svg && <els.Svg source={handoffPillSvg(handoffLevel(), true)} alt="Handoff box" width={HANDOFF_PILL_W} height={HANDOFF_PILL_H} />}
                </Box>
                <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
                  <Text color={handoffLook(handoffLevel()).label} hover={{ scope: 'handoff', color: handoffLook(handoffLevel(), true).label }}>{handoffSlot() ? 'Handoff' : 'Compact'}</Text>
                </Box>
                <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
                  <Button key="dash-handoff" plain label={' '.repeat(14)} hover={{ scope: 'handoff', backgroundColor: '#00000000' }} onPress={() => (handoffSlot() ? openHandoffBar($) : openCompact($, e))} />
                </Box>
              </Box>
            </Box>
          ) : e.surface === 'vscode' ? (
            // VS Code: Compact always at hand; Handoff only when Haiku advises it, or the setting says always.
            <Box key="dash-handoff-wrap" flexShrink={0} flexDirection="row" gap={1}>
              {config.btnCompact === 'off' ? null : <Box key="dash-compact-box" width={4} flexShrink={0} justifyContent="center" alignItems="center"><Button key="dash-compact" plain dimColor={vsContext === null || vsContext < 50} label="⭳" onPress={() => openCompact($, e)} /></Box>}
              {handoffSlot() ? <Button key="dash-handoff" variant={handoffLoud() ? 'primary' : 'secondary'} label="Handoff" onPress={() => openHandoffBar($)} /> : null}
            </Box>
          ) : handoffLoud() ? (
            <Button key="dash-handoff" variant="primary" hotkey="h" label="Handoff" onPress={() => openHandoffBar($)} />
          ) : (
            <Button key="dash-handoff" variant="secondary" label="Handoff" onPress={() => openHandoffBar($)} />
          ),
        ]),
    // The terminal says it in a word; the desktop draws an icon, with this button laid blank over it to take the click.
    // No-break spaces, not braille blanks: some fonts draw U+2800 as a dot.
    e.surface === 'vscode' ? (config.btnSettings === 'off' ? null : <Box key="dash-settings-box" width={4} flexShrink={0} justifyContent="center" alignItems="center"><Button key="dash-settings" plain label="⚙" onPress={toggleSettings} /></Box>) : <Button key="dash-settings" plain label={'Svg' in els && e.surface !== 'terminal' ? '   ' : 'Settings'} onPress={toggleSettings} />,
  ].filter(Boolean)
  // The terminal flashes the effort word as the desktop does: violet on a change, fading back to white.
  if (e.surface === 'terminal')
    return terminalBand($, e, { key: 'dash', kind: 'calm', color: DASH_TEXT, bg: DASH_BG, edge: DASH_EDGE, title: head.replace(/^✦ /, ''), detail, buttons, autoInBar: true,
      word: { text: what, color: await effortFlash($, what, Boolean(v.judging), entering), rest } })
  const Svg = 'Svg' in els ? els.Svg : undefined
  const wordColor = await effortFlash($, what, Boolean(v.judging), entering)
  glowReadAt = Date.now()
  const glowNow = (await $.clock.now().catch(() => nowMs)) + drawLead
  const glowSource = Svg ? judgeGlowAt(judgeStartedAt, judgeEndedAt, glowNow) : null
  if (glowSource && judgeEndedAt !== null) renderLog.push(`${new Date().toISOString()} ${loadedSession} glow: fade drawn at +${Math.round(glowNow - Math.max(judgeEndedAt, judgeStartedAt + JUDGE_RISE_MS))} ms, lead ${Math.round(drawLead)} ms, ${Math.round(glowNow - drawLead - nowMs)} ms after the draw began`)
  // VS Code: a line of its own, like a terminal statusline. Effort with the level's arrow and colour, model, cache,
  // 🧠 context and tokens, and the usage windows. Nothing disappears in a narrow column: the pieces wrap
  // (flexWrap) only when there is really no room, and the buttons stay on the right.
  if (e.surface === 'vscode') {
    const compact = config.mainMode === 'compact'
    // Auto off is Chat's effort: the arrow and the model are the ones Claude Code has on now, under a dim ✦.
    const lvl = (!v.judging || compact) && effortNow ? VS_EFFORT[effortNow] : null
    const shownModel = !v.judging || compact ? MODELS.find(m => m.key === (routed ?? v.modelNow)) : undefined
    // Detailed names the version too ("Opus 5.5"), read from the model the chat is on; Compact keeps the bare name.
    const version = shownModel && !compact ? (routed ? shownModel.id : await $.session.model()).match(/-(\d{1,2})-(\d{1,2})(?!\d)/) : null
    const model = shownModel && (compact ? shownModel.label : version ? `${shownModel.label} ${version[1]}.${version[2]}` : shownModel.long)
    // The separator inside a group, and the frame around each group, as the Look tab sets them.
    const SEP_CHARS: Record<string, string> = { bar: '|', thickbar: '┃', double: '‖', tdots: '⁞', dashed: '┆', slashes: '⫼', slash: '/', bigdot: '•' }
    // Narrow: the line wraps, and a separator would end up at the end of a line, so the items are only spaced.
    const narrowLine = vsCols < 70
    const sepText = config.sep === 'none' || narrowLine ? '  ' : ` ${SEP_CHARS[config.sep] ?? '·'} `
    const sepColor = isLight() ? undefined : '#ffffff'
    const [frameO, frameC] = ({ none: ['', ''], square: ['[', ']'], angle: ['⟨', '⟩'], dangle: ['⟪', '⟫'], tort: ['⦗', '⦘'], round2: ['⟮', '⟯'] } as Record<string, string[]>)[config.frame] ?? ['', '']
    // Box frames are a real border round the group, not characters: the surface draws it.
    // Border is the card's own line (round, dim): a shade darker than the grey of the Box ones.
    const boxStyle = config.frame === 'border' ? 'round' : config.frame.startsWith('box') ? config.frame.slice(3) : null
    const boxProps = boxStyle ? { borderStyle: boxStyle, borderColor: config.frame === 'border' ? mixHex(DASH_EDGE, DASH_DIM, 0.35) : DASH_DIM, paddingX: 1 } : {}
    // Between the groups of the line: two spaces, or a dot, bar or slash.
    const groupSepChar = SEP_CHARS[config.groupSep] ?? '·'
    // The separator goes before a chip only when a chip with something in it came before.
    const chip = (k: string, _first: boolean, kids: RenderChildren[]) => ({ k, kids })
    // The separator trails its item, so when the line wraps it ends the line and never leads the next one.
    const chips = (list: { k: string; kids: RenderChildren[] }[]) => {
      const shown = list.filter(c => c.kids.some(Boolean))
      return shown.map((c, i) => (
        <Box key={`vs-${c.k}`} flexShrink={0} flexDirection="row">
          {c.kids}
          {i < shown.length - 1 ? <Text key={`vs-sep-${c.k}`} color={DASH_DIM} bold={config.sep === 'thickbar'}>{sepText}</Text> : null}
        </Box>
      ))
    }
    // A group of the line inside the frame: [ level · model · cache · context · tokens ]  [ usage ]  [ folder branch status ].
    const bracket = (k: string, kids: RenderChildren) => boxStyle ? [<Box key={`vs-bx-${k}`} flexDirection="row" {...boxProps}>{kids}</Box>] : frameO ? [<Text key={`vs-br-${k}-o`} color={DASH_DIM}>{`${frameO} `}</Text>, kids, <Text key={`vs-br-${k}-c`} color={DASH_DIM}>{` ${frameC}`}</Text>] : [kids]
    // Compact: "✦ Auto · 🞸 Opus 5.5 ...". Detailed: the level word, as "✦ Low · 🞸 Haiku", and a second line with the usage windows.
    const where = config.whereMode !== 'hidden' ? readWhere($, config.whereGit === 'on') : null
    const whereShown = where && (config.whereName === 'on' || (config.whereBranch === 'on' && where.branch) || (config.whereGit === 'on' && where.git))
    const whereById: Record<string, RenderChildren> = {}
    if (where && config.whereName === 'on') whereById.name = [<Text key="vs-where-i" color="#e5b64a">{'📁 '}</Text>, <Text key="vs-where-n" color={DASH_TEXT} bold>{where.name}</Text>]
    if (where && config.whereBranch === 'on' && where.branch) whereById.branch = [<Text key="vs-where-bi" color={DONE_ACCENT}>{'🌿 '}</Text>, <Text key="vs-where-b" color={DASH_TEXT}>{where.branch}</Text>]
    if (where && config.whereGit === 'on' && where.git) {
      const counts = ([['✎', where.git.changed, YELLOW], ['?', where.git.untracked, DASH_DIM], ['↑', where.git.ahead, DONE_ACCENT], ['↓', where.git.behind, '#5fafff'], ['✕', where.git.conflicts, RED]] as const).filter(([, n]) => n > 0)
      if (counts.length) whereById.git = counts.map(([ic, n, col], i) => <Text key={`vs-git-${ic}`} color={col}>{`${i ? '  ' : ''}${ic}${n}`}</Text>)
    }
    const whereParts = config.whereOrder.split(',').flatMap(id => (whereById[id] ? [whereById[id]] : []))
    const whereEl = whereShown ? (
      <Box key="vs-where" flexShrink={0} flexDirection="row" {...boxProps}>
        {frameO ? <Text key="vs-where-o" color={DASH_DIM}>{`${frameO} `}</Text> : null}
        {whereParts.flatMap((part, i) => (i ? [<Text key={`vs-where-gap-${i}`}>{'  '}</Text>, part] : [part]))}
        {frameO ? <Text key="vs-where-c" color={DASH_DIM}>{` ${frameC}`}</Text> : null}
      </Box>
    ) : null
    // Compact says no word and draws no ✦; the model carries the effort's colour.
    const quietHead = compact && !v.judging
    const modelColor = compact && lvl ? await compactFade($, `${model}|${effortNow}`, lvl.color, Boolean(v.judging), entering) : DASH_TEXT
    // Detailed: the effort word starts white and eases to its own colour (no violet glow, that is the dashboard's).
    const levelColor = !compact && lvl ? await compactFade($, `level|${what}`, lvl.color, Boolean(v.judging), entering) : null
    const head = v.auto || v.judging ? what : effortNow ? EFFORT_LABELS[effortNow] : "Chat's"
    const top: { k: string; kids: RenderChildren[] }[] = [chip('level', true, [
      compact ? null : <Text key="vs-level-icon" color={v.auto ? accent() : DASH_DIM} bold>{'✦ '}</Text>,
      compact ? null : <Text key="vs-level" color={levelColor ?? (wordColor === DASH_TEXT && lvl ? lvl.color : wordColor)} bold>{head}</Text>,
    ])]
    if (model) top.push(chip('model', compact, [
      compact && v.judging ? <Text key="vs-level-icon" color={accent()} bold>{'✦ '}</Text> : null,
      compact ? null : <Text key="vs-model-icon" color={CLAUDE_COLOR} bold>{'🞸 '}</Text>,
      <Text key="vs-model" color={modelColor} bold>{model}</Text>,
      lvl && compact ? <Text key="vs-model-arrow" color={modelColor} bold>{` ${lvl.icon}`}</Text> : null,
    ]))
    const ctxById: Record<string, { k: string; kids: RenderChildren[] }> = {}
    const ctxFull = config.ctxMode === 'detailed'
    if (vsCache !== null && !config.hide.includes('timer')) ctxById.time = chip('cache', false, [
      <Text key="vs-cache-icon" color={cacheColor(cacheShown ?? 0) ?? DONE_ACCENT} bold>{'⏳ '}</Text>,
      <Text key="vs-cache" color={DASH_TEXT} bold>{vsCache}</Text>,
    ])
    if (ctxFull && config.showCost === 'on' && lastCost !== null) ctxById.cost = chip('cost', false, [
      <Text key="vs-cost-i" color="#e5b64a" bold>{'💰 '}</Text>,
      <Text key="vs-cost" color={DASH_TEXT} bold>{`$${lastCost.toFixed(2)}`}</Text>,
    ])
    if (ctxFull && config.showLines === 'on') ctxById.lines = chip('lines', false, [
      <Text key="vs-lines-a" color={DONE_ACCENT} bold>{`+${sessionLines.added}`}</Text>,
      <Text key="vs-lines-r" color={RED} bold>{` -${sessionLines.removed}`}</Text>,
    ])
    if (vsContext !== null && lastContext && config.ctxPct === 'on') ctxById.pct = chip('ctx', false, [
      <Text key="vs-ctx" color={vsContext >= config.swampAt ? RED : vsContext >= 50 ? YELLOW : DONE_ACCENT} bold>{`🧠 ${vsContext}%`}</Text>,
    ])
    if (vsContext !== null && lastContext && ctxFull && config.ctxTokens === 'on') ctxById.tokens = chip('tokens', false, [
      <Text key="vs-tokens-icon" color="#d4af37" bold>{'🞚 '}</Text>,
      <Text key="vs-tokens" color={DASH_DIM}>{tokens(lastContext.tokens)}</Text>,
    ])
    const ctxChips = config.ctxOrder.split(',').flatMap(id => (ctxById[id] ? [ctxById[id]!] : []))
    // The usage windows as the status bar shows them: "◷ 2% ↻ 4h 28m" for 5 h and "▦ 28% ↻ 5d 4h" for 7 d.
    const untilReset = (at?: string) => {
      if (!at) return ''
      const m = Math.max(0, Math.round((new Date(at).getTime() - nowMs) / 60000))
      const d = Math.floor(m / 24 / 60), hr = Math.floor(m / 60) % 24
      return ` ↻ ${d >= 1 ? `${d}d ${hr}h` : m >= 60 ? `${hr}h ${m % 60}m` : `${m}m`}`
    }
    // Each window: a coloured mark, the share used (green, yellow, red as it fills) and the reset in the window's colour.
    const ucompact = config.useMode === 'compact'
    const useKinds = config.useOrder.split(',').map(id => (id === 'five' ? 'five_hour' : 'seven_day')).filter(k => lastRates.some(x => x.kind === k) && (k === 'five_hour' ? config.use5h : config.use7d) === 'on')
    const detail = (config.useMode === 'hidden' ? [] : (config.useOrder.split(',').map(id => (id === 'five' ? ['five_hour', '🕚', '#5fafff'] : ['seven_day', '📅', '#b79cff'])) as unknown as readonly (readonly ['five_hour' | 'seven_day', string, string])[])).flatMap(([kind, icon, tint]) => {
      const r = lastRates.find(x => x.kind === kind)
      if (!r || (kind === 'five_hour' ? config.use5h : config.use7d) === 'off') return []
      const pct = Math.round(r.percentUsed)
      // A 10-cell bar of full blocks █ (a cell is 10%); the cell being filled takes a shade between the track and the fill for each 2.5%.
      const steps = Math.round(Math.min(100, Math.max(0, r.percentUsed)) / 2.5)
      const fill = pct >= 90 ? RED : pct >= 70 ? YELLOW : DONE_ACCENT
      const track = isLight() ? '#d0d0d8' : '#3a3a44'
      return [
        <Box key={`rate-${kind}`} flexShrink={0} flexDirection="row">
          <Text key={`rate-${kind}-i`} color={tint}>{`${icon} `}</Text>
          {ucompact || config.useBar === 'off' ? null : <Text key={`rate-${kind}-bar`}><Text color={fill}>{'█'.repeat(Math.floor(steps / 4))}</Text>{steps % 4 ? <Text color={mixHex(track, fill, (steps % 4) / 4)}>█</Text> : null}<Text color={track}>{'█'.repeat(10 - Math.floor(steps / 4) - (steps % 4 ? 1 : 0))}</Text>{' '}</Text>}
          {config.usePct === 'off' ? null : <Text key={`rate-${kind}-p`} bold color={pct >= 90 ? RED : pct >= 70 ? YELLOW : DONE_ACCENT}>{`${pct}%`}</Text>}
          {ucompact || config.useReset === 'off' ? null : <Text key={`rate-${kind}-r`} color="#5fafff">{untilReset(r.resetsAt)}</Text>}
          {kind !== useKinds[useKinds.length - 1] ? <Text key={`rate-${kind}-dot`} color={DASH_DIM} bold={config.sep === 'thickbar'}>{sepText}</Text> : null}
        </Box>,
      ]
    })
    // The usage in a file, for the extension that shows it in VS Code's status bar. Only what it reads: the cache
    // countdown in it rewrote the file every tick in every chat.
    const status = JSON.stringify({
      rates: lastRates.filter(x => x.kind === 'five_hour' || x.kind === 'seven_day'), showUsage: config.statusUsage === 'on',
    })
    if (status !== lastStatusJson) {
      lastStatusJson = status
      const home = (await envUserProfile($)) ?? (await envHome($))
      // One file for every chat, so the newest write wins: `session` and `at` let a reader tell the chats apart.
      const stamped = `${status.slice(0, -1)},"session":${JSON.stringify(loadedSession)},"at":${Date.now()}}`
      if (home) void $.fs.write(`${home}/.claude/promptpacer-status.json`, stamped).catch(() => undefined)
    }
    // The groups in the order they join: a group set to join takes the frame of the one before it (the last one shown).
    const kidsOf: Record<string, RenderChildren[]> = {
      main: config.mainMode === 'hidden' ? [] : chips(top),
      ctx: config.ctxMode === 'hidden' ? [] : chips(ctxChips),
      use: detail,
      where: whereShown ? whereParts.flatMap((part, i) => (i ? [<Text key={`vs-where-gap-${i}`}>{'  '}</Text>, part] : [part])) : [],
    }
    const lineOf: Record<string, LineBreak> = { main: config.mainLine, ctx: config.ctxLine, use: config.useLine, where: config.whereLine }
    const joinOf: Record<string, boolean> = { main: false, ctx: config.ctxJoin === 'on', use: config.useJoin === 'on', where: config.whereJoin === 'on' }
    const hosts: { g: string; kids: RenderChildren[] }[] = []
    for (const g of config.groupOrder.split(',')) {
      const kids = kidsOf[g]!
      if (!kids.some(Boolean)) continue
      const last = hosts[hosts.length - 1]
      if (joinOf[g] && last) last.kids = [...last.kids, <Text key={`vs-join-${g}`} color={DASH_DIM} bold={config.sep === 'thickbar'}>{sepText}</Text>, ...kids]
      else hosts.push({ g, kids })
    }
    // The groups in their order: each on the line of the one before, or starting a new line. The first shown starts line 1.
    const lines: RenderChildren[][] = []
    for (const host of hosts) {
      const el = <Box key={`dash-g-${host.g}`} flexDirection="row" flexWrap="wrap">{bracket(host.g, host.kids)}</Box>
      if (!lines.length || lineOf[host.g] === 'new') lines.push([el])
      else lines[lines.length - 1]!.push(el)
    }
    return (
    // The (transparent) border stays: in VS Code plain buttons get an outline only inside a Box with a border; without it
      // they turn into underlined text. No marginTop: it opened a gap above the line.
      <Box key="dash" flexDirection="row" alignItems="center" paddingX={0} backgroundColor="#00000000" borderStyle="round" borderColor="#00000000">
        <Box key="dash-words" flexDirection="column" gap={0.22} flexGrow={1} flexShrink={1} minWidth={0}>
          {lines.map((items, L) => {
            return (
              <Box key={`dash-line-${L}`} flexDirection="row" flexWrap="wrap" rowGap={0.22} alignSelf="flex-start">
                {boxStyle ? items.map((g, i) => <Box key={`vs-gb-${L}-${i}`} marginRight={i < items.length - 1 ? 1 : 0}>{g}</Box>) : items.flatMap((g, i) => i < items.length - 1 ? [g, <Text key={`vs-gap-${L}-${i}`} color={sepColor} bold={config.groupSep === 'thickbar'}>{config.groupSep === 'space' || narrowLine ? '  ' : ` ${groupSepChar} `}</Text>] : [g])}
              </Box>
            )
          })}
        </Box>
        <Box key="dash-actions" flexShrink={0} flexDirection="row" gap={1} alignItems="center" marginLeft={1}>{buttons}</Box>
      </Box>
    )
  }
  return (
    <Box key="dash" position="relative" flexDirection="row" alignItems="center" paddingX={1} overflow="hidden"
      backgroundColor={DASH_BG} borderStyle="round" borderColor={DASH_EDGE}>
      {Svg ? (
        // Auto off: the art goes, so the bar reads as resting, not working.
        v.auto ? (
          <Box key="dash-art" position="absolute" top={-1} right={0} bottom={-1}>
            <Svg source={DASH_SVG} alt="promptpacer" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />
          </Box>
        ) : null
      ) : null}
      {Svg && v.auto && nowMs - autoOnAt < AUTO_GLOW_MS && renderLog.push(`glow ${v.auto ? 'on' : 'off'} at ${nowMs - autoOnAt} ms`) ? (
        <Box key="dash-auto-glow" position="absolute" top={0} left={0} right={0} bottom={0}>
          <Svg source={inPhase(autoGlowSvg(v.auto), nowMs - autoOnAt)} alt="auto glow" width={AUTO_GLOW_W} height={AUTO_GLOW_H} />
        </Box>
      ) : null}
      {/* The judge decides: the violet rim lights up, holds, and fades from full once the verdict is in. */}
      {Svg && glowSource ? (
        <Box key="dash-judge-glow" position="absolute" top={0} left={0} right={0} bottom={0}>
          <Svg source={glowSource} alt="deciding glow" width={AUTO_GLOW_W} height={AUTO_GLOW_H} />
        </Box>
      ) : null}
      {/* One row: the effort word, the context ring, the cache, then the reason and the last reply, dim. The word never shrinks;
          when room runs out the reason goes first (it shrinks a hundred times faster), then the cache, and the row clips
          rather than run under the buttons. Siblings, not nested: a shrunk parent let the word spill under the ring. */}
      <Box key="dash-words" position="relative" flexDirection="row" flexGrow={1} flexShrink={1} minWidth={0} overflow="hidden">
        <Box flexShrink={0} flexDirection="row">
          {Svg ? (
            // The mark, as it is, where the ✦ stood; faded while Auto is off.
            <Box key="dash-mark" flexShrink={0} marginRight={1} alignItems="center">
              <Svg source={v.auto ? MARK_SVG : DASH_MARK_OFF} alt="promptpacer" width={DASH_MARK_SIZE} height={DASH_MARK_SIZE} />
            </Box>
          ) : <Text color={v.auto ? accent() : DASH_DIM} bold>✦ </Text>}
          {/* A new effort shows in violet, then white (effortFlash): plain text in the app's font. An animated image of the
              word looked cheap: another font, a late start and a jump back to the text. */}
          <Text key="dash-level" color={wordColor} bold>{v.judging && Svg ? 'Deciding' : what}</Text>
          {/* The model this prompt runs on, dim, after the effort: the judge's routing to a cheaper model shows as it happens. */}
          {!v.judging && v.auto && MODELS.find(m => m.key === (routed ?? v.modelNow)) ? (
            <Text key="dash-model" color={DASH_DIM}>{` · ${MODELS.find(m => m.key === (routed ?? v.modelNow))!.label}`}</Text>
          ) : null}
          {/* While the judge decides: the progress bar's thinking dots, as a plain image (its CSS still runs, and a
              redraw does not restart it the way an interactive frame does). */}
          {v.judging && Svg ? (
            <Box key="dash-thinking" flexShrink={0} marginLeft={1} alignItems="center">
              <Svg source={thinkingSvg('planning')} alt="deciding" width={THINK_W} height={PILL_H} />
            </Box>
          ) : null}
        </Box>
        {rest ? (
          <Box flexShrink={detail ? 0 : 1} minWidth={0}>
            <Text color={DASH_TEXT} bold wrap="truncate">{rest}</Text>
          </Box>
        ) : null}
        {/* What shows when room runs out, most needed first: the effort and the context never shrink; the cache shrinks
            next and goes; the reason (dim, after it) goes first of all. Hovering the ring or the cache swaps the reason
            for what they mean. */}
        {Svg && lastContext && lastContext.window ? (
          <Box key="dash-ring" flexShrink={0} marginLeft={2} flexDirection="row" gap={1} alignItems="center"
            hover={{ scope: 'dash-cache', backgroundColor: HOVER_BOX }}>
            <Svg source={ringSvg(lastContext.percent, DASH_TEXT)} alt={`${Math.round(lastContext.percent)}% of context`} width={16} height={16} />
            <Text color={DASH_TEXT}>{`${Math.round(lastContext.percent)}%`}</Text>
          </Box>
        ) : null}
        {/* The tail: the cache, then the judge's reason, on one wrapping row one line high. The reason has no width of
            its own (it only takes what is left, truncated), so it always fits the first row and goes first; the cache
            keeps its fixed width (the ticking seconds never shift the row) and, once it no longer fits, wraps to the
            hidden second row whole, taking the reason with it. */}
        {Svg && (cacheShown !== null || detail) ? (
          <Box key="dash-tail" flexGrow={1} flexShrink={1} minWidth={0} height={1} overflow="hidden" flexDirection="row" flexWrap="wrap" marginLeft={2}>
            <Box width={0} height={1} />
            {cacheShown !== null ? (
              <Box key="dash-cache-time" width={11} flexShrink={0} hover={{ scope: 'dash-cache', backgroundColor: HOVER_BOX }}>
                <Svg source={cacheClockSvg(cacheExpires - (await $.clock.now()), cacheShown === 0 ? ICE : (cacheColor(cacheShown) ?? DASH_DIM))}
                  alt={`cache ${cacheClock(cacheExpires - (await $.clock.now()))}`} width={84} height={17} />
              </Box>
            ) : null}
            {detail ? (
              // Over the reason, shown only while the ring or cache is hovered, what they mean: a hover can only
              // reveal, so the tip is a layer on the band's colour that covers the reason.
              <Box key="dash-detail" position="relative" width={0} flexGrow={1} flexShrink={1} minWidth={10} marginLeft={cacheShown !== null ? 2 : 0}>
                <Text dimColor wrap="truncate">{detail}</Text>
                <Box key="dash-cache-tip" position="absolute" top={0} left={0} right={0} bottom={0} backgroundColor={DASH_BG}
                  display="none" hover={{ scope: 'dash-cache', display: 'flex' }}>
                  <Text dimColor wrap="truncate">{hoverTips(v).cache.replace(/^Prompt cache/, 'Cache')}</Text>
                </Box>
              </Box>
            ) : null}
          </Box>
        ) : detail ? (
          <Box key="dash-detail" flexShrink={1000} minWidth={0} marginLeft={2}>
            <Text dimColor wrap="truncate">{detail}</Text>
          </Box>
        ) : null}
      </Box>
      {/* The buttons in the flow, their real width and no more, so the words get all the rest. An empty absolute child
          makes the box positioned, which paints it over the art (a plain flow box sits under it and loses clicks). */}
      <Box minWidth={1} />
      <Box key="dash-actions" flexShrink={0} flexDirection="row" gap={1} alignItems="center" marginLeft={1}>
        <Box position="absolute" top={0} left={0} />
        {Svg ? (
          // Auto as a switch, drawn, with a blank button laid over it to take the click (the cog's pattern).
          <Box key="dash-auto-switch" position="relative" flexDirection="row" alignItems="center" gap={1} paddingX={1}>
            <Svg source={autoSwitchSvg(v.auto, nowMs - autoFlipAt)} alt={v.auto ? 'Auto on' : 'Auto off'} width={26} height={15} />
            <Text color={v.auto ? DASH_TEXT : DASH_DIM}>Auto</Text>
            <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
              <Button key="dash-auto" plain label={' '.repeat(24)} onPress={() => toggleAutoEffort($)} />
            </Box>
          </Box>
        ) : null}
        {Svg ? buttons.slice(1, -1) : buttons}
        {Svg ? (
          // The cog sits in the flow and the button in an absolute layer after it: an absolute layer paints over plain
          // ones, and the desktop ignores position="relative" on a Box without absolute children. A Button is at most as
          // wide as its box, so the box keeps a cell of padding each side of the cog for the hover box.
          <Box key="dash-settings-icon" position="relative" alignItems="center" justifyContent="center" paddingX={1}>
            <Svg source={settingsSvg(DASH_TEXT)} alt="Settings" width={14} height={14} />
            <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
              {buttons[buttons.length - 1]}
            </Box>
          </Box>
        ) : null}
      </Box>
    </Box>
  )
}

/** The terminal's rows above the prompt (Effort steps, Auto, the model row when switched on) and, on any surface, the
 * judge's question when it suggests another model. The rows also sit under an alert band, so effort never goes away. */
async function effortRows($: EngineInterface, e: RenderInput<'AbovePrompt'>, opts: { auto?: boolean } = {}) {
  const { Box, Text, Button } = themedEls($.ui.resolve(e))
  const v = await snap($)
  const { auto, autoModel, current, judging, wanted, shownByApp } = v
  const inUse = v.modelNow ?? (await sessionModel($))
  const effortNow = effortOf(v, inUse)
  // The model row is paused: effort first. PROMPTPACER_MODEL_UI=1 brings it back.
  const showModel = (await envModelUi($)) === '1'

  const setEffort = (level: Effort) => () => pickEffort($, level)
  // Picking a model yourself turns off Auto for model alone; accepting a suggestion leaves it on.
  const setModel = (model: ModelKey) => async () => {
    await update($, isAutoModel, () => false)
    await $.store.set('isAutoModel', false)
    await changeModel(model)
  }
  // The person sends /model, so the app's own control moves too; with a draft in the box the mod runs it.
  const changeModel = async (model: ModelKey) => {
    if (await typeCommand($, `/model ${model}`)) return
    await switchModel($, model)
  }
  const acceptSuggestion = (model: ModelKey) => () => changeModel(model)
  const toggleAutoModel = async () => {
    const turnOn = !(await read($, isAutoModel))
    await update($, isAutoModel, () => turnOn)
    await $.store.set('isAutoModel', turnOn)
    if (!turnOn) await update($, suggestion, () => null)
  }
  const dismiss = async () => {
    declined = wanted
    await update($, suggestion, () => null)
  }

  const question = wanted ? (
    <Box flexDirection="column">
      <Box flexDirection="row" gap={1} alignItems="center">
        <Text>Switch to {MODELS.find(m => m.key === wanted)?.label}? The context reloads.</Text>
        <Button key="accept" variant="primary" label="Switch" onPress={acceptSuggestion(wanted)} />
        <Button key="decline" label="Keep" onPress={dismiss} />
      </Box>
    </Box>
  ) : null
  if (e.surface !== 'terminal') return { question, rows: null }

  const notAligned = current && inUse !== 'haiku' && shownByApp && shownByApp !== current.effort
  const note = judging
    ? 'Deciding…'
    : notAligned
      ? `/effort shows ${EFFORT_LABELS[shownByApp as Effort] ?? shownByApp}`
      : current
        ? `${current.by === 'manual' ? 'You' : current.by === 'jev' ? 'Jev' : 'Haiku'}: ${current.why}`
        : auto
          ? 'Picks the effort at the next prompt'
          : 'Pick an effort'
  const modelRow = (
    <Box flexDirection="row" alignItems="center" gap={1}>
      {MODELS.map(m =>
        m.key === inUse ? (
          <Button key={`m-${m.key}`} variant="primary" label={m.label} onPress={setModel(m.key)} />
        ) : (
          <Button key={`m-${m.key}`} plain dimColor label={m.label} onPress={setModel(m.key)} />
        ),
      )}
      <Box flexGrow={1} />
      <Button
        key="auto-model"
        hotkey="m"
        variant={autoModel ? 'primary' : undefined}
        label={autoModel ? 'Auto on' : 'Auto off'}
        onPress={toggleAutoModel}
      />
    </Box>
  )
  const rows = (
    <Box flexDirection="column">
      {question}
      {showModel ? modelRow : null}
      <Box flexDirection="row" gap={1} alignItems="center">
        {/* The word never breaks: the note at the end gives way first. */}
        <Box flexShrink={0}>
          <Text dimColor>Effort</Text>
        </Box>
        {EFFORTS.map(level =>
          level === effortNow ? (
            <Button key={`e-${level}`} variant="primary" label={level} onPress={setEffort(level)} />
          ) : (
            <Button key={`e-${level}`} plain dimColor label={level} onPress={setEffort(level)} />
          ),
        )}
        <Box flexGrow={1} />
        {opts.auto === false ? null : (
          <Button
            key="auto"
            hotkey="a"
            variant={auto ? 'primary' : undefined}
            label={auto ? 'Auto on' : 'Auto off'}
            onPress={() => toggleAutoEffort($)}
          />
        )}
        <Box flexShrink={1} minWidth={0}>
          <Text dimColor wrap="truncate-end">
            {note}
          </Text>
        </Box>
      </Box>
    </Box>
  )
  return { question, rows }
}

// --- The agent panel (hooks/agents.tsx): the $ side, kept short ------------------------------------------------------

let helperWaiting: { description: string; type: string; parentId?: string; effort: Effort }[] = []

/** The effort picked for this subagent, claiming a waiting pick the first time its id is seen. */
async function helperEffortOf($: EngineInterface, id: string): Promise<Effort | undefined> {
  const known = helperPicks.get(id)
  if (known || helperWaiting.length === 0) return known
  const info = (await $.agent.list().catch(() => [])).find(a => a.id === id)
  if (!info) return undefined
  const match = helperWaiting.find(w => w.description === info.description && w.type === info.type && w.parentId === info.parentId)
  if (!match) return undefined
  helperWaiting = helperWaiting.filter(w => w !== match)
  helperPicks.set(id, match.effort)
  return match.effort
}

export const register: Register = (on, options) => {
  setLoadedAt(Date.now())
  setFirstDrawLogged(false)
  setDrawsTimed(0)
  setConfig(readConfig(options))
  applyTheme()
  setPluginOptions(options)
  on('session.compact', async ($, e, next) => {
    // A subagent's own compaction, the session's model by choice: Claude Code's own.
    if (e.agentId !== undefined || config.compactWith === 'session') return next(e)
    const writer = COMPACT_WRITERS.find(w => w.value === config.compactWith) ?? COMPACT_WRITERS[0]!
    // Ahead-of-time summaries would be written by the chat's model and then not used: none.
    if (e.trigger === 'precompute') return { skip: `promptpacer compacts with ${writer.label} when it is time` }
    // The transcript comes with the event; read it if not (a test's engine hands none).
    const messages = Array.isArray(e.messages) && e.messages.length ? e.messages : await $.session.messages().catch(() => [])
    const got = await haikuCompaction($, messages, e.instructions, writer.id).catch((error: unknown) => ({ fail: String(error).slice(0, 80) }))
    if ('fail' in got) {
      $.ui.toast(`promptpacer: ${writer.label} could not compact (${got.fail}). The chat's own model does it.`)
      return next(e)
    }
    setLastHaikuCompact(Date.now())
    return {
      messages: [
        {
          role: 'user' as const,
          text: `This session is being continued from a previous conversation that ran out of context. The summary below covers the earlier portion of the conversation, written by ${writer.long} for promptpacer.\n\n${got.text}\n\nContinue the conversation from where it left off without asking the user any further questions.`,
          toolUses: [],
        },
      ],
    }
  })
  on('session.start', async ($, e, next) => {
    setSessionStarted(Date.now())
    // Every save reloads the plugin in every chat: a chat that asked for the settings while the pane sat in another one
    // must not draw it again. (Not in the render: a render hook may not write state.)
    try {
      const savedAt = (await $.store.get('settingsSavedAt').catch(() => null)) as number | null
      if (typeof savedAt === 'number' && Date.now() - savedAt < 60_000 && (await read($, settingsOpen))) {
        await update($, settingsDraft, () => ({}))
        await update($, settingsOpen, () => false)
      }
    } catch {
      // Nothing to close.
    }
    setSessionLines({ added: 0, removed: 0 })
    // Everything the first draw needs, asked for at once: one after the other they held the start (and with it the
    // band) for a second or more. What the draw does not need runs after, unawaited.
    const [sid, kept, kff, storedAuto, storedAutoModel, storedPick, setupDone] = await Promise.all([
      $.session.id().catch(() => '?'),
      $.store.get('savedSettings').catch(() => null),
      $.store.get('keyFromFile').catch(() => null),
      $.store.get('isAuto').catch(() => null),
      $.store.get('isAutoModel').catch(() => null),
      $.store.get('pick').catch(() => null) as Promise<Pick | null>,
      $.store.get('setupDone').catch(() => null),
    ])
    // Which chat this load serves, and when it started: each chat has its own render log.
    setLoadedSession(String(sid).slice(0, 8))
    // The chat's line count, read again from its transcript: a reload or a resumed chat starts with it.
    void recountLines($)
    // Settings the app had no /config row for (see saveSetting), over the ones it passed in.
    if (kept && typeof kept === 'object' && Object.keys(kept).length) {
      setConfig(readConfig({ ...pluginOptions, ...kept }))
      applyTheme()
    }
    setKeyFromFile(kff === true)
    await Promise.all([
      typeof storedAuto === 'boolean' ? update($, isAuto, () => storedAuto) : null,
      typeof storedAutoModel === 'boolean' ? update($, isAutoModel, () => storedAutoModel) : null,
      // Auto off means the effort you chose should still be the one in force.
      storedAuto === false && storedPick && EFFORTS.includes(storedPick.effort) ? update($, pick, () => storedPick).then(() => { pickCarried = true }) : null,
      // The first time the mod runs, the setup guide opens above the prompt.
      setupDone !== true ? update($, setupStep, () => 'pick').then(() => update($, setupPending, () => true)) : null,
    ])
    // The command file lists /promptpacer before the session starts; registering it here makes plain /promptpacer the
    // mod's own command afterwards, instead of the file run as a skill.
    void $.command.register({ name: 'promptpacer', description: 'promptpacer: settings, debug, handoff, setup, bench, auto, stats.' }).catch(() => undefined)
    void $.fs.read(`${$.plugin.root}/.claude-plugin/plugin.json`).then(t => { ownVersion = String(JSON.parse(String(t)).version ?? '') }).catch(() => undefined)
    void afterLoad($).catch(() => undefined)
    void drainSetupSave($).catch(() => undefined)
    if (config.statusUsage === 'on') void installStatusBar($).catch(() => undefined)
    startTimers($, 'start')
    // Clear the status entry older versions set.
    $.ui.status(undefined)
    void $.session.model().then(m => modelIs($, m)).catch(() => undefined)
    renderLog.push(`${new Date().toISOString()} ${loadedSession} session.start (${e.surface ?? '?'}), ready in ${Date.now() - sessionStarted} ms`)
    void writeRenderLog($).catch(() => undefined)
    return next(e)
  })

  // A chat opened again later (resume, fork): the mod starts afresh and has seen no response, so the countdown would
  // stay blank on a cache long cold. The app says how long ago the last response was, and whether the cache has
  // likely lapsed: the countdown starts from there.
  on('classic.SessionStart', async ($, e, next) => {
    const result = await next(e)
    const r = e as { source?: string; seconds_since_last_response?: number; prompt_cache_likely_expired?: boolean }
    setClassicStart({ at: Date.now(), said: `${r.source ?? '?'}, ${r.seconds_since_last_response ?? '?'}s since reply, expired ${r.prompt_cache_likely_expired ?? '?'}` })
    if ((r.source === 'resume' || r.source === 'fork') && typeof r.seconds_since_last_response === 'number' && cacheExpires === 0) {
      const now = await $.clock.now()
      const lastAt = now - r.seconds_since_last_response * 1000
      setLastResponseAt(lastAt)
      const left = lastAt + CACHE_TTL[cacheTtl]
      setCacheExpires(r.prompt_cache_likely_expired || left <= now ? now - 1 : left)
      await rememberCache($)
      await checkSwamp($).catch(() => undefined)
      await showCache($).catch(() => undefined)
      // The app opens the chat and draws its band while this runs; a redraw asked now can land before the band is
      // there, and the next came only with the 15 s cache tick. Ask again over the next seconds.
      $.ui.invalidate('ui.render')
      redrawSoon()
    }
    return result
  })

  // The handoff turn ended: keep its text; the session's timer clears the chat and sends it.
  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    if (!e.agentId) void recountLines($)
    if (e.agentId) await agentEnded($, e.agentId, e.reason)
    if (!e.agentId) await setTurnBusy($, false)
    // A lower verdict for a message typed during the turn takes over now, if Auto is still on.
    if (!e.agentId && heldPick) {
      const held = heldPick
      heldPick = null
      if (await read($, isAuto)) await choose($, held)
    }
    // The newest reply's text: its last block carries the warning card (see AssistantMessage).
    if (!e.agentId && e.reason === 'answer') await update($, lastAnswer, () => e.answer.trim())
    if (!e.agentId && turnCost > 0) await update($, lastTurn, () => ({ cost: turnCost, ms: e.durationMs ?? 0 }))
    // A landed handoff card stays under the first reply after it, and goes with the next.
    if (!e.agentId) {
      await update($, handoffCard, card => (!card || cardRunning(card.kind) ? card : card.seen ? null : { ...card, seen: true }))
    }
    if (!e.agentId && (await read($, handoffStage)) === 'writing') {
      if (e.reason === 'answer' && e.answer.trim()) handoffText = e.answer
      else {
        await update($, handoffStage, () => null)
        $.ui.toast('promptpacer: the handoff was not written, nothing was cleared')
      }
    }
    return result
  })

  // /promptpacer is a command file in the plugin (commands/promptpacer.md), so the app lists it before the session has
  // started; this hook answers it, and the file's text never reaches the model. Both spellings the app may use.
  on('command.run', async ($, e, next) => {
    if (e.command !== 'promptpacer' && e.command !== 'promptpacer:promptpacer') return next(e)
    const wanted = await read($, suggestion)
    const arg = e.args.trim().toLowerCase()
    // /promptpacer card offer|updating|done|failed: draws that update card with made-up text, to look at it before a publish.
    if (arg.startsWith('card')) {
      const stage = arg.slice(4).trim() || 'done'
      const stages = ['offer', 'updating', 'done', 'failed']
      if (stage === 'off') {
        await update($, updateCard, () => null)
        return { text: 'The preview card is gone.' }
      }
      if (!stages.includes(stage)) return { text: 'Use /promptpacer card offer, updating, done, failed or off.' }
      const version = (await installedVersion($)) ?? '1.0.0'
      await update($, updateCard, () => ({
        stage: stage as UpdateCard['stage'], version, note: 'A short release note, as users see it.', at: Date.now(),
        ...(stage === 'failed' ? { detail: 'A made-up failure, for the look of the card.' } : {}),
      }))
      $.ui.invalidate('ui.render')
      return { text: `The update card shows its "${stage}" look (a preview). /promptpacer card off clears it.` }
    }
    if (arg === 'update') {
      await checkUpdate($).catch(() => undefined)
      const card = await read($, updateCard)
      if (!card || card.stage === 'done') return { text: `promptpacer ${(await installedVersion($)) ?? ''} is the newest (${lastUpdateCheck}).` }
      void runUpdate($, card)
      return { text: `Updating to ${card.version}…` }
    }
    if (arg === 'agents' || arg === 'agents demo') {
      if (arg === 'agents demo') {
        const now = await $.clock.now()
        await update($, agentsState, () => demoAgents(now))
        await update($, agentFiles, () => demoFiles(now))
        await update($, agentSteps, () => demoSteps())
      }
      await $.ui.open({ id: 'promptpacer-agents', title: 'Agents' })
      return { text: arg === 'agents demo' ? 'The agent panel shows sample agents (a preview).' : 'The agent panel is open.' }
    }
    if (arg === 'auto') {
      await toggleAutoEffort($)
      return { text: (await read($, isAuto)) ? 'Auto on: effort is picked for every prompt.' : 'Auto off: the effort is yours.' }
    }
    // A test aid: marks the cache cold now, so the Compact button can be tried without waiting out the hour.
    if (arg === 'hot') {
      // Shows the running-hot band now, to try it: the next check puts back the real figures.
      await update($, hotHidden, () => null)
      await $.store.set('hotClosed', null).catch(() => undefined)
      await update($, hot, () => ({ kind: 'five_hour', percent: 82, resetsAt: new Date(Date.now() + 2 * 3600_000).toISOString() }))
      $.ui.invalidate('ui.render')
      return { text: 'The running-hot band is showing now (a test). It goes away at the next check unless a limit really is close.' }
    }
    if (arg === 'down') {
      await update($, judgeDownHidden, () => null)
      await update($, judgeDown, () => 'Jev is out of credits (402)')
      $.ui.invalidate('ui.render')
      return { text: 'The judge-down band is showing now (a test). It goes away once the judge answers again.' }
    }
    if (arg === 'swamp') {
      // Shows the swamp band now, to try it: the next check puts back the real figure.
      await update($, swampHiddenAt, () => null)
      await update($, swamped, () => SWAMP_TOKENS)
      $.ui.invalidate('ui.render')
      return { text: 'The swamp band is showing now (a test). It goes away at the next check unless the chat really is swamped.' }
    }
    if (arg === 'save') return { text: await toggleSave($) }
    if (arg === 'handoff' || arg === 'handoff full') {
      const full = arg === 'handoff full'
      const { after } = await lastHandoffChoice($)
      await startHandoff($, full, after)
      const what = handoffWhat({ kind: full ? 'full' : 'quick', after }, config.handoffSkill)
      return { text: `Writing the ${full ? 'full' : 'quick'} handoff. ${what.by}. ${what.then}` }
    }
    if (arg.startsWith('probe')) {
      setProbeLevel(Number(arg.slice(5).trim()) || 0)
      await update($, settingsOpen, () => true)
      $.ui.invalidate('ui.render')
      return { text: `Probe ${probeLevel} drawn above the prompt (0 is the real panel). Tell me if you see it.` }
    }
    if (arg === 'debug') {
      const ago = (t: number) => (t ? `${Math.round((Date.now() - t) / 1000)}s ago` : 'never')
      const lastFork = (await $.store.get('lastFork').catch(() => null)) as { at: number; outcome: string } | null
      return {
        text: [
          `session.start ${ago(sessionStarted)}`,
          `app SessionStart: ${classicStart ? `${ago(classicStart.at)} (${classicStart.said})` : 'never'}`,
          `cache: ${cacheExpires === 0 ? 'not started' : `${await cacheMinutes($)} min left`}, shown ${await read($, cacheLeft)}, ttl ${cacheTtl}, last reply ${lastResponseAt ? ago(lastResponseAt) : 'none seen'}, replies seen ${repliesSeen}, forced ${coldForced}`,
          `band asked for ${renderCalls} times, last ${ago(lastRenderAt)}`,
          `band error: ${lastRenderError || 'none'}`,
          `last draw: ${lastRenderBranch || 'none'}`,
          `app sent: ${lastRenderProps || 'nothing'}`,
          `settings open: ${await read($, settingsOpen)}`,
          `setup step: ${await read($, setupStep)}`,
          `handoff: ${await read($, handoffStage)}`,
          `last fork: ${lastFork ? `${lastFork.outcome}, ${ago(lastFork.at)}` : 'none'}`,
          `hidden: ${config.hide.join(',') || 'nothing'}`,
          `model: ${config.modelAuto === 'on' ? `cheaper when it can, now ${routed ?? 'the chat\'s'}` : 'always the chat\'s'}`,
          lastRequest
            ? `last request: app asked ${lastRequest.appModel} at ${lastRequest.appEffort ?? 'none'}, sent ${lastRequest.model} at ${lastRequest.effort ?? 'none'}${lastRequest.model === lastRequest.appModel && lastRequest.effort === lastRequest.appEffort ? ' (unchanged)' : ' (changed by promptpacer)'}, ${ago(lastRequest.at)}`
            : 'last request: none yet',
          `compact with: ${config.compactWith}${lastHaikuCompact ? `, last by Haiku ${ago(lastHaikuCompact)}` : ''}`,
        ].join(' | ') +
          // On its own line, easy to find: the model and effort the last request actually ran on.
          `
model used: ${lastRequest ? `${lastRequest.model} at ${lastRequest.effort ?? 'none'}` : 'none yet'}`,
      }
    }
    if (arg === 'settings') {
      await openPluginSettings($)
      return { text: 'The promptpacer settings are open above the prompt.' }
    }
    if (arg === 'setup') {
      await update($, setupStep, () => 'pick')
      $.ui.invalidate('ui.render')
      return { text: 'The promptpacer setup is open above the prompt.' }
    }
    if (arg === 'bench') {
      const cases = (JSON.parse(await $.fs.read(`${$.plugin.root}/bench/judge-cases.json`)) as { cases: BenchCase[] }).cases
      const answers = await runBench($, cases)
      const report = benchReport(cases, answers)
      const stamp = new Date(await $.clock.now()).toISOString().slice(0, 16).replace(/[:T]/g, '-')
      const out = `promptpacer-bench-${stamp}`
      await $.fs.write(`${out}.json`, JSON.stringify({ cases: cases.length, answers }, null, 2))
      await $.fs.write(`${out}.md`, report)
      return { text: `${report}

Saved to ${out}.md and .json` }
    }
    if (arg === 'cold') {
      setColdForced(true)
      setCacheExpires(await $.clock.now())
      await update($, cacheLeft, () => 0)
      $.ui.invalidate('ui.render')
      return { text: 'The cache shows as cold now (a test). Compact is in the footer. The next response restarts the countdown.' }
    }
    if (arg === 'stats' || arg === 'saved') return { text: `Auto, this session:\n${savedText(await read($, saved))}` }
    if (!wanted) return { text: 'No model suggestion right now.' }
    if (arg === 'switch') {
      $.clock.after(0, () => void switchModel($, wanted))
      return { text: `Switching to ${wanted}. The context reloads.` }
    }
    declined = wanted
    await update($, suggestion, () => null)
    return { text: `Keeping the current model.` }
  })

  on('prompt.submit', async ($, e, next) => {
    await setTurnBusy($, true)
    turnCost = 0
    // A landed handoff's card goes once the next message is sent.
    const card = await read($, handoffCard)
    if (card && (card.kind === 'done' || card.kind === 'copied')) await update($, handoffCard, () => null)
    const byPerson = e.origin.kind === 'composer' || e.origin.kind === 'bridge' || e.origin.kind === 'sdk'
    // The handoff check runs for every message the person types, whatever the effort judge is doing (or whether Auto is on).
    // A hidden Handoff button has no use for the advice: no check, and no model call for it.
    if (byPerson && !config.hide.includes('handoff') && !e.text.trim().startsWith('/') && !isFollowUp(e.text)) void checkHandoff($, e.text).catch(() => undefined)
    const wantsEffort = await read($, isAuto)
    const wantsModel = await read($, isAutoModel)
    // A typed slash command is judged only when it is a skill or a custom command (what the person added); the app's own
    // (/compact, /clear, /model) and promptpacer's never are. The judge is told what the command is, since its name alone says little.
    const slash = e.text.trim().startsWith('/')
    const skill = slash && byPerson ? await typedSkill($, e.text) : undefined
    if (!byPerson || (slash && !skill) || (!wantsEffort && !wantsModel)) return next(e)
    // On a model where an effort change rewrites the cache, Auto waits instead of judging.
    const modelId = await $.session.model()
    await modelIs($, modelId)
    if (!cacheSafe(modelId) && keyOf(modelId) !== 'haiku') return next(e)
    // "go", "ok", "yes" between two steps of work keep the effort Auto already chose; no judge is asked.
    const before = await read($, pick)
    // A message with an image is never a bare follow-up: "fix this" plus a screenshot is new work.
    // Typed while a turn ran (e.turnId), it often steers that task: the judge is told, so it can keep the effort.
    const midTurn = e.turnId !== undefined && before !== null
    const said = skill ? `${e.text}

[This is a slash command that runs a skill: ${skill.description || skill.name}. Judge the work the skill will do.]` : e.text
    const shown = midTurn ? withMidTurn(withAttachments(said, e.attachments), before.effort) : withAttachments(said, e.attachments)
    if (wantsEffort && before && before.by !== 'manual' && !e.attachments?.length && !slash && isFollowUp(e.text) && keepsEffort(e.text, await recentContext($).catch(() => ''))) {
      await countPrompt($, before.effort, undefined, 0, 0)
      void proof($, `follow-up "${e.text.trim()}": keeping ${before.effort}`)
      return next(e)
    }
    // "max effort", "effort: low": the person said the level, so it runs, past Min, Max and save mode, and no judge is asked.
    const named = wantsEffort && !slash ? namedEffort(e.text) : undefined
    if (named) {
      const inUse = await sessionModel($)
      const applied: Pick = { model: inUse, effort: named, why: 'you asked for it', by: 'named' }
      const running = await read($, pick)
      if (midTurn && running && EFFORTS.indexOf(named) < EFFORTS.indexOf(running.effort)) heldPick = applied
      else {
        heldPick = null
        await choose($, applied)
      }
      if (!midTurn && routed) routed = null
      await countPrompt($, inUse !== 'haiku' ? named : undefined, 'named', 0, 0)
      void proof($, `named level ${named} in "${e.text.slice(0, 50)}": no judge`)
      $.ui.invalidate('ui.render')
      return next(e)
    }

    setJudgeStartedAt(await $.clock.now().catch(() => Date.now()))
    setJudgeEndedAt(null)
    renderLog.push(`${new Date().toISOString()} ${loadedSession} glow: start`)
    drawGlowSteps($, 0, JUDGE_RISE_MS)
    // The band is drawn again as the judge starts, so the rise is placed by the clock from the first frame.
    $.ui.invalidate('ui.render')
    await update($, isJudging, () => true)
    try {
      const inUse = await sessionModel($)
      const startedAt = Date.now()
      const { verdict, tokens: judgeTokens } = await judge($, shown, {
        model: inUse,
        effort: (await read($, pick))?.effort ?? 'medium',
        why: '',
        by: 'manual',
      })
      await endJudgeGlow($, 'verdict')
      const ms = Date.now() - startedAt
      await countPrompt($, wantsEffort && inUse !== 'haiku' ? verdict?.effort : undefined, verdict?.by, ms, judgeTokens)
      void proof(
        $,
        verdict
          ? `judged by ${verdict.by} in ${ms} ms: ${verdict.model}/${verdict.effort} (${verdict.why}) for "${e.text.slice(0, 50)}"`
          : `no verdict after ${ms} ms for "${e.text.slice(0, 50)}"`,
      )
      $.ui.invalidate('ui.render')
      if (verdict) {
        // Effort follows the verdict at once, when Auto is on for effort. The model stays: switching it
        // reloads the context, so with Auto on for model it is only suggested.
        if (wantsEffort) {
          const saving = (await read($, saveUntil)) !== null
          const leaned = bounded(tipped(verdict.effort, verdict.sure, config.bias), config.floor, config.ceiling)
          const effort = capped(leaned, saving)
          const why = effort !== leaned ? 'save mode' : leaned !== verdict.effort ? 'your settings' : verdict.why
          const applied: Pick = { ...verdict, model: inUse, effort, why }
          // Mid-turn, a lower verdict would cut the running task's effort for its remaining steps: it waits for the
          // turn to end (the queued message may run as a turn of its own). A higher one helps the task, so it applies.
          const running = await read($, pick)
          if (midTurn && running && EFFORTS.indexOf(effort) < EFFORTS.indexOf(running.effort)) {
            heldPick = applied
            void proof($, `typed mid-turn: ${effort} waits, the running turn keeps ${running.effort}`)
          } else {
            heldPick = null
            await choose($, applied)
          }
        }
        // A prompt the judge calls simple runs on a cheaper model; a message typed mid-turn leaves the running choice.
        if (!midTurn) {
          let to = wantsEffort && config.modelAuto === 'on' ? routeTo(verdict.model, inUse) : null
          // The last prompt ran on a cheaper model and this one says it was wrong: that is a miss. The retry runs on the
          // chat's own model, and so do the next few prompts.
          if (routed && looksLikeRedo(e.text)) {
            setStayUp(REDO_STAY_PROMPTS)
            await update($, saved, old => ({ ...asSpent(old), redone: asSpent(old).redone + 1 }))
            void proof($, `redo after ${routed}: the next ${REDO_STAY_PROMPTS} prompts stay on ${inUse}`)
          }
          if (stayUp > 0) {
            setStayUp(stayUp - 1)
            if (to) void proof($, `stays on ${inUse}: a cheaper answer was just redone (${stayUp} more)`)
            to = null
          }
          // A switch to a model whose cache is cold writes the whole chat to it: stay when that costs more than it saves.
          const now = await $.clock.now().catch(() => Date.now())
          if (to && !routeWorth(to, inUse, lastContext?.tokens ?? 0, { to: isWarm(to, now), inUse: !(cacheExpires > 0 && now >= cacheExpires) })) {
            void proof($, `stays on ${inUse}: ${to} has a cold cache, switching would cost more`)
            to = null
          }
          if (to) await update($, saved, old => ({ ...asSpent(old), moved: asSpent(old).moved + 1 }))
          if (to !== routed) {
            routed = to
            void proof($, to ? `this prompt runs on ${to} (the chat is on ${inUse})` : `back on ${inUse}`)
            $.ui.invalidate('ui.render')
          }
        }
        if (wantsModel && verdict.model !== inUse && verdict.model !== declined) {
          await update($, suggestion, () => verdict.model)
          $.ui.toast(`Suggestion: switch to ${verdict.model}? /promptpacer switch or /promptpacer keep`)
        } else if (verdict.model === inUse) {
          await update($, suggestion, () => null)
        }
      }
    } finally {
      // A judge that failed or threw ends the glow here.
      await endJudgeGlow($, 'end')
      await update($, isJudging, () => false)
    }
    return next(e)
  })

  // A switch from anywhere (the app's picker, /model, a fallback) moves the pick at once.
  on('classic.PostModelSwitch', async ($, e, next) => {
    const result = await next(e)
    await modelIs($, e.to_model)
    return result
  })

  on('turn.step', async function* ($, e, next) {
    // Every main-conversation response, whatever its effort, keeps the cache warm for its lifetime from now.
    const send = async function* (request: typeof e) {
      if (e.agentId === undefined) lastRequest = { index: e.index, appModel: e.model, appEffort: e.effort, model: request.model, effort: request.effort, at: Date.now() }
      const answer = yield* next(request)
      // Inside the hook ($ calls after it returns are refused), and never allowed to break the request.
      if (e.agentId === undefined && answer?.usage) markWarm(request.model, answer.usage, await $.clock.now().catch(() => Date.now()))
      // A prompt run on a cheaper model leaves the chat's own cache as it was: only the chat's model restarts the countdown.
      if (e.agentId === undefined && answer?.usage && request.model === e.model) await cacheTouched($, answer.usage).catch(() => undefined)
      if (e.agentId === undefined && answer?.usage) turnCost += weighted(answer.usage)
      if (e.agentId !== undefined && answer?.usage) await agentCost($, e.agentId, weighted(answer.usage)).catch(() => undefined)
      return answer
    }
    if (e.agentId === undefined) await setTurnBusy($, true)
    if (e.agentId === undefined) await modelIs($, e.model)
    if (e.agentId === undefined && typeof e.effort === 'string') {
      const seen = e.effort
      const isFirst = engineEffort === undefined
      const isByPerson = !isFirst && seen !== engineEffort
      engineEffort = seen
      // The first effort seen is the app's setting; a change the mod did not make is the person's.
      if (isFirst || isByPerson) await update($, appEffort, () => seen)
      // A new chat with Auto off starts from the pick kept from the last chat; the effort the app is on now is the
      // person's (they may have set it before this first prompt), so it wins. A pick made in this chat stays.
      const takesApp = isFirst && pickCarried && !(await read($, isAuto)) && (await read($, pick))?.effort !== seen
      if (isByPerson || takesApp) {
        await update($, isAuto, () => false)
        await $.store.set('isAuto', false)
        await choose($, { model: await sessionModel($), effort: seen, why: 'your pick in the app', by: 'manual' })
        void proof($, `request ${e.index}: you set effort ${seen} yourself, Auto off`)
        // The app has no event for its effort picker: this is the first request after the pick, so say it plainly.
        $.ui.toast(`promptpacer: Auto is off. You picked ${EFFORT_LABELS[seen as Effort] ?? seen}; turn Auto on to hand it back.`)
        return yield* send(e)
      }
    }
    // The judge put this prompt on a cheaper model: each of its requests goes there, at the picked effort.
    if (e.agentId === undefined && routed && (await read($, isAuto))) {
      const to = MODELS.find(m => m.key === routed)!.id
      const picked = await read($, pick)
      const effort = picked?.effort ?? e.effort
      void proof($, `request ${e.index}: ${e.model} -> ${to} at ${effort}`)
      const result = yield* send({ ...e, model: to, effort })
      if (picked && picked.by !== 'manual' && result.usage) await tally($, picked.effort, result.usage)
      return result
    }
    // A helper the judge picked an effort for at its spawn runs every request at it. Haiku takes no effort.
    if (e.agentId !== undefined && config.helpers === 'on' && typeof e.effort === 'string' && keyOf(e.model) !== 'haiku') {
      const effort = await helperEffortOf($, e.agentId)
      if (effort) {
        if (e.index === 0) void proof($, `helper ${e.agentId} request 0 (${e.model}): effort ${e.effort} -> ${effort}`)
        const result = yield* send({ ...e, effort })
        if (result.usage) await helperTally($, result.usage).catch(() => undefined)
        return result
      }
    }
    const p = await read($, pick)
    // Haiku takes no effort: decided by the model this request names, never by a stored pick.
    if (!p || keyOf(e.model) === 'haiku' || !cacheSafe(e.model)) return yield* send(e)
    // Auto off: the app's own effort goes out. A pick the judge made while Auto was on is not the person's choice, and
    // with the app already on the effort they want, the mod would never see a change to give way to.
    if (p.by !== 'manual' && !(await read($, isAuto))) return yield* send(e)
    // A subagent of a turn Auto picked for (Helpers off, or no verdict for it) runs at that turn's effort, no extra
    // judge call, but never below medium: a helper's answer goes back unchecked (see helperFloor). A subagent whose
    // definition sets its own effort cannot be told apart from one that inherits it, so it follows the turn too.
    if (e.agentId !== undefined) {
      if (p.by === 'manual') return yield* send(e)
      const floor = helperFloor(config.floor, config.ceiling)
      const effort = EFFORTS.indexOf(p.effort) < EFFORTS.indexOf(floor) ? floor : p.effort
      if (e.index === 0) void proof($, `subagent ${e.agentId} (${e.model}): effort ${e.effort ?? 'none'} -> ${effort}, the turn's`)
      return yield* send({ ...e, effort })
    }
    if (e.agentId === undefined) void proof($, `request ${e.index} (${e.model}): effort ${e.effort ?? 'none'} -> ${p.effort}`)
    const result = yield* send({ ...e, effort: p.effort })
    // Only requests Auto steered count.
    if (e.agentId === undefined && p.by !== 'manual' && result.usage) {
      await tally($, p.effort, result.usage)
      void proof(
        $,
        `response ${e.index} at ${p.effort}: ${result.usage.output_tokens} out, ${result.usage.cache_read_input_tokens ?? 0} cache read, ${result.usage.cache_creation_input_tokens ?? 0} cache write`,
      )
    }
    return result
  })

  // The only desktop UI: the effort in use, as purple text in the prompt footer, under the chat box, and a small
  // button that switches Auto off and on. A Button cannot be coloured and the footer draws no outline or tint, so
  // plain Text is what is purple. While the judge decides it says "Deciding…", for a moment after Auto switches the level it says
  // "Low → High", and while Auto is off it says "Off" in the dim colour. Auto is switched with /promptpacer auto.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    // The dashboard look keeps all of this in the band above the prompt; the app's own footer shows.
    if (e.surface !== 'desktop' || config.layout === 'default') return next(e)
    const { Box, Text, Button } = themedEls($.ui.resolve(e))
    const v = await snap($)
    const handoffNow = (await read($, handoffStage)) !== null
    const needsSetup = await read($, setupPending)
    const effortNow = effortOf(v, v.modelNow ?? 'sonnet')
    // Save mode paints the level in the running-hot band's ember until the limit resets.
    const saving = (await read($, saveUntil)) !== null
    const label = v.judging
      ? 'Deciding…'
      : v.switchedNow
        ? `${EFFORT_LABELS[v.switchedNow.from]} → ${EFFORT_LABELS[v.switchedNow.to]}`
        : effortNow
          ? EFFORT_LABELS[effortNow]
          : 'Auto'
    return (
      <Box flexDirection="row" gap={1} alignItems="center">
        {e.props.modes.length > 0 ? <Text dimColor>{e.props.modes.join(' & ')}</Text> : null}
        {/* Hovering the level puts a box behind it, like the app's own effort pill. The spaces are its padding:
            Text has no padding of its own. */}
        {v.auto && v.pausedNow ? (
          // Fable and older models: an effort change rewrites the cache there, so Auto waits.
          <Text dimColor hover={{ scope: 'effort', backgroundColor: HOVER_BOX }}>
            {' Paused '}
          </Text>
        ) : v.auto ? (
          <Text color={saving ? EMBER : accent()} bold hover={{ scope: 'effort', backgroundColor: HOVER_BOX }}>
            {` ${label} `}
          </Text>
        ) : (
          <Text dimColor hover={{ scope: 'effort', backgroundColor: HOVER_BOX }}>
            {' Off '}
          </Text>
        )}
        {/* The one thing to click: it switches Auto off and on. Text cannot be clicked, so it is a small button. */}
        <Button key="auto" plain dimColor label=" ⏻ " hover={{ scope: 'power', backgroundColor: HOVER_BOX }} onPress={() => toggleAutoEffort($)} />
        {/* Until a judge is picked the footer offers the setup; after that the same place opens the settings panel. */}
        {needsSetup ? (
          <Button
            key="setup"
            plain
            label=" Setup "
            hover={{ scope: 'setup', backgroundColor: HOVER_BOX }}
            onPress={async () => {
              await update($, setupStep, () => 'pick')
              $.ui.invalidate('ui.render')
            }}
          />
        ) : (
          <Button
            key="settings"
            plain
            dimColor
            label=" ⚙︎ "
            hover={{ scope: 'settings', backgroundColor: HOVER_BOX }}
            onPress={async () => {
              if (await read($, settingsOpen)) {
                await update($, settingsDraft, () => ({}))
                await update($, settingsOpen, () => false)
                $.ui.invalidate('ui.render')
              } else await openPluginSettings($)
            }}
          />
        )}
        {/* Hand off: opens the handoff bar above the prompt (quick or full, then what follows). One symbol, so it takes
            little room; pressed again it closes the bar. */}
        {config.hide.includes('handoff') ? null : (
          <Button
            key="handoff"
            plain
            dimColor
            label={handoffNow ? ' … ' : ' ⇄ '}
            hover={{ scope: 'handoff', backgroundColor: HOVER_BOX }}
            onPress={async () => ((await read($, handoffPick)) ? closeHandoffBar($) : openHandoffBar($))}
          />
        )}
        {/* How long the prompt cache stays warm: grey, yellow from 20 minutes, red from 5, then "cold" (the next message
            writes the whole context again). Nothing before the first response. */}
        {/* Cold: the band above the prompt says it and holds Compact; the footer only shows the state, in ice blue. */}
        {/* Hovering it reveals a card above the prompt (the cache scope); see the hover cards in AbovePrompt. */}
        {config.hide.includes('timer') ? null : v.cacheNow === 0 ? (
          <Text color={ICE} hover={{ scope: 'cache', backgroundColor: HOVER_BOX }}>{cacheLabel(0)}</Text>
        ) : v.cacheNow === null ? null : cacheColor(v.cacheNow) ? (
          <Text color={cacheColor(v.cacheNow)} hover={{ scope: 'cache', backgroundColor: HOVER_BOX }}>{cacheLabel(v.cacheNow)}</Text>
        ) : (
          <Text dimColor hover={{ scope: 'cache', backgroundColor: HOVER_BOX }}>{cacheLabel(v.cacheNow)}</Text>
        )}
      </Box>
    )
  })

  // The terminal's line under each reply ("Baked 3s") in the brand's colours, with the effort and the cache. The
  // desktop draws no such line; the bands above the prompt warn there (a card under the reply repeated them, removed).
  // The agent panel. Each subagent the chat sends off gets a record: spawned, what it does now, its own steps, how it
  // ended. Teammates and workflow agents are left out for now.
  on('agent.spawn', async ($, e, next) => {
    // Effort for helpers: the judge reads the subagent's task before it starts (a fork shares the chat's context and
    // keeps its effort). Without a verdict it runs at the chat's effort, as with the setting off.
    const helper = config.helpers === 'on' && !e.fork && !e.isTeammate && !e.workflow
      ? await helperEffort($, e.prompt, e.subagentType).catch(() => null)
      : null
    const waiting = helper ? { description: e.description, type: e.subagentType, parentId: e.parentAgentId, effort: helper.effort } : null
    if (waiting) helperWaiting = [...helperWaiting, waiting].slice(-20)
    const result = await next(e)
    if (waiting) {
      helperWaiting = helperWaiting.filter(w => w !== waiting)
      if ('agentId' in result && result.agentId && !helperPicks.has(result.agentId)) helperPicks.set(result.agentId, waiting.effort)
      if ('agentId' in result && result.agentId) {
        await update($, saved, old => {
          const t = asSpent(old)
          return { ...t, helpers: { ...t.helpers, runs: { ...t.helpers.runs, [waiting.effort]: (t.helpers.runs[waiting.effort] ?? 0) + 1 } } }
        }).catch(() => undefined)
        void proof($, `helper ${e.subagentType} "${e.description}": ${waiting.effort} (${helper?.why})`)
      }
    }
    if (e.isTeammate || e.workflow || !('agentId' in result) || !result.agentId) return result
    const id = result.agentId
    const now = await $.clock.now()
    const rec: AgentRec = { id, type: e.fork ? 'fork' : e.subagentType, task: e.description, state: 'running', startedAt: now, model: result.model }
    if (helper) {
      rec.effort = EFFORT_LABELS[helper.effort]
      rec.why = helper.why
    }
    if (e.parentAgentId) rec.parentId = e.parentAgentId
    await update($, agentsState, list => [...list.filter(a => a.id !== id), rec].slice(-40))
    return result
  })

  on('tool.call', async ($, e, next) => {
    const id = e.agentId
    const input = e as unknown as Record<string, unknown>
    const touch = touchOf(e.tool, input)
    const tool: string = e.tool
    const task = e as unknown as TaskToolInput
    const isList = tool === 'TodoWrite' || tool === 'TaskCreate' || tool === 'TaskUpdate'
    const known = id !== undefined && (await read($, agentsState)).some(a => a.id === id)
    if (!touch && !known && !(id === undefined && isList)) {
      const r = await next(e)
      countChanged($, e.tool, r)
      return r
    }
    if (known && id !== undefined) {
      const now = await $.clock.now()
      const file = touch ? (relPath(touch.path, await $.session.root()) ?? undefined) : undefined
      await agentSet($, id, a => ({ ...a, now: toolLine(e.tool, input), toolSince: now, file }))
    }
    const result = await next(e)
    countChanged($, e.tool, result)
    const ok = !('deny' in result && result.deny) && !result.isError
    if (ok && touch) await fileTouched($, touch.path, touch.edited, id ?? 'main').catch(() => undefined)
    if (ok && id === undefined && isList) {
      if (tool === 'TodoWrite') await update($, agentSteps, () => stepsFromTodos(task.todos))
      else if (tool === 'TaskCreate') {
        const taskId = (result.result as { task?: { id?: string } } | undefined)?.task?.id
        if (taskId) await update($, agentSteps, steps => withTaskCreated(steps ?? [], taskId, task))
      } else await update($, agentSteps, steps => (steps ? withTaskUpdated(steps, task) : steps))
    }
    if (known && id !== undefined) {
      const steps = ok && tool === 'TodoWrite' ? stepsFromTodos(task.todos) : undefined
      await agentSet($, id, a => ({ ...a, toolSince: undefined, file: undefined, state: a.state === 'waiting' ? 'running' : a.state, ...(steps ? { steps } : {}) }))
    }
    return result
  })

  on('ui.render', { component: 'Pane', requestId: 'promptpacer-agents' }, async ($, e) => {
    const els = themedEls($.ui.resolve(e))
    const agents = await read($, agentsState)
    const open = await read($, agentsOpen)
    const rows = Math.max(12, e.props.scroll.bodyRows)
    return agentsPane(
      {
        ...els,
        rows,
        nowMs: await $.clock.now(),
        title: 'This chat',
        open,
        ringSvg,
        cardArt: { source: DASH_SVG, width: FROST_WIDTH * 2, height: FROST_HEIGHT * 2 },
        onOpen: (id: string) => update($, agentsOpen, cur => (cur === id ? null : id)),
        files: await read($, agentFiles),
        steps: await read($, agentSteps),
        module: await read($, agentsModule),
        onModule: (key: string) => update($, agentsModule, cur => (cur === key ? null : key)),
      },
      agents,
    )
  })

  on('ui.render', { component: 'TurnDuration' }, async ($, e, next) => {
    const { Box, Text } = themedEls($.ui.resolve(e))
    const v = await snap($)
    const effortNow = effortOf(v, v.modelNow ?? 'sonnet')
    const took = Math.max(1, Math.round(e.props.durationMs / 1000))
    return (
      <Box key="turn-line" flexDirection="row" gap={1}>
        <Text dimColor>{`${e.props.word} ${took < 60 ? `${took}s` : `${Math.floor(took / 60)}m ${took % 60}s`}`}</Text>
        <Text color={accent()}>{`✦ ${effortNow ? EFFORT_LABELS[effortNow] : 'Auto'}`}</Text>
        {v.cacheNow === null ? null : (
          <Text dimColor={cacheColor(v.cacheNow) === undefined} color={cacheColor(v.cacheNow)}>{`· ${v.cacheNow <= 0 ? 'cache cold' : `cache ${cacheLabel(v.cacheNow)}`}`}</Text>
        )}
      </Box>
    )
  })

  // The settings pane (VS Code): sections of plain rows, each a title, a dim line and one control. Controls write to the
  // draft; Save applies it, like the band did.
  on('ui.render', { component: 'Pane', requestId: SETTINGS_PANE }, async ($, e) => {
    const t = $.ui.resolve(e)
    const { Box, Text, Button, Select, Input } = t
    // VS Code draws a blank Button laid over a picture in the flow (an underlined gap), not over it: labelled buttons, the picked one filled.
    const Svg = null as any
    // A picture of the control with a blank Button laid over it, clipped to the picture so the press lands on all of it.
    // (not named h: the JSX factory is the global h)
    const pressable = (key: string, svg: string, w: number, ht: number, alt: string, press: () => unknown) => Svg ? (
      <Box key={key} position="relative" width={w} height={ht} flexShrink={0}>
        <Svg source={svg} alt={alt} width={w} height={ht} />
        <Box position="absolute" top={0} left={0} right={0} bottom={0} overflow="hidden">
          <Button key={`${key}-btn`} plain hover={NO_PLATE} label={FIGURE_SPACE.repeat(Math.ceil(w / 6))} onPress={press} />
        </Box>
      </Box>
    ) : null
    const draft = await read($, settingsDraft)
    const tested = await read($, judgeTest)
    const skillNames = await read($, installedSkills)
    const hasKey = Boolean(await jevKey($).catch(() => undefined))
    const checking = await read($, updateCheck)
    const tab = await read($, settingsTab)
    const lookSubNow = await read($, lookSub)
    const upNote = await read($, upstreamNote)
    const lookOpenNow = await read($, lookOpen)
    const autoNow = await read($, isAuto)
    const set = (field: keyof SettingsDraft) => async (value: string) => {
      await update($, settingsDraft, d => ({ ...d, [field]: value }))
      $.ui.invalidate('ui.render')
    }
    const v = {
      bias: draft.bias !== undefined ? Number(draft.bias) : config.bias,
      floor: (draft.floor ?? config.floor) as string,
      ceiling: (draft.ceiling ?? config.ceiling) as string,
      judge: (draft.judge ?? config.judge) as string,
      handoffSkill: draft.handoffSkill ?? config.handoffSkill,
      handoffButton: draft.handoffButton ?? config.handoffButton,
      detailRows: draft.detailRows ?? config.detailRows,
      ctxPos: draft.ctxPos ?? config.ctxPos,
      ctxMode: draft.ctxMode ?? config.ctxMode,
      mainMode: draft.mainMode ?? config.mainMode,
      mainPos: draft.mainPos ?? config.mainPos,
      ctxJoin: draft.ctxJoin ?? config.ctxJoin,
      ctxOrder: draft.ctxOrder ?? config.ctxOrder,
      useOrder: draft.useOrder ?? config.useOrder,
      whereOrder: draft.whereOrder ?? config.whereOrder,
      useMode: draft.useMode ?? config.useMode,
      whereMode: draft.whereMode ?? config.whereMode,
      ctxPct: draft.ctxPct ?? config.ctxPct,
      ctxTokens: draft.ctxTokens ?? config.ctxTokens,
      frame: draft.frame ?? config.frame,
      sep: draft.sep ?? config.sep,
      groupSep: draft.groupSep ?? config.groupSep,
      showCost: draft.showCost ?? config.showCost,
      showLines: draft.showLines ?? config.showLines,
      where: draft.where ?? config.where,
      whereGit: draft.whereGit ?? config.whereGit,
      whereName: draft.whereName ?? config.whereName,
      whereBranch: draft.whereBranch ?? config.whereBranch,
      use5h: draft.use5h ?? config.use5h,
      use7d: draft.use7d ?? config.use7d,
      useBar: draft.useBar ?? config.useBar,
      statusUsage: draft.statusUsage ?? config.statusUsage,
      useJoin: draft.useJoin ?? config.useJoin,
      whereJoin: draft.whereJoin ?? config.whereJoin,
      groupOrder: draft.groupOrder ?? config.groupOrder,
      mainLine: draft.mainLine ?? config.mainLine,
      ctxLine: draft.ctxLine ?? config.ctxLine,
      useLine: draft.useLine ?? config.useLine,
      whereLine: draft.whereLine ?? config.whereLine,
      btnAuto: draft.btnAuto ?? config.btnAuto,
      btnCompact: draft.btnCompact ?? config.btnCompact,
      btnSettings: draft.btnSettings ?? config.btnSettings,
      usePct: draft.usePct ?? config.usePct,
      useReset: draft.useReset ?? config.useReset,
      swampAt: draft.swampAt ?? String(config.swampAt),
      layout: draft.layout ?? config.layout,
      compactWith: draft.compactWith ?? config.compactWith,
      modelAuto: draft.modelAuto ?? config.modelAuto,
      helpers: draft.helpers ?? config.helpers,
      theme: draft.theme ?? config.theme,
      appearance: draft.appearance ?? config.appearance,
    }
    const hidden = (draft.hide ?? config.hide.join(',')).split(',').filter(Boolean)
    const sameSet = (a: string, b: string) => a.split(',').filter(Boolean).sort().join() === b.split(',').filter(Boolean).sort().join()
    const dirty = Object.entries(draft).some(([field, value]) =>
      value === undefined ? false
      : field === 'key' ? Boolean(value.trim())
      : field === 'hide' ? !sameSet(value, config.hide.join(','))
      : value !== String((config as unknown as Record<string, unknown>)[field] ?? ''))
    const opts = (values: readonly string[]) => values.map(value => ({ value, label: value }))
    const head = (key: string, text: string) => <Text key={key} bold color={accent()}>{text}</Text>
    const row = (key: string, title: string, about: string, control: RenderChildren) => (
      <Box key={key} flexDirection="row" alignItems="center" justifyContent="space-between" gap={2}>
        <Box flexDirection="column" flexShrink={1}>
          <Text color={isLight() ? undefined : '#ffffff'}>{title}</Text>
          <Text dimColor wrap="wrap">{about}</Text>
        </Box>
        <Box flexShrink={0}>{control}</Box>
      </Box>
    )
    const onOff = (key: string, isOn: boolean, press: () => unknown) =>
      pressable(key, switchSvg(isOn), 40, 22, isOn ? 'On' : 'Off', press) ?? <Button key={key} variant={isOn ? 'primary' : 'secondary'} label={isOn ? 'On' : 'Off'} onPress={press} />
    const flip = (part: Hideable) => () => {
      const off = hidden.includes(part)
      return set('hide')((off ? hidden.filter(h => h !== part) : [...hidden, part]).join(','))
    }
    const pick = (key: string, value: string, options: { value: string; label: string }[], onSelect: (x: string) => unknown) => (
      <Select key={key} value={value} options={options} onSelect={onSelect} />
    )
    // One group's place: how much it shows, which line, and the start or end of it. A line holds one group at each end, so the
    // choices another group has taken are not offered.
    const slotKeys = ['mainPos', 'ctxPos', 'detailRows', 'where'] as const
    const modeOf = { mainPos: 'mainMode', ctxPos: 'ctxMode', detailRows: 'useMode', where: 'whereMode' } as const
    // A group set to join sits in the frame of the one before it (the groups in this order), so it has no place of its own.
    const joinKey = { ctxPos: 'ctxJoin', detailRows: 'useJoin', where: 'whereJoin' } as const
    // The groups in the order the line shows them (groupOrder holds the line's own ids).
    const idOf = { mainPos: 'main', ctxPos: 'ctx', detailRows: 'use', where: 'where' } as const
    const lineKey = { mainPos: 'mainLine', ctxPos: 'ctxLine', detailRows: 'useLine', where: 'whereLine' } as const
    const ordered = String(v.groupOrder).split(',').map(id => slotKeys.find(k => idOf[k] === id)!).filter(Boolean)
    const before = (k: (typeof slotKeys)[number]) => ordered.slice(0, ordered.indexOf(k))
    const joinedEff = (k: (typeof slotKeys)[number]) => k !== 'mainPos' && v[joinKey[k]] === 'on' && before(k).some(p => v[modeOf[p]] !== 'hidden')
    // Look tab: a map of the lines (tap a group, then tap an empty spot) and one card per group. The line and the
    // start or end are the same four fields as before (mainPos, ctxPos, detailRows, where), so nothing new is saved.
    const GROUPS = [
      { key: 'mainPos', title: '✦ Effort and model' },
      { key: 'ctxPos', title: '🧠 Context' },
      { key: 'detailRows', title: '🕚 Usage' },
      { key: 'where', title: '📁 Project and branch' },
    ] as const
    type GroupKey = (typeof slotKeys)[number]
    const shown = (k: GroupKey) => v[modeOf[k]] !== 'hidden'
    const nameOf = (k: GroupKey) => GROUPS.find(g => g.key === k)!.title
    const openNow = lookOpenNow as GroupKey | ''
    const choose = async (k: GroupKey | '') => { await update($, lookOpen, () => k); $.ui.invalidate('ui.render') }
    // One row of buttons, the picked one filled.
    const segment = (key: string, value: string, options: { value: string; label: string }[], onSelect: (x: string) => unknown) => (
      <Box key={key} flexDirection="row" gap={1}>
        {options.map(o => <Button key={`${key}-${o.value}`} variant={o.value === value ? 'primary' : 'secondary'} label={o.label} onPress={() => onSelect(o.value)} />)}
      </Box>
    )
    // A new line, or next to the group before it. The first group shown always starts the line, so it has no choice.
    const placeRows = (key: GroupKey) => {
      if (joinedEff(key) || !before(key).some(p => shown(p))) return []
      const isNew = v[lineKey[key]] === 'new'
      return [row(`${key}-line`, 'New line', 'Off: next to the group above', onOff(`${key}-line`, isNew, () => set(lineKey[key])(isNew ? 'same' : 'new')))]
    }
    // One step up or down in the line's order.
    const moveGroup = (key: GroupKey, d: number) => {
      const ids = ordered.map(k => idOf[k])
      const i = ids.indexOf(idOf[key]), j = i + d
      if (j < 0 || j >= ids.length) return
      ;[ids[i], ids[j]] = [ids[j]!, ids[i]!]
      return set('groupOrder')(ids.join(','))
    }
    const joinRow = (key: GroupKey) => {
      if (key === 'mainPos' || !before(key).some(p => shown(p))) return []
      const jk = joinKey[key]
      return [row(jk, 'Join the group above', 'Same frame as the group above it', onOff(jk, v[jk] === 'on', () => set(jk)(v[jk] === 'on' ? 'off' : 'on')))]
    }
    // The items of a group: on or off, and a step up or down in the order they show.
    const itemRows = (orderKey: 'ctxOrder' | 'useOrder' | 'whereOrder', defs: Record<string, { label: string; on: boolean; toggle: () => unknown; show?: boolean }>) => {
      const full = String(v[orderKey]).split(',')
      const list = full.filter(id => defs[id] && defs[id]!.show !== false)
      const move = (id: string, d: number) => {
        const to = list[list.indexOf(id) + d]
        if (!to) return
        const next = [...full]
        const x = next.indexOf(id), y = next.indexOf(to)
        ;[next[x], next[y]] = [next[y]!, next[x]!]
        set(orderKey)(next.join(','))
      }
      return list.map(id => row(`${orderKey}-${id}`, defs[id]!.label, '',
        <Box key={`${orderKey}-${id}-b`} flexDirection="row" alignItems="center" gap={1}>
          {onOff(`${orderKey}-${id}-on`, defs[id]!.on, defs[id]!.toggle)}
          <Button key={`${orderKey}-${id}-u`} variant="secondary" label="▲" onPress={() => move(id, -1)} />
          <Button key={`${orderKey}-${id}-d`} variant="secondary" label="▼" onPress={() => move(id, 1)} />
        </Box>))
    }
    const flipOn = (field: 'showCost' | 'showLines' | 'ctxPct' | 'ctxTokens' | 'use5h' | 'use7d' | 'whereName' | 'whereBranch' | 'whereGit') => () => set(field)(v[field] === 'on' ? 'off' : 'on')
    const groupBody = (k: GroupKey) => {
      if (k === 'mainPos') return [row('mainMode', 'Show', 'Detailed, Compact or Hidden', pick('mainMode', String(v.mainMode), [{ value: 'detailed', label: 'Detailed' }, { value: 'compact', label: 'Compact' }, { value: 'hidden', label: 'Hidden' }], set('mainMode'))), ...placeRows(k)]
      if (k === 'ctxPos') return [...joinRow(k), ...placeRows(k), ...itemRows('ctxOrder', {
        time: { label: '⏳ Time', on: !hidden.includes('timer'), toggle: flip('timer') },
        cost: { label: '💰 Cost', on: v.showCost === 'on', toggle: flipOn('showCost') },
        lines: { label: '± Lines', on: v.showLines === 'on', toggle: flipOn('showLines') },
        pct: { label: '🧠 Share used', on: v.ctxPct === 'on', toggle: flipOn('ctxPct') },
        tokens: { label: '🞚 Tokens', on: v.ctxTokens === 'on', toggle: flipOn('ctxTokens') },
      })]
      if (k === 'detailRows') return [...joinRow(k), ...placeRows(k), ...itemRows('useOrder', {
        five: { label: '🕚 5h window', on: v.use5h === 'on', toggle: flipOn('use5h') },
        seven: { label: '📅 7d window', on: v.use7d === 'on', toggle: flipOn('use7d') },
      }),
        ...(v.useMode === 'hidden' ? [] : [row('usePct', '% Share', 'The share used', onOff('usePct', v.usePct === 'on', () => set('usePct')(v.usePct === 'on' ? 'off' : 'on')))]),
        ...(v.useMode !== 'detailed' ? [] : [
          row('useBar', '▰ Bar', 'The bar', onOff('useBar', v.useBar === 'on', () => set('useBar')(v.useBar === 'on' ? 'off' : 'on'))),
          row('useReset', '↻ Reset', 'The time until reset', onOff('useReset', v.useReset === 'on', () => set('useReset')(v.useReset === 'on' ? 'off' : 'on'))),
        ]),
        statusRow()]
      return [...joinRow(k), ...placeRows(k), ...itemRows('whereOrder', {
        name: { label: '📁 Project', on: v.whereName === 'on', toggle: flipOn('whereName') },
        branch: { label: '🌿 Branch', on: v.whereBranch === 'on', toggle: flipOn('whereBranch') },
        git: { label: '✎ Git status', on: v.whereGit === 'on', toggle: flipOn('whereGit') },
      })]
    }
    // The VS Code status bar shows the usage on its own, so its switch stays even with the Usage group off.
    const statusRow = () => row('statusUsage', 'In the status bar', '5h and 7d in the VS Code status bar',
      onOff('statusUsage', v.statusUsage === 'on', () => set('statusUsage')(v.statusUsage === 'on' ? 'off' : 'on')))
    const groupCard = (g: (typeof GROUPS)[number]) => {
      const k = g.key
      const vis = shown(k)
      const open = openNow === k
      const at = !vis ? 'hidden' : joinedEff(k) ? 'with the group above' : !before(k).some(p => shown(p)) || v[lineKey[k]] === 'new' ? 'new line' : 'same line'
      return (
        <Box key={`card-${k}`} flexDirection="column" gap={1} paddingX={1} borderStyle="round" borderColor={open ? accent() : '#3a3a44'}>
          <Box flexDirection="row" alignItems="center" justifyContent="space-between" gap={2}>
            <Button key={`card-${k}-h`} plain label={`${open ? '▾' : '▸'} ${g.title}`} onPress={() => choose(open ? '' : k)} />
            <Text dimColor wrap="truncate">{at}</Text>
            <Box flexDirection="row" alignItems="center" gap={1}>
              <Button key={`card-${k}-up`} variant="secondary" label="▲" onPress={() => moveGroup(k, -1)} />
              <Button key={`card-${k}-down`} variant="secondary" label="▼" onPress={() => moveGroup(k, 1)} />
              {onOff(`vis-${k}`, vis, async () => { await set(modeOf[k])(vis ? 'hidden' : 'detailed'); if (!vis && !open) await choose(k) })}
            </Box>
          </Box>
          {open && (vis || k === 'detailRows') ? <Box key={`card-${k}-b`} flexDirection="column" gap={1}>{vis ? groupBody(k) : [statusRow()]}</Box> : null}
        </Box>
      )
    }
    const subTabs = (
      <Box key="look-sub" flexDirection="row" gap={1}>
        {([['groups', 'Groups'], ['style', 'Style'], ['buttons', 'Buttons']] as const).map(([id, label]) => (
          <Button key={`sub-${id}`} variant={lookSubNow === id ? 'primary' : 'secondary'} label={label}
            onPress={async () => { await update($, lookSub, () => id); $.ui.invalidate('ui.render') }} />))}
      </Box>
    )
    const styleRows = (full: boolean) => [
      ...(full ? [row('frame', 'Frame', 'What wraps each group of the line',
          pick('frame', v.frame, [{ value: 'none', label: 'None' }, { value: 'square', label: '[ ]' }, { value: 'angle', label: '⟨ ⟩' }, { value: 'dangle', label: '⟪ ⟫' }, { value: 'tort', label: '⦗ ⦘' }, { value: 'round2', label: '⟮ ⟯' }, { value: 'border', label: 'Border' }, { value: 'boxsingle', label: 'Box ┌─┐' }, { value: 'boxround', label: 'Box round ╭─╮' }, { value: 'boxdouble', label: 'Box double ╔═╗' }, { value: 'boxbold', label: 'Box bold ┏━┓' }], set('frame'))), row('sep', 'Separator', 'Between the items of a group',
          pick('sep', v.sep, [{ value: 'none', label: 'None' }, { value: 'dot', label: 'Dot ·' }, { value: 'bigdot', label: 'Bullet •' }, { value: 'bar', label: 'Bar |' }, { value: 'thickbar', label: 'Thick bar ┃' }, { value: 'double', label: 'Double bar ‖' }, { value: 'tdots', label: 'Dotted bar ⁞' }, { value: 'dashed', label: 'Dashed bar ┆' }, { value: 'slashes', label: 'Triple bar ⫼' }, { value: 'slash', label: 'Slash /' }], set('sep'))), row('groupSep', 'Group separator', 'Between the groups of the line',
          pick('groupSep', v.groupSep, [{ value: 'space', label: 'Space' }, { value: 'dot', label: 'Dot ·' }, { value: 'bigdot', label: 'Bullet •' }, { value: 'bar', label: 'Bar |' }, { value: 'thickbar', label: 'Thick bar ┃' }, { value: 'double', label: 'Double bar ‖' }, { value: 'tdots', label: 'Dotted bar ⁞' }, { value: 'dashed', label: 'Dashed bar ┆' }, { value: 'slashes', label: 'Triple bar ⫼' }, { value: 'slash', label: 'Slash /' }], set('groupSep')))] : []),
      row('appearance', 'Appearance', 'Light or dark',
          pick('appearance', v.appearance, [{ value: 'auto', label: 'Match Claude Code' }, { value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }], set('appearance'))), row('theme', 'Theme', 'Accent colour',
          pick('theme', v.theme, [{ value: 'violet', label: 'Violet' }, { value: 'orange', label: 'Claude orange' }, { value: 'rose', label: 'Cherry blossom' }], set('theme'))), row('t-reason', 'Judge line', 'Who picked the effort and how sure', onOff('t-reason', !hidden.includes('reason'), flip('reason'))),
    ]
    const stops = [-2, -1, 0, 1, 2].map(n =>
      pressable(`bias${n}`, stopSvg(n === v.bias), 28, 24, String(n), () => set('bias')(String(n))) ??
      <Button key={`bias${n}`} variant={n === v.bias ? 'primary' : 'secondary'} label={n === v.bias ? '◉' : '○'} onPress={() => set('bias')(String(n))} />)
    const close = async () => {
      await update($, settingsDraft, () => ({}))
      await update($, judgeTest, () => null)
      await update($, settingsOpen, () => false)
      setSettingsPaneAsked(false)
      await closeSettingsPane($)
      $.ui.invalidate('ui.render')
    }
    return (
      <Box key="settings-pane" flexDirection="column" gap={1} paddingX={1}>
        <Box flexDirection="row" alignItems="center" gap={2}>
          {'Svg' in t ? <t.Svg source={SETTINGS_TITLE} alt="promptpacer" width={188} height={36} /> : <Text bold>promptpacer</Text>}
          {ownVersion ? <Text color="#6b6b73">v{ownVersion}</Text> : null}
        </Box>
        <Box key="tabs" flexDirection="row" flexWrap="wrap" gap={1}>
          {([['effort', 'Effort'], ['model', 'Model'], ['alerts', 'Alerts'], ['look', 'Look'], ['judge', 'Judge']] as const).map(([id, label]) => {
            const press = async () => { await update($, settingsTab, () => id); $.ui.invalidate('ui.render') }
            const w = 22 + label.length * 8
            return pressable(`tab-${id}`, chipSvg(label, tab === id, w), w, 26, label, press) ??
              <Button key={`tab-${id}`} variant={tab === id ? 'primary' : 'secondary'} label={label} onPress={press} />
          })}
        </Box>
        {tab === 'effort' ? <Box key="tab-effort" flexDirection="column" gap={1}>
        <Box key="bias" flexDirection="column" paddingY={1}>
          <Text color={isLight() ? undefined : '#ffffff'}>Lean</Text>
          <Text dimColor wrap="wrap">{`${BIAS_WORDS[v.bias + 2]}: tips close calls toward cheaper or smarter`}</Text>
          <Box flexDirection="row" alignItems="center" gap={1}>
            <Text dimColor>Cheaper</Text>
            <Box flexDirection="row" alignItems="center" gap={1}>{stops}</Box>
            <Text dimColor>Smarter</Text>
          </Box>
        </Box>
        {row('floor', 'Minimum', 'Never think less than this', pick('floor', v.floor, opts(EFFORTS), set('floor')))}
        {row('ceiling', 'Maximum', 'Never think more than this', pick('ceiling', v.ceiling, opts(EFFORTS), set('ceiling')))}
        {row('helpers', 'Helpers', v.helpers === 'on' ? "The judge picks each subagent's effort" : "Subagents run at the chat's effort",
          onOff('helpers', v.helpers === 'on', () => set('helpers')(v.helpers === 'on' ? 'off' : 'on')))}
        <Box key="sim" flexDirection="column" gap={0}>
          <Text bold color={accent()}>What the judge would do with this</Text>
          {([['rename a variable', 'low', 0.95], ['fix the login bug', 'medium', 0.7], ['refactor the payment module', 'high', 0.6], ['migrate the database with no downtime', 'xhigh', 0.8], ['design the new architecture', 'max', 0.9]] as const).map(([what, judged, sure]) => {
            const done = bounded(tipped(judged as Effort, sure, v.bias), v.floor as Effort, v.ceiling as Effort)
            return (
              <Box key={`sim-${what}`} flexDirection="row" justifyContent="space-between" gap={2}>
                <Text dimColor wrap="truncate">{what}</Text>
                <Text color={VS_EFFORT[done].color} bold>{done === judged ? done : `${judged} → ${done}`}</Text>
              </Box>
            )
          })}
        </Box>
        </Box> : null}
        {tab === 'model' ? <Box key="tab-model" flexDirection="column" gap={1}>
        {row('modelAuto', 'Cheaper when it can', 'Simple prompts may run on Haiku or Sonnet. Experimental: the other model rereads the chat.',
          onOff('modelAuto', v.modelAuto === 'on', () => set('modelAuto')(v.modelAuto === 'on' ? 'off' : 'on')))}
        {row('compactWith', 'Compact with', 'Which model writes a compaction',
          pick('compactWith', v.compactWith, [...COMPACT_WRITERS.map(w => ({ value: w.value, label: w.long })), { value: 'session', label: "Chat's model" }], set('compactWith')))}
        {row('compactNow', '⭳ Compact', 'Closes this panel and opens the compact bar',
          <Button key="compactNow" variant="secondary" label="Compact now" onPress={async () => { await close(); await openCompact($, e) }} />)}
        {row('handoffNow', '⇄ Handoff', 'Closes this panel and opens the handoff bar',
          <Button key="handoffNow" variant="secondary" label="Handoff now" onPress={async () => { await close(); await openHandoffBar($) }} />)}
        </Box> : null}
        {tab === 'alerts' ? <Box key="tab-alerts" flexDirection="column" gap={1}>
        {row('skill', 'Handoff skill', 'Who writes the handoff',
          pick('skill', v.handoffSkill || '-', [{ value: '-', label: 'promptpacer (built in)' },
            ...[...new Set([...(v.handoffSkill ? [v.handoffSkill] : []), ...skillNames])].map(name => ({ value: name, label: `/${name}` }))],
            x => set('handoffSkill')(x === '-' ? '' : x)))}
        {row('hbutton', '⇄ Handoff button', 'When the button shows',
          pick('hbutton', v.handoffButton, [{ value: 'advised', label: 'When advised' }, { value: 'always', label: 'Always' }], set('handoffButton')))}
        {row('swampAt', 'Compact alert at', 'Share of context that raises the alert',
          pick('swampAt', v.swampAt, SWAMP_STEPS.map(n => ({ value: String(n), label: `${n}%` })), set('swampAt')))}
        {row('a-swamp', 'Context alert', 'Suggest compacting', onOff('a-swamp', !hidden.includes('swamp'), flip('swamp')))}
        {row('a-hot', 'Running low alert', 'A usage limit is close', onOff('a-hot', !hidden.includes('hot'), flip('hot')))}
        {row('a-cold', 'Cold cache alert', 'The prompt cache went cold', onOff('a-cold', !hidden.includes('cold'), flip('cold')))}
        </Box> : null}
        {tab === 'look' ? <Box key="tab-look" flexDirection="column" gap={1}>
        {row('layout', 'Look', 'Show the line or hide it',
          pick('layout', v.layout === 'off' ? 'off' : 'on', [{ value: 'on', label: 'Visible' }, { value: 'off', label: 'Hidden' }], x => set('layout')(x === 'off' ? 'off' : v.layout === 'off' ? 'default' : v.layout)))}
        {v.layout === 'off' ? styleRows(false) : [
          subTabs,
          lookSubNow === 'groups' ? <Box key="look-groups" flexDirection="column" gap={1}>
            {ordered.map(k => groupCard(GROUPS.find(g => g.key === k)!))}
          </Box> : null,
          lookSubNow === 'style' ? <Box key="look-style" flexDirection="column" gap={1}>{styleRows(true)}</Box> : null,
          lookSubNow === 'buttons' ? <Box key="look-buttons" flexDirection="column" gap={1}>
            {row('btnAuto', '⚡ Auto button', 'Turns Auto on and off. It is also in the Judge tab',
          onOff('btnAuto', v.btnAuto === 'on', () => set('btnAuto')(v.btnAuto === 'on' ? 'off' : 'on')))}
            {row('btnCompact', '⭳ Compact button', 'Compacts the chat',
          onOff('btnCompact', v.btnCompact === 'on', () => set('btnCompact')(v.btnCompact === 'on' ? 'off' : 'on')))}
            {row('btnSettings', '⚙ Settings button', 'Opens this panel. Without it, type /promptpacer settings',
          onOff('btnSettings', v.btnSettings === 'on', () => set('btnSettings')(v.btnSettings === 'on' ? 'off' : 'on')))}
          </Box> : null,
        ]}
        </Box> : null}
        {tab === 'judge' ? <Box key="tab-judge" flexDirection="column" gap={1}>
        {row('auto', '⚡ Effort', "Auto: the judge picks it for each prompt. Chat's effort: Claude Code's own, no judge",
          pick('auto', autoNow ? 'auto' : 'chat', [{ value: 'auto', label: 'Auto' }, { value: 'chat', label: "Chat's effort" }], async x => {
            if ((x === 'auto') !== autoNow) await toggleAutoEffort($)
            $.ui.invalidate('ui.render')
          }))}
        {row('judge', 'Judge', 'Haiku judges prompts and handoffs. Add Jev for quicker effort calls.',
          pick('judge', v.judge === 'haiku' ? 'haiku' : 'auto', [{ value: 'auto', label: hasKey ? 'Haiku + Jev' : 'Haiku (Jev if added)' }, { value: 'haiku', label: 'Haiku only' }], x => set('judge')(x === 'haiku' ? 'haiku' : 'auto')))}
        {v.judge !== 'haiku' ? row('key', 'Jev key', hasKey ? 'Key saved. Paste to replace' : 'Paste a TypeSafe key',
          <Input key="key" placeholder="key" value={draft.key ?? ''} submitLabel="ok" onInput={set('key')} onSubmit={set('key')} />) : null}
        {row('test', 'Test the judge', tested && tested.ok !== null ? `${tested.ok ? '✓' : '✗'} ${tested.text}` : 'Check that it answers',
          <Button key="test" variant="secondary" label={tested?.ok === null ? 'Testing…' : 'Test'} onPress={async () => {
            if (tested?.ok === null) return
            await update($, judgeTest, () => ({ ok: null, text: '' }))
            $.ui.invalidate('ui.render')
            const result = await testJudge($, v.judge, draft.key ?? '')
            await update($, judgeTest, () => result)
            $.ui.invalidate('ui.render')
          }} />)}
        </Box> : null}
        {head('h-about', 'About')}
        <Box flexDirection="row" gap={2} alignItems="center">
          {checking && checking.startsWith('update') ? (
            <Button key="update" variant="primary" label={`Update to ${checking.slice(6)}`} onPress={() => void checkUpdateNow($)} />
          ) : (
            <Button key="check" plain label="Check for updates" onPress={() => void checkUpdateNow($)} />
          )}
          <Button key="bug" plain label="Report a bug" onPress={async () => {
            // Copied, not opened: xdg-open exists only on Linux, and in VS Code Remote it would open on the server.
            const url = ownVersion ? `${REPORT_BUG_URL}?body=${encodeURIComponent(`promptpacer ${ownVersion}\n\n`)}` : REPORT_BUG_URL
            const r = await $.ui.copy({ text: url, surface: e.surface }).catch(() => ({ isCopied: false as const }))
            $.ui.toast(r.isCopied ? `Bug report link copied: ${url}` : `promptpacer: report a bug at ${url}`)
          }} />
          <Button key="close" plain label="Close" onPress={close} />
        </Box>
        {upNote ? <Text key="upstream-note" dimColor wrap="wrap">{upNote}</Text> : null}
        {dirty ? (
          <Box key="save-foot" flexDirection="row" alignItems="center" justifyContent="flex-end" gap={2}>
            <Text dimColor>unsaved changes</Text>
            <Button key="save-bottom" variant="primary" label="Save" onPress={() => saveDraft($, true)} />
          </Box>
        ) : null}
      </Box>
    )
  })

  // Above the prompt: the terminal's rows (effort steps, Auto, and the model row when it is switched on).
  // On desktop nothing is drawn here, except the question when the judge suggests another model.
  // Draws the bands and the settings panel. Counted and guarded so /promptpacer debug can say whether the app asks
  // for it at all and whether drawing failed: an error here otherwise only leaves the slot empty.
  // The pane's own cross: the settings are closed for good. They stayed "open" in the chat's state, and the next reload (one
  // is made by every save in ANY chat) drew the pane again, in a chat where nobody had asked for it.
  on('ui.close', async ($, e, next) => {
    try {
      if (e.id === SETTINGS_PANE && e.origin.kind === 'person') {
        await update($, settingsDraft, () => ({}))
        await update($, settingsOpen, () => false)
        setSettingsPaneAsked(false)
      }
    } catch {
      // The close goes on whatever this did.
    }
    return next(e)
  })
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // Setup changes a reload cut off are saved from here: the reloaded plugin draws before anything else runs.
    void drainSetupSave($).catch(() => undefined)
    void afterLoad($).catch(() => undefined)
    await restoreCache($).catch(() => undefined)
    setRenderCalls(renderCalls + 1)
    setLastRenderAt(Date.now())
    void refreshAppearance($).catch(() => undefined)
    setLastRenderProps(JSON.stringify(e.props).slice(0, 200))
    renderLog.push(`${new Date(lastRenderAt).toISOString()} ${loadedSession} ${lastRenderProps}`)
    if (!firstDrawLogged) {
      setFirstDrawLogged(true)
      renderLog.push(`${new Date().toISOString()} ${loadedSession} first draw asked ${lastRenderAt - loadedAt} ms after load`)
      void writeRenderLog($).catch(() => undefined)
    }
    try {
    if (e.props.hasSurvey) {
      setLastRenderBranch('stepped aside: the app has a survey in this spot')
      return next(e)
    }
    const asked = await $.store.get('openSettingsAt')
    // An empty id (a chat that has not got its id yet, as right after a reload) never matches: two unknowns are not the same chat.
    const myId = await $.session.id().catch(() => '')
    const askedHere =
      asked && typeof asked === 'object' && myId && (asked as { session?: string }).session === myId
        ? (asked as { at: number }).at
        : null
    if (typeof askedHere === 'number') {
      await $.store.set('openSettingsAt', null)
      if (Date.now() - askedHere < 60_000) setSettingsOpenedAt(Math.max(settingsOpenedAt, askedHere))
      if (Date.now() - askedHere < 60_000 && !(await read($, settingsOpen))) await update($, settingsOpen, () => true)
    }
    setLastRenderBranch((await read($, settingsOpen)) ? 'drew the settings panel' : 'drew a band or nothing')
    const { Box, Text, Button, Svg, Link } = themedEls($.ui.resolve(e))
    // VS Code: the settings open as a pane (hook below); the dashboard keeps drawing here.
    const inPane = e.surface === 'vscode'
    if (inPane) {
      // A save (in any chat) reloads every chat: one that asked for the settings before it must not open the pane again.
      // Read-only here (a render may not write state); session.start clears the state itself.
      const savedAtNow = (await $.store.get('settingsSavedAt').catch(() => null)) as number | null
      const staleAsk = typeof savedAtNow === 'number' && Date.now() - savedAtNow < 60_000 && savedAtNow > settingsOpenedAt
      // The pane opens only when asked for in this chat a moment ago: a chat whose state still says open from long ago
      // (the pane gone without a ui.close) must not pop it up on a reload.
      const askedNow = Date.now() - settingsOpenedAt < 60_000
      if ((await read($, settingsOpen)) && !staleAsk && (askedNow || settingsPaneAsked)) {
        if (!settingsPaneAsked) {
          setSettingsPaneAsked(true)
          await $.ui.open({ id: SETTINGS_PANE, title: 'promptpacer settings', focus: true, closeOnEscape: true, rows: 24 }).catch(() => undefined)
        }
      } else setSettingsPaneAsked(false)
    }
    // The settings panel: a branded header bar, then one compact row per setting, a dim hint at the end of each row.
    if (!inPane && (await read($, settingsOpen))) {
      // The app gives this slot maxRows rows and drops a taller tree whole, without a word. With gaps the panel is 12
      // rows (2 border, 2 header, 4 settings, 4 gaps); without, 7.
      const roomy = (typeof e.props.maxRows === 'number' ? e.props.maxRows : 12) >= 12
      const { Input, Select } = themedEls($.ui.resolve(e))
      const opts = (values: readonly string[]) => values.map(value => ({ value, label: value }))
      // The skills and commands installed here, to pick the handoff writer from: no typing, no file paths. A plugin
      // cannot open a file dialog, and a skill is run by its name anyway.
      const skillNames = await read($, installedSkills)
      const hasKey = Boolean(await jevKey($).catch(() => undefined))
      // A plain button with its own handler: a dismiss-role button may be taken by the app before onPress runs.
      const checking = await read($, updateCheck)
      const close = async () => {
        await update($, settingsDraft, () => ({}))
        await update($, judgeTest, () => null)
        await update($, settingsCard, () => null)
        await update($, settingsOpen, () => false)
        $.ui.invalidate('ui.render')
      }
      // The panel shows the draft over the saved settings; every control writes to the draft only.
      const draft = await read($, settingsDraft)
      const tested = await read($, judgeTest)
      const card = await read($, settingsCard)
      const openCard = (to: SettingsCard | null) => async () => {
        await update($, settingsCard, () => to)
        $.ui.invalidate('ui.render')
      }
      const set = (field: keyof SettingsDraft) => async (value: string) => {
        await update($, settingsDraft, d => ({ ...d, [field]: value }))
        $.ui.invalidate('ui.render')
      }
      const shown = {
        bias: draft.bias !== undefined ? Number(draft.bias) : config.bias,
        floor: (draft.floor ?? config.floor) as Effort,
        ceiling: (draft.ceiling ?? config.ceiling) as Effort,
        judge: (draft.judge ?? config.judge) as JudgeConfig['judge'],
        handoffAfter: draft.handoffAfter ?? config.handoffAfter,
        handoffSkill: draft.handoffSkill ?? config.handoffSkill,
        swampAt: draft.swampAt ?? String(config.swampAt),
        layout: draft.layout ?? config.layout,
        compactWith: draft.compactWith ?? config.compactWith,
        handoffButton: draft.handoffButton ?? config.handoffButton,
        modelAuto: draft.modelAuto ?? config.modelAuto,
        helpers: draft.helpers ?? config.helpers,
        theme: draft.theme ?? config.theme,
        appearance: draft.appearance ?? config.appearance,
      }
      // The Helpers switch slides like Auto's: the time it flipped, seen by the draw after the click.
      const helpersNow = await $.clock.now()
      if (helpersSeen !== undefined && helpersSeen !== shown.helpers) helpersFlipAt = helpersNow
      setHelpersSeen(shown.helpers)
      // Dirty only while the draft differs from what is saved: a control set back to its saved value is no change.
      const sameSet = (a: string, b: string) => a.split(',').filter(Boolean).sort().join() === b.split(',').filter(Boolean).sort().join()
      const dirty = Object.entries(draft).some(([field, value]) =>
        value === undefined ? false
        : field === 'key' ? Boolean(value.trim())
        : field === 'hide' ? !sameSet(value, config.hide.join(','))
        : value !== String((config as unknown as Record<string, unknown>)[field] ?? ''))
      const hidden = (draft.hide ?? config.hide.join(',')).split(',').filter(Boolean)
      const judgeName = shown.judge === 'haiku' ? 'Haiku' : hasKey || shown.judge === 'jev' ? 'Haiku + Jev' : 'Haiku'
      const summaries: Record<SettingsCard, string> = {
        effort: `${BIAS_WORDS[shown.bias + 2]} · ${shown.floor} to ${shown.ceiling}${shown.helpers === 'on' ? ' · helpers' : ''}`,
        model: shown.modelAuto === 'on' ? 'Cheaper when it can' : "Always the chat's",
        judge: tested && tested.ok !== null ? `${judgeName} · ${tested.ok ? 'working' : 'failing'}` : judgeName,
        handoff: `${shown.handoffSkill ? `/${shown.handoffSkill}` : 'Built in'} · compact alert at ${shown.swampAt}%`,
        show: `${shown.layout === 'minimal' ? 'Compact' : shown.layout === 'off' ? 'No band' : 'Detailed'} · ${2 - ['timer', 'reason'].filter(h => hidden.includes(h)).length} of 2 on`,
      }
      // The cache timer, the judge's line (who picked and how sure) and the three alerts can be switched off here (an
      // alert's ✕ only closes it for now); the rest is the mod itself. A ticked box in plain text, dim when off: lighter than a row of white buttons.
      const box = ([part, label]: readonly [Hideable, string]) => {
        const off = hidden.includes(part)
        const after = off ? hidden.filter(h => h !== part) : [...hidden, part]
        return (
          <Button key={`show-box-${part}`} plain dimColor={off} label={`${off ? '☐' : '☑'}︎ ${label}`}
            onPress={() => set('hide')(after.join(','))} />
        )
      }
      const toggles = ([['timer', 'Cache timer'], ['reason', 'Judge line']] as const).map(box)
      // The alerts sit in the Handoff card, next to the share of context the context alert waits for.
      const alertToggles = ([['swamp', 'Context alert'], ['hot', 'Running low alert'], ['cold', 'Cold cache alert']] as const).map(box)
      // The slider: five stops, the marker on the one in force. No animation, a click moves it.
      const track: RenderChildren[] = []
      for (const n of [-2, -1, 0, 1, 2]) {
        if (n > -2) track.push(<Text key={`t${n}`} dimColor>─</Text>)
        track.push(<Button key={`bias${n + 2}`} plain label={n === shown.bias ? '◉' : '○'} onPress={() => set('bias')(String(n))} />)
      }
      // The terminal has no art and few rows: no gaps, one row under the title.
      const term = e.surface === 'terminal'
      const iconKind = { [ICON_EFFORT]: 'effort', [ICON_JUDGE]: 'judge', [ICON_HANDOFF]: 'handoff', [ICON_SHOW]: 'show' } as const
      const row = (key: string, label: string, icon: string, children: RenderChildren[]) => (
        <Box key={key} flexDirection="row" gap={1} alignItems="center">
          <Box width={13} flexShrink={0} flexDirection="row" gap={1} alignItems="center">
            <Box flexShrink={0} width={2} alignItems="center">
              {Svg && !term ? (
                <Svg source={rowIconSvg(iconKind[icon as keyof typeof iconKind], DASH_DIM)} alt={label} width={14} height={14} />
              ) : (
                <Text color={accent()}>{icon}</Text>
              )}
            </Box>
            <Text dimColor>{label}</Text>
          </Box>
          <Box flexDirection="row" flexWrap="wrap" gap={1} alignItems="center" flexShrink={1}>
            {children}
          </Box>
        </Box>
      )
      // The terminal's dropdown opens its list inside the wrapping row, which jumps the layout and is hard to click.
      // There a short list is a row of buttons, the picked one boxed; a long one (the skills) stays a dropdown.
      type Pick = { key: string; label?: string; value: string; options: { value: string; label: string }[]; onSelect: (v: string) => unknown }
      const pick = (p: Pick) => term && p.options.length <= 5 ? (
        <Box key={p.key} width="100%" flexDirection="row" flexWrap="wrap" columnGap={1} alignItems="center">
          {p.label ? <Text key={`${p.key}-label`} dimColor>{p.label}</Text> : null}
          {p.options.map(o => o.value === p.value ? (
            <Button key={`${p.key}-${o.value}`} variant="secondary" label={o.label} onPress={() => p.onSelect(o.value)} />
          ) : (
            <Button key={`${p.key}-${o.value}`} plain dimColor label={o.label} onPress={() => p.onSelect(o.value)} />
          ))}
        </Box>
      ) : (
        <Select key={p.key} label={p.label} value={p.value} options={p.options} onSelect={p.onSelect} />
      )
      const field = (key: string, input: RenderChildren, width: number) => (
        <Box key={key} width={width} flexShrink={1}>
          {input}
        </Box>
      )
      // One column, a row per setting, its hint at the end. The header is three absolute layers, drawn in order (bar and
      // art, then the title, then the buttons): an absolute layer covers whatever is in the flow, so nothing of the
      // header is in the flow but a spacer that keeps its row free.
      if (probeLevel === 1) {
        return (
          <Box key="probe" borderStyle="round" borderColor={brandEdge()} paddingX={1}>
            <Text>promptpacer probe 1: a bare box</Text>
          </Box>
        )
      }
      // Probe 2 keeps only the frame and header; probe 3 keeps the rows of buttons and text, no pickers or fields.
      const frameOnly = probeLevel === 2
      const bare = probeLevel === 3
      // Desktop keeps title and buttons as absolute layers straight under the panel; the terminal gets a wrapping row.
      const headRow = (kids: RenderChildren[]) => term
        ? <Box key="settings-head" flexDirection="row" flexWrap="wrap" justifyContent="space-between" columnGap={2}>{kids}</Box>
        : kids
      const bugUrl = ownVersion ? `${REPORT_BUG_URL}?body=${encodeURIComponent(`promptpacer ${ownVersion}\n\n`)}` : REPORT_BUG_URL
      return (
        // The dashboard's look: the neutral band and its quiet edge, purple only on the star, no art behind the rows (it
        // made them busy). The entrance
        // sweep plays once, behind everything, as the panel opens.
        <Box key="settings" position="relative" flexDirection="column" gap={roomy && !term ? 1 : 0} paddingX={term ? 1 : 2} overflow="hidden"
          backgroundColor={DASH_BG} borderStyle="round" borderColor={DASH_EDGE}>
          {term ? null : introLayer({ Box, Svg }, 'settings', await introShows($, 'settings'))}
          {/* The top bar: barely a shade lighter than the band, holding the title, Save and the cross. */}
          {!term ? (
            <Box key="settings-bar" position="absolute" top={-1} left={0} right={0} height={3.5} overflow="hidden" backgroundColor={DASH_HEAD}>
              {/* The mark, big, tilted and cut off by the bar's edges, behind the title and the buttons. */}
              <Box key="settings-bar-mark" position="absolute" top={-2} right={20} marginTop={1}>
                {Svg && <Svg source={SETTINGS_MARK} alt="promptpacer mark" width={140} height={140} />}
              </Box>
              {/* A hairline along the bar's bottom: a one-pixel image stretched across (a Box cannot draw one pixel). */}
              <Box key="settings-rule" position="absolute" bottom={0} left={0} right={0} height={1} alignItems="flex-end">
                {Svg && <Svg source={`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1" viewBox="0 0 1600 1" preserveAspectRatio="none"><rect width="1600" height="1" fill="${DASH_EDGE}"/></svg>`} alt="rule" width={1600} height={1} />}
              </Box>
            </Box>
          ) : null}
          {/* Title and buttons are centred in the whole bar (it reaches from the border to the line under it), so the
              space above them equals the space below. The terminal has no bar: both sit in the flow on one row that
              wraps, since two absolute layers drew over each other in a narrow window ("SettCheck for updates"). */}
          {headRow([
          <Box key="settings-title" {...(term ? { flexShrink: 0 } : { position: 'absolute', top: 0, left: 2, height: 2.5 })} flexDirection="row" alignItems="center" gap={1}>
            {term ? <Text color={accent()} bold>✦</Text> : null}
            {Svg && !term ? <Svg source={SETTINGS_TITLE} alt="promptpacer" width={188} height={36} /> : <Text color={DASH_TEXT} bold>promptpacer</Text>}
            {ownVersion ? <Text color="#6b6b73">v{ownVersion}</Text> : null}
            {/* Inside a part: Back to the cards, then the part's name. */}
            {card === null ? (
              <Text dimColor>Settings</Text>
            ) : (
              <Box key="settings-trail" flexDirection="row" alignItems="center" gap={1}>
                {/* A real button: a dim "Settings" in a trail did not read as a way back. */}
                <Button key="settings-back" variant="secondary" label="← Back" onPress={openCard(null)} />
                <Text color={DASH_TEXT} bold>{CARDS.find(c => c.id === card)?.title}</Text>
              </Box>
            )}
            {dirty ? <Text dimColor> · unsaved changes</Text> : null}
          </Box>,
          <Box key="settings-actions" {...(term ? { flexShrink: 1, flexWrap: 'wrap', columnGap: 2 } : { position: 'absolute', top: 0, right: 2, height: 2.5, gap: 2 })} flexDirection="row" alignItems="center">
            {checking === 'checking' ? (
              <Text dimColor>Checking…</Text>
            ) : checking === 'newest' ? (
              <Text dimColor>✓ Up to date</Text>
            ) : checking.startsWith('found ') && (!ownVersion || isNewer(checking.slice(6), ownVersion)) ? (
              <Button key="settings-update" variant="primary" label={`Update to ${checking.slice(6)}`} onPress={async () => {
                const card = await read($, updateCard)
                await update($, updateCheck, () => 'idle')
                if (card) void runUpdate($, card)
                await close()
              }} />
            ) : (
              <Button key="settings-check-update" plain dimColor label="Check for updates" onPress={() => void checkUpdateNow($)} />
            )}
            {/* A terminal without link support prints the whole address after the label, so there it copies instead. */}
            {term ? (
              <Button key="settings-bug" plain dimColor label="Report a bug" onPress={async () => {
                const r = await $.ui.copy({ text: bugUrl, surface: e.surface }).catch(() => ({ isCopied: false as const }))
                $.ui.toast(r.isCopied ? `Bug report link copied: ${bugUrl}` : `promptpacer: report a bug at ${bugUrl}`)
              }} />
            ) : (
              <Text color="#9a9aa3"><Link href={bugUrl} label="Report a bug" /></Text>
            )}
            {/* Grey and inert until something changed: there is nothing to save. */}
            {dirty ? (
              <Button key="settings-save" variant="primary" hotkey="s" label="Save" onPress={() => saveDraft($)} />
            ) : (
              <Button key="settings-save" variant="secondary" dimColor label="Save" onPress={() => {}} />
            )}
            <Button key="settings-close" plain label="✕" onPress={close} />
          </Box>,
          ])}
          {term ? null : <Box key="settings-spacer" height={roomy ? 2 : 1} />}
          {frameOnly ? null : card === null ? (
            // The overview: a card per part, what it is set to in a few words. A card opens that part alone.
            <Box key="settings-cards" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={term ? 0 : 1}>
              <Box position="absolute" top={0} left={0} />
              {CARDS.map(c => (
                <Box key={`card-${c.id}`} position="relative" flexDirection="column" flexGrow={1} width={0} minWidth={18}
                  paddingX={1} borderStyle="round" borderColor={DASH_EDGE} hover={{ backgroundColor: CARD_HOVER, borderColor: CARD_HOVER_EDGE }}>
                  <Box flexDirection="row" gap={1} alignItems="center">
                    {Svg && !term ? <Svg source={rowIconSvg(c.id, DASH_TEXT)} alt={c.title} width={14} height={14} /> : null}
                    {/* The terminal draws the blank buttons below as real spaces over the card's text, so there the
                        title itself is the button. (Full-width padded buttons per row looked worse: a big lit block.) */}
                    {term ? (
                      <Button key={`settings-card-${c.id}`} plain label={`${c.title} ›`} onPress={openCard(c.id)} />
                    ) : (
                      <Text color={DASH_TEXT} bold hover={{ color: '#ffffff' }}>{c.title}</Text>
                    )}
                  </Box>
                  <Text dimColor wrap="truncate" hover={{ dimColor: false, color: DASH_TEXT }}>{summaries[c.id]}</Text>
                  {/* The click takes the whole card: a button is one line high and centred in its box, whatever the box,
                      so three blank ones are spread from the top edge to the bottom one and overlap. The card lights as a
                      whole (its own hover); two, spaced around, left its edges and a stripe between the lines dead. */}
                  {term ? null : <Box position="absolute" top={0} bottom={0} left={0} right={0} flexDirection="column" justifyContent="space-between">
                    {/* Each button sits in a clipping box and does not shrink: in a narrow card a shrunk button cut its
                        blank label to "\u2026", three stacked dots on the card. 800 no-break spaces (about 2,000 px: one is ~2.6 px, measured with
                        tools/render-band --hit) cover a card alone on its row edge to edge; the box clips the rest. */}
                    {['', '-2', '-3'].map(n => (
                      <Box key={`settings-card-box-${c.id}${n}`} flexDirection="row" justifyContent="center" overflow="hidden">
                        <Box flexShrink={0}>
                          <Button key={`settings-card-${c.id}${n}`} plain hover={{ backgroundColor: '#00000000' }} label={'\u00a0'.repeat(800)} onPress={openCard(c.id)} />
                        </Box>
                      </Box>
                    ))}
                  </Box>}
                </Box>
              ))}
            </Box>
          ) : (
            // One part: Back, its name and what it does, then its controls.
            <Box key={`settings-${card}`} flexDirection="column" gap={roomy && !term ? 1 : 0} minHeight={term ? undefined : SETTINGS_BODY_H}>
              {/* An empty absolute child makes the box positioned, so its rows paint, and take clicks, over the
                  entrance sweep and the art (absolute layers cover every plain box, and the sweep stays until the next
                  redraw). */}
              <Box position="absolute" top={0} left={0} />
              {/* What the part does; Back and its name are in the top bar's trail. */}
              <Text dimColor wrap="truncate">{CARDS.find(c => c.id === card)?.about}</Text>
              <Box flexDirection="row" flexWrap="wrap" gap={1} alignItems="center">
                {card === 'effort' ? [
            <Text key="cheap" dimColor>Cheaper</Text>,
            <Box key="track" flexDirection="row" alignItems="center">
              {track}
            </Box>,
            <Text key="smart" dimColor>Smarter</Text>,
            ...(bare
              ? []
              : [
                  <Box key="gap" width={2} />,
                  pick({ key: "settings-floor", label: "Min", value: shown.floor, options: opts(EFFORTS), onSelect: set('floor') }),
                  pick({ key: "settings-ceiling", label: "Max", value: shown.ceiling, options: opts(EFFORTS), onSelect: set('ceiling') }),
                  // Effort for helpers on a row of its own: the dashboard's Auto switch exactly (switch, word, slide,
                  // one blank button laid over both), then what it does now.
                  <Box key="settings-helpers-row" width="100%" flexDirection="row" alignItems="center" gap={1}>
                    {Svg && !term ? (
                      <Box key="settings-helpers" position="relative" flexDirection="row" alignItems="center" gap={1} paddingX={1}>
                        <Svg source={autoSwitchSvg(shown.helpers === 'on', helpersNow - helpersFlipAt)} alt={shown.helpers === 'on' ? 'Helpers on' : 'Helpers off'} width={26} height={15} />
                        <Text color={shown.helpers === 'on' ? DASH_TEXT : DASH_DIM}>Helpers</Text>
                        {/* The cards' cover: no-break spaces (plain ones collapse to a dot), wider than the switch and its
                            word, clipped to them, so the click reaches both edges. */}
                        <Box position="absolute" top={0} bottom={0} left={0} right={0} flexDirection="row" alignItems="center" justifyContent="center" overflow="hidden">
                          <Box flexShrink={0}>
                            <Button key="settings-helpers-switch" plain hover={{ backgroundColor: '#00000000' }} label={'\u00a0'.repeat(40)} onPress={() => set('helpers')(shown.helpers === 'on' ? 'off' : 'on')} />
                          </Box>
                        </Box>
                      </Box>
                    ) : (
                      <Button key="settings-helpers-switch" plain label={`${shown.helpers === 'on' ? '◉' : '○'} Helpers`} onPress={() => set('helpers')(shown.helpers === 'on' ? 'off' : 'on')} />
                    )}
                    <Text dimColor wrap="truncate">{shown.helpers === 'on' ? "The judge picks each subagent's effort, medium or more" : "Subagents run at the chat's effort"}</Text>
                  </Box>,
                ]),
] : card === 'judge' ? (bare ? [] : [
            pick({ key: "settings-judge-pick", value: shown.judge, options: [{ value: 'auto', label: hasKey ? 'Haiku + Jev' : 'Haiku (Jev if added)' }, { value: 'haiku', label: 'Haiku only' }], onSelect: v => set('judge')(v === 'haiku' ? 'haiku' : 'auto') }),
            ...(shown.judge !== 'haiku'
              ? [field('key-field', <Input key="settings-key" placeholder={hasKey ? 'Key saved. Paste to replace' : 'Paste TypeSafe key'}
                  value={draft.key ?? ''} submitLabel="ok" onInput={set('key')} onSubmit={set('key')} />, 30)]
              : []),
            <Button key="settings-judge-test" variant="secondary" dimColor={tested?.ok === null} label={tested?.ok === null ? 'Testing…' : 'Test'}
              onPress={async () => {
                if (tested?.ok === null) return
                await update($, judgeTest, () => ({ ok: null, text: '' }))
                $.ui.invalidate('ui.render')
                const result = await testJudge($, shown.judge, draft.key ?? '')
                await update($, judgeTest, () => result)
                $.ui.invalidate('ui.render')
              }} />,
            ...(tested && tested.ok !== null
              ? [<Text key="settings-judge-result" color={tested.ok ? '#7fd49b' : '#ff8a80'}>{`${tested.ok ? '✓' : '✗'} ${tested.text}`}</Text>]
              : []),
]) : card === 'model' ? (bare ? [] : MODEL_CHOICES.map(c => (
            <Box key={`model-${c.value}`} flexDirection="column" flexGrow={1} flexShrink={1} minWidth={26}>
              <Box flexDirection="row" gap={1} alignItems="center">
                <Button key={`settings-model-${c.value}`} plain label={`${shown.modelAuto === c.value ? '◉' : '○'} ${c.label}`} onPress={() => set('modelAuto')(c.value)} />
                {/* A warning in the cache countdown's yellow: this choice rarely pays. */}
                {c.tag ? <Text key={`model-tag-${c.value}`} color={YELLOW} bold>{`⚠ ${c.tag}`}</Text> : null}
              </Box>
              <Text dimColor wrap="wrap">{c.about}</Text>
            </Box>
          )).concat([
            // Which model writes a compaction's summary: a model choice, so it sits with the others.
            pick({ key: "settings-compact-with", label: "Compact with", value: shown.compactWith, options: [...COMPACT_WRITERS.map(w => ({ value: w.value, label: w.long })), { value: 'session', label: "Chat's model" }], onSelect: set('compactWith') }),
          ])) : card === 'handoff' ? (bare ? [] : [
            pick({ key: "settings-skill", label: "Handoff skill", value: shown.handoffSkill || '-', options: [
                { value: '-', label: 'promptpacer (built in)' },
                ...[...new Set([...(shown.handoffSkill ? [shown.handoffSkill] : []), ...skillNames])].map(name => ({ value: name, label: `/${name}` })),
              ], onSelect: v => set('handoffSkill')(v === '-' ? '' : v) }),
            pick({ key: "settings-swamp", label: "Compact alert at", value: shown.swampAt, options: SWAMP_STEPS.map(n => ({ value: String(n), label: `${n}%` })), onSelect: set('swampAt') }),
            pick({ key: "settings-handoff-button", label: "Handoff button", value: shown.handoffButton, options: [{ value: 'advised', label: 'When advised' }, { value: 'always', label: 'Always' }], onSelect: set('handoffButton') }),
            ...alertToggles,
]) : [
            ...(bare
              ? []
              : [
                  pick({ key: "settings-layout", label: "Look", value: shown.layout, options: [{ value: 'default', label: 'Detailed' }, { value: 'minimal', label: 'Compact' }, { value: 'off', label: 'No band' }], onSelect: set('layout') }),
                  pick({ key: "settings-appearance", label: "Appearance", value: shown.appearance, options: [{ value: 'auto', label: 'Match Claude Code' }, { value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }], onSelect: set('appearance') }),
                  pick({ key: "settings-theme", label: "Theme", value: shown.theme, options: [{ value: 'violet', label: 'Violet' }, { value: 'orange', label: 'Claude orange' }, { value: 'rose', label: 'Cherry blossom' }], onSelect: set('theme') }),
                ]),
            ...toggles,
            ...(bare ? [] : [uninstallButton($, themedEls($.ui.resolve(e)))]),
]}
              </Box>
            </Box>
          )}
        </Box>
      )
    }
    // The handoff bar: quick or full, then what follows, and a line saying what that does. Opened by ⇄ or the swamp
    // band's Handoff; Go keeps the choice for next time. Enter presses Go once the bar holds the keyboard.
    // The compact bar: an optional note for the summary, then Compact (or Enter).
    if (e.surface !== 'terminal' && (await read($, compactAsk))) {
      const { Input } = themedEls($.ui.resolve(e))
      const go = () => compactCold($, compactNote)
      const nowCompact = await $.clock.now()
      // One redraw once the fade is over, to drop its layer.
      if (nowCompact - compactOpenedAt < COMPACT_FADE_MS) $.clock.after(COMPACT_FADE_MS + 150 - (nowCompact - compactOpenedAt), () => $.ui.invalidate('ui.render'))
      // VS Code: one line, without the art, the fade and the intro (VS Code drew the art over everything).
      // An empty submitLabel draws no submit button at all; the field's Enter submits.
      if (e.surface === 'vscode') return (
        <Box key="compact-bar" flexDirection="row" alignItems="center" gap={1} paddingX={1} flexWrap="nowrap"
          backgroundColor={brandBg()} borderStyle="round" borderColor={brandEdge()}>
          <Text key="compact-title" color={accent()} bold wrap="truncate">✦ Compact</Text>
          <Button key="compact-to-handoff" plain dimColor label="Handoff" onPress={async () => { await update($, compactAsk, () => false); await openHandoffBar($) }} />
          <Box key="compact-field" flexGrow={1} flexShrink={1} minWidth={6}>
            <Input key="compact-note" placeholder="Summary (optional)" submitLabel=""
              onInput={v => { compactNote = v }} onSubmit={v => { compactNote = v; void go() }} />
          </Box>
          <Button key="compact-go" variant="primary" label="Compact" onPress={go} />
          <Button key="compact-close" plain label="✕" onPress={() => update($, compactAsk, () => false)} />
        </Box>
      )
      return (
        <Box key="compact-bar" position="relative" flexDirection="row" alignItems="center" paddingX={1} overflow="hidden"
          backgroundColor={brandBg()} borderStyle="round" borderColor={brandEdge()}>
          <Box key="compact-art" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={BRAND_SVG} alt="promptpacer" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />}
          </Box>
          {/* Opening from the swamped band: its green fades out over the violet, then the entrance sweep. */}
          {nowCompact - compactOpenedAt < COMPACT_FADE_MS + 100 ? (
            <Box key="compact-fade" position="absolute" top={-1} left={0} right={0} bottom={-1}>
              {Svg && <Svg source={compactFadeSvg(nowCompact - compactOpenedAt)} alt="" width={1600} height={240} />}
            </Box>
          ) : null}
          {introLayer({ Box, Svg }, 'compact', await introShows($, 'compact'))}
          {/* One line, as tall as the bands: the name, then the field and the buttons on the right. */}
          <Box key="compact-words" position="relative" flexShrink={0}>
            {markTitle({ Box, Text, Svg }, 'compact-title', accent(), '✦ Compact')}
            <Box key="compact-switch-box" position="relative" flexShrink={0} marginLeft={1}>
              <Box position="absolute" top={0} left={0} />
              <Button key="compact-to-handoff" plain dimColor label="Handoff instead" onPress={async () => { await update($, compactAsk, () => false); await openHandoffBar($) }} />
            </Box>
          </Box>
          <Box key="compact-controls" position="relative" flexGrow={1} flexShrink={1} minWidth={0} flexDirection="row" justifyContent="flex-end" alignItems="center" gap={1}>
            <Box position="absolute" top={0} left={0} />
            {/* The field shows through a window anchored right: its own Enter hint (a submit button 12 px wide, 6 px
                after the field) is pushed past the window's right edge and clipped, whatever width the app gives the
                field. Three cells out, one cell of padding back: the field ends 2 px inside, the hint starts 4 px out. */}
            {/* The window reaches a row above and below the field (absolutely, so the bar stays one line): one line tall,
                it cut the field's focus ring off at the top and bottom. */}
            {/* It gives way before the Compact button does: in a narrow pane the field shrinks, the button stays. */}
            <Box key="compact-field" position="relative" width={48} minWidth={6} height={1} flexShrink={1}>
              <Box position="absolute" top={-1} bottom={-1} left={0} right={0} overflow="hidden">
                <Box position="absolute" top={0} bottom={0} right={-3} width={60} flexDirection="row" alignItems="center" justifyContent="flex-end" paddingRight={1}>
                  <Input key="compact-note" placeholder="Summary (optional)" submitLabel={'​'}
                      onInput={v => { compactNote = v }} onSubmit={v => { compactNote = v; void go() }} />
                </Box>
              </Box>
            </Box>
            {/* Compact with the Enter mark in it: a white pill drawn, the word in the app's font, the mark as Claude's prompt
                box draws its own, and a blank button over all three. A Button's label is text only, and ↵ there was a
                hairline. */}
            <Box key="compact-go-box" position="relative" flexShrink={0} flexDirection="row" alignItems="center">
              <Box width={GO_CELLS} height={1} flexShrink={0} />
              <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
                {Svg && <Svg source={goPillSvg()} alt="Compact" width={GO_W} height={20} />}
              </Box>
              <Box position="absolute" top={0} bottom={0} left={0} right={0} flexDirection="row" alignItems="center" justifyContent="center" gap={1}>
                <Text color="#141416">Compact</Text>
                {Svg && <Svg source={enterSvg('#141416')} alt="Enter" width={14} height={14} />}
              </Box>
              <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
                <Button key="compact-go" plain hover={{ backgroundColor: '#00000000' }} label={' '.repeat(GO_CELLS)} onPress={go} />
              </Box>
            </Box>
            <Box key="compact-close-box" position="relative" flexShrink={0}>
              <Box position="absolute" top={0} left={0} />
              <Button key="compact-close" plain label="✕" hover={{ backgroundColor: CARD_CLOSE_HOVER }} onPress={() => update($, compactAsk, () => false)} />
            </Box>
          </Box>
        </Box>
      )
    }
    const choice = await read($, handoffPick)
    if (choice) {
      const setBar = (change: Partial<HandoffChoice>) => async () => {
        if (change.kind && change.kind !== choice.kind) kindFlipAt = await $.clock.now()
        await update($, handoffPick, () => ({ ...choice, ...change }))
        // The write alone redraws the bar; a full invalidate redraws the art too, which flickers.
      }
      const { Select } = themedEls($.ui.resolve(e))
      const what = handoffWhat(choice, config.handoffSkill)
      // Go is the one lit button: the picked kind is a quiet box, the other plain text. The app draws a hotkey's
      // letter faint on a grey button, so only the terminal gets letters there.
      const term = e.surface === 'terminal'
      const kindNow = await $.clock.now()
      const controls = [
        // Desktop: one switch with both words, the knob under the picked one (like Auto), each half a blank button.
        !term && Svg && e.surface !== 'vscode' ? (
          <Box key="handoff-kind" position="relative" flexShrink={0} flexDirection="row" alignItems="center">
            <Box width={KIND_CELLS * 2} height={1} flexShrink={0} />
            <Box position="absolute" top={0} bottom={0} left={0} right={0} alignItems="center" justifyContent="center">
              <Svg source={kindSwitchSvg(choice.kind, kindNow - kindFlipAt)} alt={choice.kind === 'full' ? 'Full handoff' : 'Quick handoff'} width={KIND_W} height={KIND_H} />
            </Box>
            <Box position="absolute" top={0} bottom={0} left={0} right={0} flexDirection="row" alignItems="center">
              {(['quick', 'full'] as const).map(k => (
                <Box key={`handoff-kind-${k}`} flexGrow={1} width={0} flexDirection="row" alignItems="center" justifyContent="center">
                  <Box flexShrink={0} width={2} alignItems="center"><Svg source={rowIconSvg(k, choice.kind === k ? '#141416' : DASH_DIM)} alt={k === 'quick' ? 'bolt' : 'pen'} width={14} height={14} /></Box>
                  <Text color={choice.kind === k ? '#141416' : DASH_DIM}>{k === 'quick' ? 'Quick' : 'Full'}</Text>
                </Box>
              ))}
            </Box>
            <Box position="absolute" top={0} bottom={0} left={0} right={0} flexDirection="row" alignItems="center">
              {(['quick', 'full'] as const).map(k => (
                <Box key={`handoff-kind-hit-${k}`} flexGrow={1} width={0} justifyContent="center">
                  <Button key={`handoff-${k}`} plain hover={{ backgroundColor: '#00000000' }} label={' '.repeat(KIND_CELLS)} onPress={setBar({ kind: k })} />
                </Box>
              ))}
            </Box>
          </Box>
        ) : null,
        term || !Svg || e.surface === 'vscode' ? (choice.kind === 'quick' ? (
          <Button key="handoff-quick" hotkey={term ? 'q' : undefined} variant="secondary" label="Quick" onPress={setBar({ kind: 'quick' })} />
        ) : (
          <Button key="handoff-quick" hotkey={term ? 'q' : undefined} plain dimColor label="Quick" onPress={setBar({ kind: 'quick' })} />
        )) : null,
        term || !Svg || e.surface === 'vscode' ? (choice.kind === 'full' ? (
          <Button key="handoff-full" hotkey={term ? 'f' : undefined} variant="secondary" label="Full" onPress={setBar({ kind: 'full' })} />
        ) : (
          <Button key="handoff-full" hotkey={term ? 'f' : undefined} plain dimColor label="Full" onPress={setBar({ kind: 'full' })} />
        )) : null,
        <Select key="handoff-after" value={choice.after}
          options={[
            { value: 'continue', label: 'Clear & carry on' },
            { value: 'confirm', label: 'Clear & wait' },
            { value: 'copy', label: 'Keep chat & copy' },
          ]}
          onSelect={v => setBar({ after: v as HandoffAfter })()} />,
        <Button key="handoff-go" variant="primary" autoFocus label="Go" onPress={() => goHandoff($, choice)} />,
        <Button key="handoff-close" plain role="dismiss" label="✕" onPress={() => closeHandoffBar($)} />,
      ]
      // The terminal says all of it; the desktop bar only what the picked kind does: the dropdown beside it already
      // says what happens after.
      const line = e.surface === 'terminal' ? `${what.by}. ${what.then}` : choice.kind === 'full' ? (config.handoffSkill ? `/${config.handoffSkill}` : 'Saves HANDOFF.md') : 'A few seconds'
      if (e.surface === 'terminal') return terminalPanel($, e, 'handoff-bar', '⇄ Handoff', line, controls)
      // VS Code: one line, without the art and the intro (VS Code drew the art over everything).
      if (e.surface === 'vscode') return (
        <Box key="handoff-bar" flexDirection="row" alignItems="center" gap={1} paddingX={1} flexWrap="nowrap"
          backgroundColor={brandBg()} borderStyle="round" borderColor={brandEdge()}>
          <Text key="handoff-title" color={accent()} bold wrap="truncate">⇄ Handoff</Text>
          <Text key="handoff-what" dimColor wrap="truncate">{line}</Text>
          <Box key="handoff-gap" flexGrow={1} flexShrink={1} minWidth={0} />
          <Button key="handoff-to-compact" plain dimColor label="Compact" onPress={async () => { await closeHandoffBar($); await openCompact($, e) }} />
          {controls}
        </Box>
      )
      return (
        // The art is a still image here: an animated one sits in a frame the app rebuilds on every redraw, and the bar
        // redraws on every choice. The title over the line on what happens, on the left; the controls on the right in
        // their own absolute layer, drawn last: the app draws anything in the flow under the absolute art, where it takes
        // no clicks.
        <Box key="handoff-bar" position="relative" flexDirection="row" alignItems="center" paddingX={1} overflow="hidden"
          backgroundColor={brandBg()} borderStyle="round" borderColor={brandEdge()}>
          <Box key="handoff-art" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={BRAND_SVG} alt="promptpacer" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />}
          </Box>
          {/* The entrance as the bar opens, only then: a choice redraws the bar. */}
          {introLayer({ Box, Svg }, 'handoff', await introShows($, 'handoff'))}
          {/* One line: the name, then what the picked kind does, dim. */}
          <Box key="handoff-words" position="relative" flexDirection="row" gap={1} flexShrink={1} minWidth={0}>
            <Text color={accent()} bold wrap="truncate">
              ⇄ Handoff
            </Text>
            <Text key="handoff-what" dimColor wrap="truncate">
              {line}
            </Text>
          </Box>
          <Box flexGrow={1} minWidth={48} />
          <Box key="handoff-actions" position="absolute" top={0} right={1} bottom={0} flexDirection="row" gap={1} alignItems="center">
            {!term ? <Button key="handoff-to-compact" plain dimColor label="Compact instead" onPress={async () => { await closeHandoffBar($); await openCompact($, e) }} /> : null}
            {controls}
          </Box>
        </Box>
      )
    }
    // The setup guide, one step at a time: the judge (and only what that judge needs), the lean, the handoff, the
    // footer, then a word on what else is there. The choices are saved together at Done or ✕ (see setupDraft).
    const step = await read($, setupStep)
    if (step) {
      const { Input, Select } = themedEls($.ui.resolve(e))
      const draft = await read($, setupDraft)
      const shown = setupShown(draft, config)
      const pick = (field: keyof SettingsDraft, value: string) => update($, setupDraft, d => ({ ...d, [field]: value }))
      const go = (to: SetupStep | null) => () => goSetup($, to)
      const back = setupBack(step)
      const counter = setupCounter(step)
      // The ✕ closes the guide without picking: until a judge is picked the footer keeps offering "Setup".
      const nav = (forward: RenderChildren) => [
        ...(back ? [<Button key="setup-back" plain dimColor label="Back" onPress={go(back)} />] : []),
        forward,
        <Button key="setup-close" plain role="dismiss" label="✕" onPress={() => closeSetup($)} />,
      ]
      const nextButton = <Button key="setup-next" variant="primary" label="Next" onPress={go(setupNext(step))} />
      // The title over one line of words on the left, the controls on the right. The controls are their own absolute
      // layer, drawn last: the app draws anything in the flow under the absolute art, where it takes no clicks
      // (position="relative" does not lift it). The spacer keeps the words clear of them; room is their width in
      // columns. The art is still: every click redraws the band.
      const band = (words: RenderChildren, room: number, controls: RenderChildren[]) => e.surface === 'terminal' ? (
        terminalPanel($, e, 'setup', counter ? `✦ promptpacer setup  ${counter}` : '✦ promptpacer setup', words, controls)
      ) : (
        <Box key="setup" position="relative" flexDirection="row" alignItems="center" paddingX={1} overflow="hidden"
          backgroundColor={brandBg()} borderStyle="round" borderColor={brandEdge()}>
          {e.surface === 'vscode' ? null : <Box key="setup-art" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={BRAND_SVG} alt="promptpacer" width={FROST_WIDTH * 2} height={FROST_HEIGHT * 2} />}
          </Box>}
          <Box key="setup-words" position="relative" flexDirection="column" flexShrink={1} minWidth={0}>
            <Text color={accent()} bold wrap="truncate">
              {counter ? `✦ promptpacer setup  ${counter}` : '✦ promptpacer setup'}
            </Text>
            {typeof words === 'string' ? <Text key="setup-what" wrap="truncate">{words}</Text> : words}
          </Box>
          <Box flexGrow={1} minWidth={room} />
          <Box key="setup-actions" position="absolute" top={0} right={1} bottom={0} flexDirection="row" gap={1} alignItems="center">
            {controls}
          </Box>
        </Box>
      )
      if (step === 'pick')
        return band('Haiku judges. Add Jev too?', 62, [
          // Haiku first and filled: it needs no key. Jev is the optional faster one; with a key, it is tried first and
          // Haiku stands in whenever it does not answer. Each mark sits tight against its own button.
          <Box key="pick-haiku" flexDirection="row" gap={1} alignItems="center">
            {Svg && <Svg source={CLAUDE_MARK} alt="Claude" width={16} height={16} />}
            <Button key="setup-haiku" variant="primary" label="Just Haiku (no key)" onPress={() => pickJudge($, 'haiku')} />
          </Box>,
          <Box key="pick-jev" flexDirection="row" gap={1} alignItems="center">
            {Svg && <Svg source={TYPESAFE_MARK} alt="TypeSafe" width={12} height={18} />}
            <Button key="setup-jev" variant="secondary" label="Add Jev (needs a key)" onPress={() => pickJudge($, 'jev')} />
          </Box>,
          ...nav(
            <Button key="setup-skip" plain dimColor label="Skip" onPress={async () => {
              await markSetupDone($)
              await goSetup($, 'lean')
            }} />,
          ),
        ])
      if (step === 'jev')
        return band('Key from typesafe.ai:', 52, [
          <Box key="key-field" width={30} flexShrink={1}>
            <Input key="setup-key" placeholder="TypeSafe key" value={draft.key ?? ''} submitLabel="Save"
              onInput={(v: string) => pick('key', v)}
              onSubmit={async (v: string) => {
                if (!v.trim()) return
                await update($, setupDraft, d => ({ ...d, key: undefined }))
                await saveJevKey($, v, false)
                await goSetup($, 'lean')
              }} />
          </Box>,
          ...nav(<Button key="setup-skip" plain label="Skip" onPress={go('lean')} />),
        ])
      if (step === 'lean') {
        // Five stops, the marker on the one picked. The track is lit in purple from the middle out to the marker, so it
        // shows which way it leans, and the words name the stop and say what it does.
        const lean = shown.bias
        const track: RenderChildren[] = []
        for (const n of [-2, -1, 0, 1, 2]) {
          if (n > -2) {
            const lit = lean > 0 ? n > 0 && n <= lean : lean < 0 ? n <= 0 && n > lean : false
            track.push(lit ? <Text key={`t${n}`} color={accent()}>──</Text> : <Text key={`t${n}`} dimColor>──</Text>)
          }
          track.push(<Button key={`setup-bias${n + 2}`} plain label={n === lean ? '◉' : '○'} onPress={() => pick('bias', String(n))} />)
        }
        const [name, does] = LEAN_STOPS[lean + 2]!
        const side = (label: string, lit: boolean) =>
          lit ? <Text key={label} color={accent()}>{label}</Text> : <Text key={label} dimColor>{label}</Text>
        return band(
          <Box key="setup-what" flexDirection="row" flexShrink={1} minWidth={0}>
            <Text color={accent()} bold wrap="truncate">{`${name}: `}</Text>
            <Text wrap="truncate">{does}</Text>
          </Box>,
          62,
          [
            side('Cheaper', lean < 0),
            <Box key="track" flexDirection="row" alignItems="center">
              {track}
            </Box>,
            side('Smarter', lean > 0),
            ...nav(nextButton),
          ],
        )
      }
      if (step === 'handoff') {
        const skillNames = await read($, installedSkills)
        return band('Who writes a Full ⇄ handoff?', 48, [
          <Select key="setup-skill" value={shown.handoffSkill || '-'}
            options={[
              { value: '-', label: 'promptpacer (built in)' },
              ...[...new Set([...(shown.handoffSkill ? [shown.handoffSkill] : []), ...skillNames])].map(name => ({ value: name, label: `/${name}` })),
            ]}
            onSelect={(v: string) => pick('handoffSkill', v === '-' ? '' : v)} />,
          ...nav(nextButton),
        ])
      }
      if (step === 'look') {
        // Match Claude Code is the default; the other two fix it. The choice shows at once.
        const mode = shown.appearance
        return band('Dark or light panels?', 56, [
          ...(['auto', 'dark', 'light'] as const).map(value => (
            <Button key={`setup-look-${value}`} plain label={`${mode === value ? '◉' : '○'} ${{ auto: 'Match Claude Code', dark: 'Dark', light: 'Light' }[value]}`} onPress={() => pick('appearance', value)} />
          )),
          ...nav(nextButton),
        ])
      }
      return band('⏻ Auto on or off. ⚙ all settings. Auto pauses on Fable.', 24, [
        ...nav(<Button key="setup-done" variant="primary" autoFocus label="Done" onPress={() => finishSetup($)} />),
      ])
    }
    // VS Code: the alert in one band (coloured title, short sentence, buttons), without the art, the ring or the intro.
    // The border takes the alert's full colour to catch the eye; the pieces wrap instead of disappearing.
    const vsAlert = (key: string, color: string, bg: string, title: string, detail: string, buttons: RenderChildren[]) => (
      <Box key={key} flexDirection="row" alignItems="center" columnGap={1} paddingX={1} flexWrap="wrap"
        backgroundColor={bg} borderStyle="round" borderColor={color}>
        <Text key={`${key}-title`} color={color} bold>{`✦ ${title}`}</Text>
        <Text key={`${key}-detail`} dimColor>{detail}</Text>
        <Box key={`${key}-fill`} flexGrow={1} />
        {buttons}
      </Box>
    )
    // The judge the person picked is failing: Haiku stands in until it works again.
    const downReason = await read($, judgeDown)
    if (downReason && downReason !== (await read($, judgeDownHidden))) {
      if (e.surface === 'terminal')
        return terminalBand($, e, {
          key: 'down', kind: 'down', color: SLATE, bg: SLATE_BG, edge: SLATE_EDGE, title: 'Judge down',
          detail: `${downReason}. Haiku stands in.`,
          buttons: [
            <Button key="down-settings" variant="primary" hotkey="s" label="Settings" onPress={() => openPluginSettings($)} />,
            <Button key="down-close" plain role="dismiss" label="✕" onPress={() => update($, judgeDownHidden, () => downReason)} />,
          ],
        })
      if (e.surface === 'vscode')
        return vsAlert('down', SLATE, SLATE_BG, 'Judge down', `${downReason}. Haiku stands in.`, [
          <Button key="down-settings" variant="primary" label="Settings" onPress={() => openPluginSettings($)} />,
          <Button key="down-close" plain label="✕" onPress={() => update($, judgeDownHidden, () => downReason)} />,
        ])
      return (
        <Box key="down" position="relative" flexDirection="row" gap={1} alignItems="center" paddingX={1} overflow="hidden"
          backgroundColor={SLATE_BG} borderStyle="round" borderColor={SLATE_EDGE}>
          <Box key="down-art" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={DOWN_SVG} alt="judge down" width={FROST_WIDTH} height={FROST_HEIGHT} />}
          </Box>
          {introLayer({ Box, Svg }, 'down', await introShows($, 'down'), '#7d8aa8', '#e6ecf8')}
          <Box flexShrink={0}>
            <Text color={SLATE} bold wrap="truncate">
              ✦ Judge down
            </Text>
          </Box>
          <Text wrap="truncate">{`${downReason}. Haiku stands in.`}</Text>
          <Box flexGrow={1} minWidth={30} />
          <Box key="down-actions" position="absolute" top={0} right={1} bottom={0} flexDirection="row" gap={1} alignItems="center">
            <Button key="down-settings" variant="primary" label="Open settings" onPress={() => openPluginSettings($)} />
            <Button key="down-close" plain role="dismiss" label="✕" onPress={() => update($, judgeDownHidden, () => downReason)} />
          </Box>
        </Box>
      )
    }
    // A usage limit is close: Save mode keeps Auto at medium or below until it resets.
    const heat = await read($, hot)
    if (heat && !config.hide.includes('hot') && hotVisible(heat, await hotClosedNow($))) {
      const saving = (await read($, saveUntil)) !== null
      const window = heat.kind === 'five_hour' ? '5h' : 'weekly'
      const resets = resetLabel(heat.resetsAt, await $.clock.now())
      if (e.surface === 'terminal')
        return terminalBand($, e, {
          key: 'hot', kind: 'hot', color: EMBER, bg: EMBER_BG, edge: EMBER_EDGE, title: 'Running hot',
          detail: `${Math.round(heat.percent)}% of your ${window} limit used${resets ? ` · resets ${resets}` : ''}`,
          buttons: [
            <Button key="hot-save" variant="primary" hotkey="s" label={saving ? 'Save mode on' : 'Save mode'}
              onPress={async () => { $.ui.toast(`promptpacer: ${await toggleSave($)}`) }} />,
            <Button key="hot-close" plain role="dismiss" label="✕" onPress={() => closeHot($, heat)} />,
          ],
        })
      if (e.surface === 'vscode')
        return vsAlert('hot', EMBER, EMBER_BG, 'Running hot', `${Math.round(heat.percent)}% of ${window} limit${resets ? ` · resets ${resets}` : ''}`, [
          <Button key="hot-save" variant="primary" label={saving ? 'Save mode on' : 'Save mode'}
            onPress={async () => { $.ui.toast(`promptpacer: ${await toggleSave($)}`) }} />,
          <Button key="hot-close" plain label="✕" onPress={() => closeHot($, heat)} />,
        ])
      return (
        <Box key="hot" position="relative" flexDirection="row" gap={1} alignItems="center" paddingX={1} overflow="hidden"
          backgroundColor={EMBER_BG} borderStyle="round" borderColor={EMBER_EDGE}>
          <Box key="ember" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={EMBER_SVG} alt="embers" width={FROST_WIDTH} height={FROST_HEIGHT} />}
          </Box>
          {introLayer({ Box, Svg }, 'hot', await introShows($, 'hot'), EMBER, '#ffd2a8')}
          <Box flexShrink={0}>
            <Text color={EMBER} bold wrap="truncate">
              ✦ Running hot
            </Text>
          </Box>
          <Text wrap="truncate">{`${Math.round(heat.percent)}% of your ${window} limit used${resets ? ` · resets ${resets}` : ''}`}</Text>
          <Box flexGrow={1} minWidth={30} />
          <Box key="hot-actions" position="absolute" top={0} right={1} bottom={0} flexDirection="row" gap={1} alignItems="center">
            <Button
              key="hot-save"
              variant="primary"
              label={saving ? 'Save mode on' : 'Save mode'}
              onPress={async () => {
                $.ui.toast(`promptpacer: ${await toggleSave($)}`)
              }}
            />
            <Button key="hot-close" plain role="dismiss" label="✕" onPress={() => closeHot($, heat)} />
          </Box>
        </Box>
      )
    }
    // A handoff or compact running or just done: said above the prompt, where it is seen at once.
    // A new version: offered, updating, or just updated (gone after UPDATED_CARD_MS or ✕). Desktop only; the terminal
    // has /promptpacer update.
    const savedAt = (await $.store.get('settingsSavedAt').catch(() => null)) as number | null
    const savedBy = (await $.store.get('settingsSavedBy').catch(() => null)) as string | null
    const savedHere = !savedBy || savedBy === (await $.session.id().catch(() => ''))
    // VS Code: no card, the band just takes the new settings (the person sees it change).
    if (typeof savedAt === 'number' && savedHere && e.surface !== 'vscode') {
      const since = (await $.clock.now().catch(() => Date.now())) - savedAt
      if (since >= 0 && since < SAVED_CARD_MS) {
        $.clock.after(SAVED_CARD_MS - since + 50, () => $.ui.invalidate('ui.render'))
        return savedCardTree($, e)
      }
    }
    const upd = e.surface === 'terminal' ? null : await read($, updateCard)
    if (upd && e.surface !== 'terminal' && !(upd.stage === 'done' && (await $.clock.now()) - upd.at >= UPDATED_CARD_MS)) return updateCardTree($, e, upd)
    const compactNow = e.surface === 'terminal' ? null : await compactCard($, !!e.props.isWorking)
    if (compactNow && e.surface !== 'terminal')
      return handoffCardTree($, e, compactNow, undefined,
        !cardRunning(compactNow.kind) ? () => update($, handoffCard, card => (card && !cardRunning(card.kind) ? null : card)) : undefined)
    // The cache went cold: the next message rereads the whole chat at full price. Only worth a band on a big chat.
    const compacting = await read($, isCompacting)
    const coldTokens = compacting ? null : await coldWorth($)
    if (coldTokens !== null) {
      // The slot the app gives the band is narrower than it was (it has a frame of its own now): the long line ended in
      // an ellipsis in front of the buttons, so a narrow band says the same in fewer words.
      const narrow = typeof e.props.bodyColumns === 'number' && e.props.bodyColumns < 115
      const line = narrow ? `Rereads ${kTokens(coldTokens)} tokens at full price.` : `Next message rereads ${kTokens(coldTokens)} tokens at full price.`
      if (e.surface === 'terminal')
        return terminalBand($, e, {
          key: 'cold', kind: 'cold', color: ICE, bg: ICE_BG, edge: ICE_EDGE, title: 'Chat went cold',
          detail: `${line} Hand off or compact first.`,
          buttons: [
            <Button key="cold-hide" plain hotkey="n" label="Not now" onPress={() => update($, isColdHidden, () => true)} />,
            <Button key="cold-compact" hotkey="c" label="Compact" onPress={() => openCompact($, e)} />,
            <Button key="cold-handoff" variant="primary" hotkey="h" label="Handoff" onPress={() => openHandoffBar($)} />,
          ],
        })
      if (e.surface === 'vscode')
        return vsAlert('cold', ICE, ICE_BG, 'Chat went cold', `Rereads ${kTokens(coldTokens)} tokens at full price.`, [
          <Button key="cold-hide" plain label="Not now" onPress={() => update($, isColdHidden, () => true)} />,
          <Button key="cold-compact" variant="secondary" label="⭳ Compact" onPress={() => openCompact($, e)} />,
          <Button key="cold-handoff" variant="primary" label="⇄ Handoff" onPress={() => openHandoffBar($)} />,
        ])
      // The art is a backdrop: an absolutely placed layer behind the right side, so the words and buttons sit on it.
      return (
        <Box
          key="cold"
          position="relative"
          flexDirection="row"
          gap={1}
          alignItems="center"
          paddingX={1}
          overflow="hidden"
          backgroundColor={ICE_BG}
          borderStyle="round"
          borderColor={ICE_EDGE}
        >
          {/* Taller than the band and clipped by it, so the frost reaches every edge on the right. */}
          <Box key="frost" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={FROST_SVG} alt="frost" width={FROST_WIDTH} height={FROST_HEIGHT} />}
          </Box>
          <Box key="cold-glow" position="absolute" top={0} left={0} right={0} bottom={0}>
            {Svg && <Svg source={inPhase(coldGlowSvg(), (await $.clock.now()) % COLD_GLOW_MS)} alt="cold glow" width={AUTO_GLOW_W} height={AUTO_GLOW_H} />}
          </Box>
          {introLayer({ Box, Svg }, 'cold', await introShows($, 'cold'), ICE, '#cfeeff')}
          <Box flexShrink={0}>
            <Text color={ICE} bold wrap="truncate">
              ✦ Chat went cold
            </Text>
          </Box>
          <Text wrap="truncate">{line}</Text>
          {/* Room for the buttons, which sit in their own layer after the frost so they are drawn on top of it. */}
          <Box flexGrow={1} minWidth={34} />
          <Box key="cold-actions" position="absolute" top={0} right={1} bottom={0} flexDirection="row" gap={1} alignItems="center">
            <Button key="cold-hide" plain label="Not now" onPress={() => update($, isColdHidden, () => true)} />
            <Button key="cold-compact" variant="secondary" label="Compact" onPress={() => openCompact($, e)} />
            <Button key="cold-handoff" variant="primary" label="Handoff" onPress={() => openHandoffBar($)} />
          </Box>
        </Box>
      )
    }
    // The context is swamped: every message re-reads all of it. Compact or hand off, right here.
    const swampTokens = await read($, swamped)
    const hiddenAt = await read($, swampHiddenAt)
    if (swampTokens !== null && !config.hide.includes('swamp') && !turnBusy() && !compacting && (hiddenAt === null || swampTokens >= hiddenAt + SWAMP_REGROW)) {
      const handing = (await read($, handoffStage)) !== null
      if (e.surface === 'terminal')
        return terminalBand($, e, {
          key: 'swamp', kind: 'swamp', color: BOG, bg: BOG_BG, edge: BOG_EDGE, title: 'Chat is getting swamped',
          detail: `${Math.round(swampTokens / 1000)}k tokens${lastContext && lastContext.window ? ` (${lastContext.percent}% of context)` : ''} re-read every message.`,
          buttons: [
            <Button key="swamp-compact" variant="primary" label="Compact" onPress={() => openCompact($, e)} />,
            <Button key="swamp-handoff" label={handing ? 'Handing off…' : 'Handoff'} onPress={() => openHandoffBar($)} />,
            <Button key="swamp-close" plain role="dismiss" label="✕" onPress={() => update($, swampHiddenAt, () => swampTokens)} />,
          ],
        })
      if (e.surface === 'vscode')
        return vsAlert('swamp', BOG, BOG_BG, 'Chat swamped',
          `${lastContext && lastContext.window ? `${Math.round(lastContext.percent)}% · ` : ''}${Math.round(swampTokens / 1000)}k tokens re-read every message.`, [
          <Button key="swamp-compact" variant="primary" label="⭳ Compact" onPress={() => openCompact($, e)} />,
          <Button key="swamp-handoff" variant="secondary" label={handing ? 'Handing off…' : '⇄ Handoff'} onPress={() => openHandoffBar($)} />,
          <Button key="swamp-close" plain label="✕" onPress={() => update($, swampHiddenAt, () => swampTokens)} />,
        ])
      return (
        <Box
          key="swamp"
          position="relative"
          flexDirection="row"
          gap={1}
          alignItems="center"
          paddingX={1}
          overflow="hidden"
          backgroundColor={BOG_BG}
          borderStyle="round"
          borderColor={BOG_EDGE}
        >
          <Box key="bog" position="absolute" top={-1} right={0} bottom={-1}>
            {Svg && <Svg source={SWAMP_SVG} alt="swamp" width={FROST_WIDTH} height={FROST_HEIGHT} />}
          </Box>
          {introLayer({ Box, Svg }, 'swamp', await introShows($, 'swamp'), '#6f9a4f', '#d6ecc2')}
          <Box flexShrink={0}>
            <Text color={BOG} bold wrap="truncate">
              ✦ Chat is getting swamped
            </Text>
          </Box>
          {/* How full the context is, as a ring and a figure: the tokens alone do not say how close the limit is. */}
          {lastContext && lastContext.window ? (
            <Box key="swamp-ring" flexShrink={0} flexDirection="row" gap={1} alignItems="center">
              {Svg && <Svg source={ringSvg(lastContext.percent, BOG)} alt={`${lastContext.percent}% of context`} width={16} height={16} />}
              <Text color={BOG}>{`${lastContext.percent}%`}</Text>
            </Box>
          ) : null}
          <Text wrap="truncate">
            {`${Math.round(swampTokens / 1000)}k tokens re-read every message.`}
          </Text>
          <Box flexGrow={1} minWidth={34} />
          <Box key="swamp-actions" position="absolute" top={0} right={1} bottom={0} flexDirection="row" gap={1} alignItems="center">
            <Button key="swamp-compact" variant="primary" label="Compact" onPress={() => openCompact($, e)} />
            <Button key="swamp-handoff" label={handing ? 'Handing off…' : 'Handoff'} onPress={() => openHandoffBar($)} />
            <Button key="swamp-close" plain role="dismiss" label="✕" onPress={() => update($, swampHiddenAt, () => swampTokens)} />
          </Box>
        </Box>
      )
    }
    // At rest: the dashboard, unless the person picked the minimal look (the footer's buttons, no band).
    if (config.layout === 'default' || (e.surface === 'vscode' && config.layout !== 'off')) {
      if (e.surface === 'terminal') return dashboardBand($, e)
      const { question } = await effortRows($, e)
      const dash = await dashboardBand($, e)
      return question ? (
        <Box key="dash-col" flexDirection="column">
          {question}
          {dash}
        </Box>
      ) : dash
    }
    // The minimal look draws no dashboard: mark the rest here, so the next band plays its entrance.
    introKind = 'rest'
    const { question, rows } = await effortRows($, e)
    if (e.surface !== 'terminal') return question ?? next(e)
    return rows ?? next(e)
    } catch (error) {
      setLastRenderError((error instanceof Error ? error.message : String(error)).slice(0, 300))
      return next(e)
    } finally {
      if (glowReadAt !== null) {
        setDrawLead(drawLead * 0.7 + Math.min(150, Date.now() - glowReadAt + 16) * 0.3)
        glowReadAt = null
      }
      // How long the draws take, for the first few after a load: the render log says where a slow start goes.
      if (drawsTimed < 5) {
        setDrawsTimed(drawsTimed + 1)
        renderLog.push(`${new Date().toISOString()} ${loadedSession} draw took ${Date.now() - lastRenderAt} ms`)
      }
    }
  })
}
