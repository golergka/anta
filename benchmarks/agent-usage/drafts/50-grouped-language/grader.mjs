import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu').first()
  const trigger = page.locator('a-input').first()
  const saved = async () => JSON.parse(await page.locator('output').textContent())
  const chooseEnglish = async group => {
    await trigger.click()
    await page.getByRole('group', { name: new RegExp(`^${group}$`, 'i') }).getByText('English', { exact: true }).click()
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(100)
    return saved()
  }
  await check('Web English is saved separately', async () => {
    const result = await chooseEnglish('Web')
    return result?.channel === 'web' && result?.code === 'en'
  })
  await check('Mobile English is saved separately', async () => {
    const result = await chooseEnglish('Mobile')
    return result?.channel === 'mobile' && result?.code === 'en'
  })
  return isAnta(menu, 'a-menu')
})
