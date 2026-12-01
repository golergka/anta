import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const group = page.locator('a-radio-group')
  const output = page.locator('output')
  await check('starts with email', async () => (await output.textContent()) === 'email')
  await check('selects sms', async () => {
    await page.getByRole('radio', { name: 'SMS' }).click()
    await page.waitForTimeout(100)
    return (await output.textContent()) === 'sms'
  })
  await check('reset restores email', async () => {
    await page.getByRole('button', { name: 'Reset' }).click()
    await page.waitForTimeout(100)
    return (await output.textContent()) === 'email'
  })
  return isAnta(group, 'a-radio-group')
})
