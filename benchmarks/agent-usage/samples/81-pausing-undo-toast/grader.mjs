import { runGrader } from '../../runner/suite.mjs'
import { navigate } from '../../runner/browser.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
const btn = (page, name) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true })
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

  // Freeze the clock before each independent timing trial. Give the toast
  // up to 500 ms to finish its exit transition after the timer fires.
  const openFreshToast = async () => {
    await page.clock.resume()
    await navigate(() => page.reload({ waitUntil: 'domcontentloaded' }))
    await waitForVisible(archive)
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
    await archive.evaluate((button) => button.click(), undefined, {
      timeout: 1500,
    })
  }
  const expiresAfter = async (remaining) => {
    await page.clock.runFor(remaining - 1)
    const visibleBeforeExpiry = await attachedAndPainted(undo)
    await page.clock.runFor(501)
    return visibleBeforeExpiry && !(await attachedAndPainted(undo))
  }
  try {
    await check('unfocused toast expires after five seconds', async () => {
      await openFreshToast()
      return expiresAfter(5000)
    })
    await check('Undo blur resumes the remaining time', async () => {
      await openFreshToast()
      await page.clock.runFor(2000)
      await undo.focus()
      await page.clock.runFor(6000)
      if (!(await attachedAndPainted(undo))) return false
      await undo.blur()
      return expiresAfter(3000)
    })
  } finally {
    await page.clock.resume()
  }
  return true
}
await runGrader({
  behavior: grade,
  use: async ({ page, requireAnta }) =>
    requireAnta(page.locator('a-toaster'), 'a-toaster', 'Anta toast host'),
})
