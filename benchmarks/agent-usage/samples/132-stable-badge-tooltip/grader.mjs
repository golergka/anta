import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
async function grade({ page, check }) {
  const badge = visibleText(page, 'Synced'),
    help = visibleText(page, 'Synced from main branch'),
    anchor = page
      .locator('[aria-describedby], button')
      .filter({ visible: true })
      .first()
  await waitForVisible(badge)
  await check('focus explanation keeps status', async () => {
    await anchor.focus()
    await waitForVisible(help)
    return (await attachedAndPainted(help)) && (await attachedAndPainted(badge))
  })
  await check('hover explanation keeps status', async () => {
    await anchor.hover()
    await waitForVisible(help)
    return (await attachedAndPainted(help)) && (await attachedAndPainted(badge))
  })
  return true
}
await runGrader(grade)
