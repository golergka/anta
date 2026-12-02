import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const field = page.getByRole('textbox', { name: 'Project search' })
  const beta = page.getByText('Beta project', { exact: true })
  const alpha = page.getByText('Alpha project', { exact: true })
  await waitForVisible(field)
  await check(
    'Newest response wins after both deterministic delays',
    async () => {
      await field.fill('a')
      await field.fill('ab')
      await page.waitForTimeout(80)
      if (!(await beta.isVisible())) return false
      await page.waitForTimeout(240)
      return (await beta.isVisible()) && !(await alpha.isVisible())
    },
  )
  return null
}
await runGrader(sample)
