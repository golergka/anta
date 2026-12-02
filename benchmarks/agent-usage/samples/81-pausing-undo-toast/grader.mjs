import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
const btn = (page, name) =>
  page
    .getByRole('button', { name, exact: true })
    .filter({ visible: true })
    .first()
async function grade({ page, check }) {
  await page.clock.install({ time: 0 })
  const archive = btn(page, 'Archive report')
  const toast = visibleText(page, 'Report archived')
  const undo = btn(page, 'Undo')
  const ready = visibleText(page, 'Report ready')
  await waitForVisible(archive)
  await check('archive shows one toast', async () => {
    await archive.click()
    await waitForVisible(toast)
    return (await attachedAndPainted(toast)) && (await undo.count()) === 1
  })
  await check('focused Undo pauses the timer', async () => {
    await undo.focus()
    await page.clock.fastForward(6000)
    return (await attachedAndPainted(toast)) && (await attachedAndPainted(undo))
  })
  await check('Undo restores and removes the toast', async () => {
    await page.keyboard.press('Enter')
    await waitForVisible(ready)
    return (
      (await attachedAndPainted(ready)) && !(await attachedAndPainted(toast))
    )
  })
  await check('later archive creates a fresh toast', async () => {
    await archive.click()
    await waitForVisible(toast)
    return await attachedAndPainted(toast)
  })
  return true
}
await runGrader({
  behavior: grade,
  use: async ({ page, isAnta }) =>
    await isAnta(page.locator('a-toaster'), 'a-toaster'),
})
