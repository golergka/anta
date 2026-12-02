import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const load = page.getByRole('button', { name: 'Load updates' })
  await waitForVisible(load)
  await check(
    'B starts selected',
    async () =>
      (await page
        .getByRole('button', { name: 'Tests passed', exact: true })
        .getAttribute('aria-pressed')) === 'true',
  )
  await check(
    'Deterministic batch adds C once and preserves selected B',
    async () => {
      await load.click()
      return (
        (await page
          .getByRole('button', { name: 'Deploy queued', exact: true })
          .count()) === 1 &&
        (await page
          .getByRole('button', { name: 'Tests passed', exact: true })
          .count()) === 1 &&
        (await page
          .getByRole('button', { name: 'Tests passed', exact: true })
          .getAttribute('aria-pressed')) === 'true'
      )
    },
  )
  return null
}
await runGrader(sample)
