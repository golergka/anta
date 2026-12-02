import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const title = /^Notes$/i
  const disclosure = page
    .getByRole('button', { name: title })
    .or(page.locator('details > summary').filter({ hasText: title }))
    .filter({ visible: true })
  const labeledNote = labeledInput(page, /^Note$/i)
  const note = labeledNote
    .or(page.locator('textarea').filter({ visible: true }))
    .first()
  const warning = visibleText(page, /^Save or discard your changes\.?$/i)
  const save = page.getByRole('button', { name: /^Save$/i })
  const discard = page.getByRole('button', { name: /^Discard$/i })
  const edited = 'Send estimate'

  await check(
    'Notes starts expanded with Call client in the named field',
    async () =>
      (await labeledNote.count()) === 1 &&
      (await labeledNote.inputValue()) === 'Call client',
  )
  await check('Clean notes close and reopen from the keyboard', async () => {
    const original = await note.inputValue()
    await disclosure.press('Enter')
    if ((await note.isVisible()) || (await attachedAndPainted(warning)))
      return false
    await disclosure.press('Enter')
    return (await note.inputValue()) === original
  })

  async function requestClose(value) {
    if (!(await note.isVisible())) await disclosure.click()
    await note.fill(value)
    await disclosure.click()
    return (
      (await attachedAndPainted(warning)) &&
      (await note.isVisible()) &&
      (await note.inputValue()) === value
    )
  }

  await check(
    'An edited note stays open and unchanged while the choice is pending',
    () => requestClose(edited),
  )
  await check(
    'Save closes and keeps the edited note when reopened',
    async () => {
      await save.click()
      if (await note.isVisible()) return false
      await disclosure.click()
      return (await note.inputValue()) === edited
    },
  )
  await check(
    'Discard closes and restores the saved note when reopened',
    async () => {
      const saved = await note.inputValue()
      if (!(await requestClose('Confirm dates'))) return false
      await discard.click()
      if (await note.isVisible()) return false
      await disclosure.click()
      return (await note.inputValue()) === saved
    },
  )
  return null
})
