import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const control = page.getByRole('switch', { name: 'Email alerts' })
  const host = page.locator('a-switch').and(control).or(page.locator('a-switch').filter({ has: control }))
  await check('starts disabled', async () => (await page.locator('output').textContent()) === 'Disabled' && await control.evaluate(el => el.checked === false))
  await check('enabling updates preview', async () => {
    await control.click()
    await page.waitForTimeout(100)
    return (await page.locator('output').textContent()) === 'Enabled' && await control.evaluate(el => el.checked === true)
  })
  await check('disabling updates preview', async () => {
    await control.click()
    await page.waitForTimeout(100)
    return (await page.locator('output').textContent()) === 'Disabled' && await control.evaluate(el => el.checked === false)
  })
  return isAnta(host, 'a-switch')
})
