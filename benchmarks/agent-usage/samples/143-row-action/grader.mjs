import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const open = page.getByRole('button', { name: 'Open Staging' })
  const star = page.getByRole('button', { name: 'Star Production' })
  await waitForVisible(open)
  await check('Row activation opens details', async () => {
    await open.click()
    return await page
      .getByRole('heading', { name: 'Staging', exact: true })
      .isVisible()
  })
  await check('Star does not change the current detail', async () => {
    await star.click()
    return (
      (await page
        .getByRole('heading', { name: 'Staging', exact: true })
        .isVisible()) && (await star.getAttribute('aria-pressed')) === 'true'
    )
  })
  return null
}
await runGrader(sample)
