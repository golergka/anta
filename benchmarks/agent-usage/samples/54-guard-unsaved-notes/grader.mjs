import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const title = /^Notes$/i
  const disclosure = page.getByRole('button', { name: title })
    .or(page.locator('details > summary').filter({ hasText: title })).filter({ visible: true })
  const note = labeledInput(page, 'Note')
  const warning = page.getByText('Save or discard your changes', { exact: true })
  const save = page.getByRole('button', { name: 'Save', exact: true })
  const discard = page.getByRole('button', { name: 'Discard', exact: true })
  const original = 'Call client'
  const edited = 'Send estimate'
  const open = () => note.evaluateAll(elements => elements.some(element => {
    for (let node = element; node; node = node.assignedSlot ?? node.parentElement ?? node.getRootNode().host) {
      if (node.inert || node.matches('details:not([open])')) return false
    }
    return true
  }))

  await waitForVisible(disclosure)
  await check('Clean notes close and reopen from the keyboard', async () => {
    if (!await open() || await note.inputValue() !== original) return false
    await disclosure.press('Enter')
    if (await open() || await warning.isVisible()) return false
    await disclosure.press('Enter')
    return await open() && await note.inputValue() === original
  })

  async function askToClose() {
    await note.fill(edited)
    await disclosure.click()
    return await warning.isVisible() && await open() && await note.inputValue() === edited
  }

  await reload()
  await check('An edited note stays open and unchanged while the choice is pending', askToClose)
  await check('Save closes and keeps the edited note when reopened', async () => {
    await save.click()
    if (await open()) return false
    await disclosure.click()
    return await open() && await note.inputValue() === edited
  })

  await reload()
  await check('Discard closes and restores the saved note when reopened', async () => {
    if (!await askToClose()) return false
    await discard.click()
    if (await open()) return false
    await disclosure.click()
    return await open() && await note.inputValue() === original
  })
  return null
})
