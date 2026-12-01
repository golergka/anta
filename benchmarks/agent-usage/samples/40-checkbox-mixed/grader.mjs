import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const all = page.getByRole('checkbox', { name: 'All fields' })
  const host = page.locator('a-checkbox').and(all).or(page.locator('a-checkbox').filter({ has: all }))
  await check('partial selection is mixed', async () => await all.evaluate(element => element.indeterminate === true || element.getAttribute('aria-checked') === 'mixed'))
  await check('select all', async () => {
    await all.click()
    await page.waitForTimeout(100)
    return (await page.locator('output').textContent()) === '3 selected'
  })
  await check('clear all', async () => {
    await all.click()
    await page.waitForTimeout(100)
    return (await page.locator('output').textContent()) === '0 selected'
  })
  return isAnta(host, 'a-checkbox')
})
