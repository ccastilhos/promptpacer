import { expect, test } from 'claude-code/testing'
test('settings pane draws', async ($) => {
  const ui = await $.ui.mount({ plugin: 'promptpacer', surface: 'vscode', component: 'Pane', requestId: 'promptpacer-settings', props: { title: 'x', isFocused: true, bodyColumns: 60 } } as never)
  const t = JSON.stringify(await ui.drawn())
  expect(t).toContain('Lean')
  await ui.unmount()
})
