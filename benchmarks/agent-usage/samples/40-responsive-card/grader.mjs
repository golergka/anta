import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  hasOne,
  attachedAndPainted,
} from '../../runner/locators.mjs'

async function checkCard({ page, check, requireUse, requireAnta }) {
  const title = visibleText(page, 'API health'),
    subtitle = visibleText(page, 'Last 24 hours'),
    value = visibleText(page, '99.98%'),
    report = visibleText(page, 'Report opened')
  const action = page
    .getByRole('button', { name: 'View report', exact: true })
    .filter({ visible: true })
  await Promise.all([title, subtitle, value, action].map(waitForVisible))
  const card = page
    .locator('a-card')
    .filter({ has: title })
    .filter({ visible: true })
    .first()
  const checks = await Promise.all([
    requireAnta(card, 'a-card', 'Anta card containing the title'),
    requireUse(
      'The card title region must contain both the title and subtitle.',
      () =>
        hasOne(
          card
            .locator('a-card-title')
            .filter({ has: title })
            .filter({ has: subtitle }),
        ),
    ),
  ])
  const use = checks.every(Boolean)
  await check('all card content is visible', async () =>
    (
      await Promise.all(
        [title, subtitle, value, action].map(attachedAndPainted),
      )
    ).every(Boolean),
  )
  await check(
    'report action is keyboard focusable',
    async () => await action.evaluate((el) => el.tabIndex >= 0),
  )
  await check('report action works', async () => {
    await action.click()
    await waitForVisible(report)
    return await attachedAndPainted(report)
  })
  for (const width of [560, 260]) {
    await page.setViewportSize({ width, height: 500 })
    await check(`content fits at ${width}px`, async () => {
      const boxes = await Promise.all(
        [title, subtitle, value, action].map((locator) =>
          locator.boundingBox(),
        ),
      )
      return boxes.every(
        (box) =>
          box &&
          box.width > 0 &&
          box.height > 0 &&
          box.x + box.width <= width + 1,
      )
    })
  }
  return use
}

await runGrader(checkCard)
