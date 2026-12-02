import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const edit = page.getByRole('button', { name: 'Edit' })
  await waitForVisible(edit)
  await check(
    'Escape cancels the draft and restores the original name',
    async () => {
      await edit.click()
      const field = page.getByRole('textbox', { name: 'Display name' })
      await field.fill('Taylor Reed')
      await page.keyboard.press('Escape')
      return (
        (await page
          .getByText('Display name: Alex Morgan', { exact: true })
          .isVisible()) && !(await field.isVisible())
      )
    },
  )
  await check('Focus returns to Edit', async () =>
    edit.evaluate((el) => el.getRootNode().activeElement === el),
  )
  return null
}
await runGrader(sample)
