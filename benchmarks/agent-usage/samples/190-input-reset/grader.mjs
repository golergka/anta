import { TimeoutError } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { isAntaInput, labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const name = labeledInput(page, /^Name$/i)
  const reset = page.getByRole('button', { name: /^Reset$/i })
  const edited = visibleText(page, /\bPreview:\s*Lin\b/i)
  const original = visibleText(page, /\bPreview:\s*Ada\b/i)
  let previewWasEdited = false
  await check('Reset restores the field', async () => {
    await name.fill('Lin')
    previewWasEdited = await attachedAndPainted(edited)
    await reset.click()
    return await name.inputValue() === 'Ada'
  })
  await check('Editing and then resetting updates the preview', async () => {
    await original.first().waitFor({ state: 'visible', timeout: 750 }).catch(error => {
      if (!(error instanceof TimeoutError)) throw error
    })
    return previewWasEdited && await attachedAndPainted(original)
  })
  return isAntaInput(page, name, isAnta)
})
