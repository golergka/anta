import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
const copy = (page) =>
  page
    .getByRole('button', { name: /Copy link/ })
    .filter({ visible: true })
    .first()
async function grade({ page, check }) {
  const button = copy(page),
    help = visibleText(page, 'Copies the share link')
  await waitForVisible(button)
  await check('focus shows explanation', async () => {
    await button.focus()
    await waitForVisible(help)
    return await attachedAndPainted(help)
  })
  await check('Escape hides explanation and keeps focus', async () => {
    await page.keyboard.press('Escape')
    await help.first().waitFor({ state: 'hidden', timeout: 1000 })
    return (
      !(await attachedAndPainted(help)) &&
      (await button.evaluate((el) => el.getRootNode().activeElement === el))
    )
  })
  await check('hover shows explanation', async () => {
    await button.blur()
    await page.mouse.move(790, 590)
    await button.hover()
    await waitForVisible(help)
    return await attachedAndPainted(help)
  })
  return true
}
await runGrader({
  behavior: grade,
  use: async ({ page, requireAnta }) =>
    requireAnta(
      page.getByRole('button', { name: 'Copy link' }).locator('a-tooltip'),
      'a-tooltip',
      'Anta Copy link tooltip',
    ),
})
