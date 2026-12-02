import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
const action = (p) =>
  p
    .getByRole('button', { name: 'View import', exact: true })
    .filter({ visible: true })
    .first()
async function grade({ page, check }) {
  const notice = visibleText(page, 'Import complete'),
    a = action(page),
    done = page
      .getByText(/Import (opened|details opened)/)
      .filter({ visible: true })
      .first()
  await Promise.all([notice, a].map(waitForVisible))
  for (const amount of [0, 900]) {
    await page.evaluate((y) => scrollTo(0, y), amount)
    await check(`action hit after scroll ${amount}`, async () => {
      const box = await a.boundingBox()
      if (!box) return false
      const hit = await a.evaluate(
        (el, { x, y }) => {
          const e = document.elementFromPoint(x, y)
          return e === el || el.contains(e)
        },
        { x: box.x + box.width / 2, y: box.y + box.height / 2 },
      )
      if (!hit) return false
      await a.click()
      await waitForVisible(done)
      return await attachedAndPainted(done)
    })
  }
  return await attachedAndPainted(notice)
}
await runGrader(grade)
