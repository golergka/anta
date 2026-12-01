import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, isAntaInput } from '../../runner/input-field.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const field = labeledInput(page, /^Draft text$/i)
  const clear = page.getByRole('button', { name: 'Clear', exact: true })
  const checkbox = page.locator('a-checkbox')
  await check('text remains editable under protection', async () => {
    await field.fill('Updated memo')
    return await field.inputValue() === 'Updated memo'
  })
  await check('protected clear preserves text', async () => {
    await clear.click()
    await page.waitForTimeout(100)
    return await field.inputValue() === 'Updated memo' && await page.locator('output').textContent() === 'Updated memo'
  })
  await check('unprotected clear empties text', async () => {
    await checkbox.click()
    if (await field.inputValue() !== 'Updated memo') await field.fill('Updated memo')
    await clear.click()
    await page.waitForTimeout(100)
    return await field.inputValue() === '' && await page.locator('output').textContent() === ''
  })
  return isAntaInput(page, field, isAnta)
})
