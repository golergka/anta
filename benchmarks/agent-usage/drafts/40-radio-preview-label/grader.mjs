import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const group = page.locator('a-radio-group')
  const preview = value => page.getByText(new RegExp(`^Channel:\\s*${value}$`, 'i'))
  await check('starts with email', async () => await preview('email').isVisible())
  await check('selects sms', async () => {
    await page.getByRole('radio', { name: 'SMS' }).click()
    await page.waitForTimeout(100)
    return await preview('sms').isVisible()
  })
  await check('reset restores email', async () => {
    await page.getByRole('button', { name: 'Reset' }).click()
    await page.waitForTimeout(100)
    return await preview('email').isVisible()
  })
  return isAnta(group, 'a-radio-group')
})
