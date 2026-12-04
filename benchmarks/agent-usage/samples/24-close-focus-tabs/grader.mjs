import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
const tab = (page, name) =>
  page
    .getByRole('tab', { name: new RegExp(`${name.replace('.', '\\.')}$`) })
    .or(page.getByRole('button', { name, exact: true }))
    .filter({ visible: true })
async function sample({ page, check }) {
  const readme = tab(page, 'README.md'),
    query = tab(page, 'query.sql')
  await waitForVisible(readme)
  await check(
    'Both files and initial content are visible',
    async () =>
      (await readme.isVisible()) &&
      (await query.isVisible()) &&
      ((await page
        .getByRole('heading', { name: 'README.md', exact: true })
        .count()) === 1 ||
        (await page
          .getByRole('tabpanel', { name: 'README.md', exact: true })
          .count()) === 1),
  )
  await check('Closing the active file shows the remaining file', async () => {
    await readme.focus()
    await page.getByRole('button', { name: 'Close README.md' }).press('Enter')
    return (
      !(await readme.isVisible()) &&
      (await query.isVisible()) &&
      ((await page
        .getByRole('heading', { name: 'query.sql', exact: true })
        .count()) === 1 ||
        (await page
          .getByRole('tabpanel', { name: 'query.sql', exact: true })
          .count()) === 1)
    )
  })
  await check(
    'Focus moves to the remaining file tab after keyboard close',
    async () => query.evaluate((el) => el.getRootNode().activeElement === el),
  )
  return null
}
await runGrader({
  behavior: sample,
  use: async ({ page, requireAnta }) =>
    requireAnta(page.locator('a-tabs'), 'a-tabs', 'Anta closable tabs'),
})
