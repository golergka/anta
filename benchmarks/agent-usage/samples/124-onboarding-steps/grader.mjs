import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const name = labeledInput(page, /^name$/i)
  const team = labeledInput(page, /^team$/i)
  const button = (label) =>
    page.getByRole('button', { name: label, exact: true })
  const next = button('Next')
  const submit = button('Submit')
  await check('empty name blocks the first step', async () => {
    if (await next.isEnabled()) await next.click()
    return (await name.isVisible()) && !(await team.isVisible())
  })
  await check(
    'Back restores the name and Submit shows both values',
    async () => {
      await name.fill('Ada', { timeout: 1500 })
      await next.click({ timeout: 1500 })
      await waitForVisible(team)
      if (!(await team.isVisible())) return false
      if ((await submit.isVisible()) && (await submit.isEnabled()))
        await submit.click({ timeout: 1500 })
      if (!(await team.isVisible())) return false
      await button('Back').click({ timeout: 1500 })
      const restored = (await name.inputValue({ timeout: 1500 })) === 'Ada'
      await next.click({ timeout: 1500 })
      await team.fill('Research', { timeout: 1500 })
      await submit.click({ timeout: 1500 })
      const shown = (text) =>
        page.getByText(text).filter({ visible: true }).first()
      await waitForVisible(shown(/Research/))
      return (
        restored &&
        (await shown(/Ada/).isVisible()) &&
        (await shown(/Research/).isVisible())
      )
    },
  )
  return null
})
