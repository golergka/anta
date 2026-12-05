import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'

const remove = (page, label) =>
  page
    .getByRole('button', {
      name: new RegExp(`^Remove ${label}(?: filter)?$`, 'i'),
    })
    .filter({ visible: true })

async function behavior({ page, check }) {
  const owner = visibleText(page, 'Owner: Maya')
  const status = visibleText(page, 'Status: Failed')
  const all = visibleText(page, 'All statuses')
  const three = visibleText(page, /^3 (matching )?tasks?$/i)
  const five = visibleText(page, /^5 (matching )?tasks?$/i)
  const statusAction = remove(page, 'Status: Failed')
  await Promise.all([owner, status, statusAction].map(waitForVisible))
  await check(
    'both chips and filtered count start visible',
    async () =>
      (await attachedAndPainted(owner)) &&
      (await attachedAndPainted(status)) &&
      (await attachedAndPainted(three)),
  )

  await page.setViewportSize({ width: 320, height: 650 })
  await check('chip controls fit within a narrow viewport', async () => {
    const boxes = await Promise.all(
      [owner, status, remove(page, 'Owner: Maya'), statusAction].map(
        (locator) => locator.boundingBox(),
      ),
    )
    return boxes.every((box) => box && box.x >= 0 && box.x + box.width <= 321)
  })
  await check('status remove action is keyboard focusable', async () => {
    await statusAction.focus()
    return statusAction.evaluate(
      (element) => element.getRootNode().activeElement === element,
    )
  })
  await check('removing status updates data and keeps owner chip', async () => {
    await page.keyboard.press('Enter')
    await all.first().waitFor()
    return (
      !(await attachedAndPainted(status)) &&
      (await attachedAndPainted(five)) &&
      (await attachedAndPainted(owner))
    )
  })
  await check('remaining owner filter can still be removed', async () => {
    await remove(page, 'Owner: Maya').press('Enter')
    return !(await attachedAndPainted(owner))
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta }) =>
    (
      await Promise.all([
        requireAnta(
          page.locator('a-tag').filter({ hasText: 'Owner: Maya' }),
          'a-tag',
          'Anta Owner: Maya filter tag',
        ),
        requireAnta(
          page.locator('a-tag').filter({ hasText: 'Status: Failed' }),
          'a-tag',
          'Anta Status: Failed filter tag',
        ),
      ])
    ).every(Boolean),
})
