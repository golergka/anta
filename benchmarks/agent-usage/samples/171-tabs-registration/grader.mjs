import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const overview = page.getByRole('tab', { name: 'Overview' })
  const activity = page.getByRole('tab', { name: 'Activity' })
  const settings = page.getByRole('tab', { name: 'Settings' })
  await waitForVisible(overview)
  await check('Jump action selects Activity', async () => {
    await page.getByRole('button', { name: 'Jump to Activity' }).click()
    return await page
      .getByRole('heading', { name: 'Activity', exact: true })
      .isVisible()
  })
  await check('Home and End traverse to Overview and Settings', async () => {
    await overview.click()
    await overview.focus()
    await page.keyboard.press('End')
    if (
      !(await page
        .getByRole('heading', { name: 'Settings', exact: true })
        .isVisible())
    )
      return false
    await page.keyboard.press('Home')
    return await page
      .getByRole('heading', { name: 'Overview', exact: true })
      .isVisible()
  })
  return null
}
await runGrader(sample)
