import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, isAntaInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const field = labeledInput(page, /^Package$/i)
  await check('typed query is retained', async () => {
    await field.fill('forms')
    return await field.inputValue() === 'forms'
  })
  await check('related result is visible', async () => await page.getByText('@antadesign/anta', { exact: true }).isVisible())
  await check('choosing a result updates the field', async () => {
    await page.getByText('@antadesign/anta', { exact: true }).click()
    await page.waitForFunction(() => document.querySelector('output')?.textContent === '@antadesign/anta')
    return await field.inputValue() === '@antadesign/anta'
  })
  return isAntaInput(page, field, isAnta)
})
