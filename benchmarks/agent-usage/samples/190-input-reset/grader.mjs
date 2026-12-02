import { runGrader } from '../../runner/suite.mjs'
import { requireAntaInput, labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireUse, requireAnta }) => {
  const name = labeledInput(page, /^Name$/i)
  const reset = page.getByRole('button', { name: /^Reset$/i })
  const edited = visibleText(page, /\bPreview:\s*Lin\b/i)
  const original = visibleText(page, /\bPreview:\s*Ada\b/i)
  await name.fill('Lin').catch(error => {
    if (error.name !== 'TimeoutError') throw error
  })
  const previewWasEdited = await attachedAndPainted(edited)
  await check('Reset restores the field', async () => {
    await reset.click()
    return await name.inputValue() === 'Ada'
  })
  await check('Editing and then resetting updates the preview', async () => {
    await original.first().waitFor({ state: 'visible', timeout: 750 }).catch(error => {
      if (error.name !== 'TimeoutError') throw error
    })
    return previewWasEdited && await attachedAndPainted(original)
  })
  return requireAntaInput(page, name, requireUse, requireAnta, 'Name field')
})
