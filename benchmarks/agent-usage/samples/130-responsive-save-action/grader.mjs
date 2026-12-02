import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

await runGrader(async ({ page, check, note }) => {
  const save = page
    .getByRole('button', { name: /^Save\b/i })
    .filter({ visible: true })
    .first()
  const shortcut = visibleText(page, '⌘S')
  const saved = visibleText(page, 'Saved')
  await check('The wide toolbar shows the shortcut hint', () =>
    attachedAndPainted(shortcut),
  )
  const initiallyUnsaved = !(await attachedAndPainted(saved))
  const narrowWidth = 320
  await page.setViewportSize({ width: narrowWidth, height: 400 })
  await check('The named Save action fits at narrow width', async () => {
    if (!(await attachedAndPainted(save))) return false
    const bounds = await save.boundingBox()
    note('saveBounds', bounds)
    return (
      bounds !== null && bounds.x >= 0 && bounds.x + bounds.width <= narrowWidth
    )
  })
  await check('Narrow Save accepts keyboard focus', async () => {
    if (!(await attachedAndPainted(save))) return false
    await save.focus()
    return save.evaluate(
      (element) => element.getRootNode().activeElement === element,
    )
  })
  await check('Keyboard activation displays Saved', async () => {
    if (!initiallyUnsaved || !(await attachedAndPainted(save))) return false
    await save.press('Enter')
    await waitForVisible(saved)
    return attachedAndPainted(saved)
  })
  return null
})
