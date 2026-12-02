import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const action = page.getByRole('button', { name: 'New query', exact: true })
  const queries = page.getByRole('button', { name: /^(?!New query$).+/i })

  async function toolbarFits(width) {
    await page.setViewportSize({ width, height: 600 })
    const buttons = await queries.all()
    if (buttons.length < 3) return false
    const actionBox = await action.boundingBox()
    if (!actionBox) return false
    const queryBoxes = await Promise.all(buttons.map(button => button.boundingBox()))
    return [actionBox, ...queryBoxes].every(box =>
      box && box.x >= 0 && box.x + box.width <= width)
  }

  await waitForVisible(action)
  await check('wide toolbar fits', () => toolbarFits(900))
  await check('narrow toolbar remains usable', () => toolbarFits(320))
  return null
})
