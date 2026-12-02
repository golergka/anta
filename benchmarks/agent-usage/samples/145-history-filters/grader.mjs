import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const search = page.getByRole('textbox', { name: 'Search' })
  const status = page.getByRole('combobox', { name: 'Status' })
  const apply = page.getByRole('button', { name: 'Apply filters' })
  await waitForVisible(search)
  await check('Back and Forward restore applied filter sets', async () => {
    await search.fill('alpha')
    await status.selectOption('open')
    await apply.click()
    await search.fill('beta')
    await status.selectOption('closed')
    await apply.click()
    await page.goBack()
    if (
      !(await page
        .getByText('Showing alpha / open', { exact: true })
        .isVisible())
    )
      return false
    await page.goForward()
    return await page
      .getByText('Showing beta / closed', { exact: true })
      .isVisible()
  })
  return null
}
await runGrader(sample)
