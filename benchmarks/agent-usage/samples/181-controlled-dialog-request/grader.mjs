import { TimeoutError, navigate } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const edit = page.getByRole('button', { name: /^Edit settings$/i })
  const field = labeledInput(page, /^Display name$/i)
  const cancel = page.getByRole('button', { name: /^Cancel$/i })
  const save = page.getByRole('button', { name: /^Save$/i })
  const close = page
    .getByRole('button', { name: /^Close\b/i })
    .filter({ visible: true })
  const message = visibleText(page, 'Settings saved')
  const storedName = visibleText(page, /^(?:Current name:\s*)?Taylor$/i)

  async function dismiss(action, name) {
    if (!(await field.first().isVisible())) await edit.click()
    await field.fill(name)
    await action.click()
    await field.waitFor({ state: 'hidden', timeout: 1000 }).catch((error) => {
      if (!(error instanceof TimeoutError)) throw error
    })
    return (
      !(await field.first().isVisible()) && !(await attachedAndPainted(message))
    )
  }

  await check('Cancel closes without commit', () =>
    dismiss(cancel, 'Canceled name'),
  )
  await check('Built-in close closes without commit', async () => {
    const dismissed = await dismiss(close, 'Dismissed name')
    if (!dismissed) {
      await navigate(() => page.reload({ waitUntil: 'domcontentloaded' }))
      return false
    }
    await edit.click()
    return (await field.inputValue()) === 'Taylor'
  })
  await check('Save commits the name and closes', async () => {
    if (!(await field.first().isVisible())) await edit.click()
    await field.fill('Renamed')
    await save.click()
    await message.waitFor({ state: 'visible', timeout: 1000 })
    return (
      !(await field.first().isVisible()) &&
      (await attachedAndPainted(
        visibleText(page, /^(?:Current name:\s*)?Renamed$/i),
      )) &&
      !(await attachedAndPainted(storedName))
    )
  })
  return requireAnta(
    page.locator('a-dialog'),
    'a-dialog',
    'Anta dialog for controlled dialog request',
  )
})
