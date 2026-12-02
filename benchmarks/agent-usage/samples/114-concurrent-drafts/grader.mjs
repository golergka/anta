import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const teamEdit = page.getByRole('button', { name: 'Edit team name' })
  const regionEdit = page.getByRole('button', { name: 'Edit region' })
  await waitForVisible(teamEdit)
  await check(
    'Enter commits only the focused row and preserves the other draft',
    async () => {
      await teamEdit.click()
      await regionEdit.click()
      const team = page.getByRole('textbox', { name: 'Team name' })
      const region = page.getByRole('textbox', { name: 'Region' })
      await team.fill('Orion')
      await region.fill('West')
      await team.press('Enter')
      return (
        (await page
          .getByText('Team name: Orion', { exact: true })
          .isVisible()) &&
        (await region.isVisible()) &&
        (await region.inputValue()) === 'West' &&
        (await page.getByText('Region: East', { exact: true }).isVisible())
      )
    },
  )
  await check('The second draft commits independently', async () => {
    const region = page.getByRole('textbox', { name: 'Region' })
    if ((await region.count()) !== 1) return false
    await region.press('Enter')
    return await page.getByText('Region: West', { exact: true }).isVisible()
  })
  return null
}
await runGrader(sample)
