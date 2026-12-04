import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, requireAnta }) => {
  const dialog = page.locator('a-dialog')
  const use = await requireAnta(
    dialog,
    'a-dialog',
    'Anta dialog for dialog refocus draft',
  )
  const trigger = page.getByRole('button', {
    name: 'Edit workspace',
    exact: true,
  })
  const field = labeledInput(page, /^Name$/i)
  const cancel = page.getByRole('button', { name: 'Cancel', exact: true })
  const focused = (locator) => locator.and(page.locator(':focus'))
  await check('First open focuses Name with the saved value', async () => {
    await trigger.click()
    await field.waitFor({ timeout: 1500 })
    await page.waitForTimeout(50)
    return (
      (await attachedAndPainted(field)) &&
      (await focused(field).count()) > 0 &&
      (await field.inputValue()) === 'Workspace'
    )
  })
  await check(
    'Cancel discards the draft and refocuses Name on reopen',
    async () => {
      await field.fill('Changed')
      await cancel.click()
      await field.waitFor({ state: 'hidden', timeout: 1500 })
      await trigger.click()
      return (
        (await field.inputValue()) === 'Workspace' &&
        (await focused(field).count()) > 0
      )
    },
  )
  return use
})
