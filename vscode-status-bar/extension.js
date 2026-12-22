// Reads ~/.claude/promptpacer-status.json (written by the promptpacer plugin) and puts the 5h and 7d usage in the status bar.
// Effort, model, cache and context stay in the chat tab.
const vscode = require('vscode')
const fs = require('fs')
const os = require('os')
const path = require('path')

const FILE = path.join(os.homedir(), '.claude', 'promptpacer-status.json')
// No background: the state goes in the text colour, in light tones that read on the blue bar.
const alert = p => (p >= 90 ? '#ffb0a8' : p >= 65 ? '#ffc285' : p >= 50 ? '#ffe27a' : '#a6f4c5')

function left(iso) {
  const ms = iso ? Date.parse(iso) - Date.now() : NaN
  if (!Number.isFinite(ms)) return ''
  const m = Math.max(0, Math.floor(ms / 60000))
  return m >= 1440 ? `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h` : m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`
}

function activate(context) {
  const mk = prio => { const i = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, prio); context.subscriptions.push(i); return i }
  const five = mk(-1000), seven = mk(-1001) // low priority: right of the "Claude Code" item, before the bell

  const show = (item, text, color, tip) => {
    item.text = text; item.color = color; item.tooltip = tip; item.show()
  }

  // A new Claude chat only knows the usage after its first reply and writes an empty list until then: the bar shows the
  // last reading kept (globalState) instead of going blank. A window that has already reset shows 0%.
  function draw() {
    let s = {}
    try { s = JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch {}
    let rates = s.rates || []
    if (rates.length) context.globalState.update('rates', rates)
    else rates = context.globalState.get('rates', [])
    // "In the status bar" is off in promptpacer's settings.
    if (s.showUsage === false) { five.hide(); seven.hide(); return }
    for (const [item, kind, icon, name] of [[five, 'five_hour', '$(clock)', '5-hour window'], [seven, 'seven_day', '$(calendar)', '7-day window']]) {
      const r = rates.find(x => x.kind === kind)
      if (!r) { item.hide(); continue }
      const over = r.resetsAt && Date.parse(r.resetsAt) <= Date.now()
      const p = over ? 0 : Math.round(r.percentUsed), reset = over ? '' : left(r.resetsAt)
      show(item, `${icon} ${p}%${reset ? ` ↺ ${reset}` : ''}`, alert(p), `${name}: ${p}% used, ${100 - p}% left${reset ? `, resets in ${reset}` : ''}`)
    }
  }

  draw()
  fs.watchFile(FILE, { interval: 2000 }, draw)
  const t = setInterval(draw, 60000)
  context.subscriptions.push({ dispose: () => { fs.unwatchFile(FILE, draw); clearInterval(t) } })
}

module.exports = { activate, deactivate() {} }
