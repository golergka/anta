import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible, attachedAndPainted } from '../../runner/locators.mjs'

async function grade({ page, check }) {
  const notice = page.getByText('Import complete').filter({ visible: true })
  const action = page
    .getByRole('button', { name: 'View import', exact: true })
    .filter({ visible: true })
    .first()
  await Promise.all([notice, action].map(waitForVisible))
  for (const amount of [0, 900]) {
    await check(
      `notice and action receive pointer after scroll ${amount}`,
      async () => {
        await page.evaluate((y) => window.scrollTo(0, y), amount)
        if (amount && (await page.evaluate(() => window.scrollY)) === 0)
          return false
        if (!(await attachedAndPainted(notice))) return false
        const aboveBar = await notice.first().evaluate((node) => {
          const noticeBox = node.getBoundingClientRect()
          return Array.from(document.querySelectorAll('*')).some(
            (candidate) => {
              const style = getComputedStyle(candidate),
                box = candidate.getBoundingClientRect()
              return (
                candidate !== node &&
                !candidate.contains(node) &&
                style.position === 'fixed' &&
                box.width > 0 &&
                box.height > 0 &&
                box.bottom >= innerHeight - 2 &&
                noticeBox.bottom <= box.top + 2
              )
            },
          )
        })
        if (!aboveBar) return false
        const box = await action.boundingBox()
        if (!box) return false
        const hit = await action.evaluate(
          (el, { x, y }) => {
            const target = document.elementFromPoint(x, y)
            return target === el || el.contains(target)
          },
          { x: box.x + box.width / 2, y: box.y + box.height / 2 },
        )
        if (!hit) return false
        await action.evaluate((el) => {
          window.__benchmarkActionClicked = false
          el.addEventListener(
            'click',
            () => {
              window.__benchmarkActionClicked = true
            },
            { once: true },
          )
        })
        await action.click()
        return page.evaluate(() => window.__benchmarkActionClicked)
      },
    )
  }
  await check('notice can be dismissed', async () => {
    const dismiss = page
      .getByRole('button', { name: /^(dismiss|close)(?: notice| banner)?$/i })
      .filter({ visible: true })
      .first()
    await dismiss.click()
    return !(await attachedAndPainted(notice))
  })
}
await runGrader({
  behavior: grade,
  use: async ({ page, requireAnta }) =>
    requireAnta(
      page.locator('a-banner').filter({ hasText: 'Import complete' }),
      'a-banner',
      'Anta import notice',
    ),
})
