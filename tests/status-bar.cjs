// Runs vscode-status-bar/extension.js against a fake vscode and a temporary home: node tests/status-bar.cjs
const assert = require('assert')
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const Module = require('module')

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-bar-'))
process.on('exit', () => fs.rmSync(home, { recursive: true, force: true }))
process.env.HOME = process.env.USERPROFILE = home
fs.mkdirSync(path.join(home, '.claude'))

// The .vsix the plugin installs holds these same sources: after a change, raise the version and pack it again, in
// vscode-status-bar: npx @vscode/vsce package --no-dependencies --skip-license -o claude-barra.vsix
const src = path.join(__dirname, '..', 'vscode-status-bar')
for (const f of ['extension.js', 'package.json'])
  assert.strictEqual(execFileSync('unzip', ['-p', path.join(src, 'claude-barra.vsix'), `extension/${f}`], { encoding: 'utf8' }), fs.readFileSync(path.join(src, f), 'utf8'), `claude-barra.vsix is out of date (${f})`)

let items
const vscode = {
  StatusBarAlignment: { Right: 2 },
  window: { createStatusBarItem: () => { const i = { on: false, show() { i.on = true }, hide() { i.on = false }, dispose() {} }; items.push(i); return i } },
}
const load = Module._load
Module._load = (id, ...rest) => (id === 'vscode' ? vscode : load(id, ...rest))
const { activate } = require('../vscode-status-bar/extension.js')

const kept = {} // globalState, kept from one window to the next
const globalState = { get: (k, d) => kept[k] ?? d, update: (k, v) => { kept[k] = v } }
// What the bar shows in a window opened on this status file.
const bar = status => {
  fs.writeFileSync(path.join(home, '.claude', 'promptpacer-status.json'), JSON.stringify(status))
  items = []
  const subscriptions = []
  activate({ subscriptions, globalState })
  subscriptions.forEach(s => s.dispose())
  return items.map(i => (i.on ? i.text : null))
}
const at = min => new Date(Date.now() + min * 60000 + 30000).toISOString()
const rates = (five, seven) => [
  { kind: 'five_hour', percentUsed: five, resetsAt: at(199) },
  { kind: 'seven_day', percentUsed: seven, resetsAt: at(4 * 1440 + 22 * 60) },
]
const full = ['$(clock) 12% ↺ 3h 19m', '$(calendar) 33% ↺ 4d 22h']

assert.deepStrictEqual(bar({ rates: [], showUsage: true }), [null, null], 'no reading yet')
assert.deepStrictEqual(bar({ rates: rates(12, 33), showUsage: true }), full, 'full rates')
assert.strictEqual(items[0].tooltip, '5-hour window: 12% used, 88% left, resets in 3h 19m')
assert.deepStrictEqual(bar({ rates: [], showUsage: true }), full, 'empty rates keep the last reading')
assert.deepStrictEqual(bar({ rates: [{ ...rates(80, 0)[0], resetsAt: at(-10) }, rates(0, 33)[1]], showUsage: true }), ['$(clock) 0%', full[1]], 'a window past its reset is at 0%')
assert.deepStrictEqual(bar({ rates: rates(50, 60), showUsage: false }), [null, null], 'switched off')
assert.deepStrictEqual(bar({ rates: [], showUsage: false }), [null, null], 'switched off, empty rates')
assert.deepStrictEqual(bar({ rates: [], showUsage: true }), ['$(clock) 50% ↺ 3h 19m', '$(calendar) 60% ↺ 4d 22h'], 'back on: the reading taken while off')

// The same window follows the file while it is open.
const file = path.join(home, '.claude', 'promptpacer-status.json')
items = []
const subscriptions = []
activate({ subscriptions, globalState })
assert.ok(items.every(i => i.on))
fs.writeFileSync(file, JSON.stringify({ rates: rates(12, 33), showUsage: false }))
setTimeout(() => {
  subscriptions.forEach(s => s.dispose())
  assert.ok(items.every(i => !i.on), 'switched off while open')
  console.log('status bar: ok')
}, 4500)
