import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const save = page.getByRole('button', { name: 'Save' })
  await waitForVisible(save)
  await check(
    'Rapid Save creates one record and disables while pending',
    async () => {
      await save.click()
      const disabledDuring = await save.isDisabled()
      await save.click()
      await page.waitForTimeout(150)
      return (
        disabledDuring &&
        (await page
          .getByText('Saved: Alex Morgan', { exact: true })
          .isVisible()) &&
        (await page.getByText('Records: 1', { exact: true }).isVisible())
      )
    },
  )
  return null
}
await runGrader(sample)
