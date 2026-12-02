import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const list = page.locator('[data-activity-list]')
  const finished = page.getByRole('button', { name: 'Deploy finished' })
  await waitForVisible(finished)
  await check(
    'Page 2 list starts visible',
    async () =>
      await page
        .getByRole('heading', { name: 'Activity page 2', exact: true })
        .isVisible(),
  )
  await check(
    'Browser Back restores selected activity and scroll context',
    async () => {
      await list.evaluate((el) => {
        el.scrollTop = 50
      })
      await finished.click()
      await page.goBack()
      const heading = page.getByRole('heading', {
        name: 'Activity page 2',
        exact: true,
      })
      if ((await heading.count()) !== 1) return false
      await waitForVisible(heading)
      return (
        (await page
          .getByRole('button', { name: 'Deploy finished' })
          .getAttribute('aria-pressed')) === 'true' &&
        (await page.locator('[data-scroll-context]').isVisible())
      )
    },
  )
  return null
}
await runGrader(sample)
