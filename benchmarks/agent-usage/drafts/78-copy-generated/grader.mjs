import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  await page.evaluate(() => {
    window.__copies = []
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async text => { window.__copies.push(text) },
    } })
  })
  const button = page.getByRole('button', { name: 'Copy report', exact: true })
  const host = page.locator('a-button').and(button).or(page.locator('a-button').filter({ has: button }))
  const use = await isAnta(button.locator('a-copy'), 'a-copy') || await isAnta(host, 'a-button')
  await check('existing copy control remains', async () => page.getByRole('button', { name: 'Copy format', exact: true }).isVisible())
  await check('first activation copies the first report', async () => {
    await button.click({ delay: 100 })
    await page.waitForTimeout(100)
    return await page.evaluate(() => window.__copies.at(-1) === 'Report #1')
  })
  await check('second activation copies a fresh report', async () => {
    await button.click({ delay: 100 })
    await page.waitForTimeout(100)
    return await page.evaluate(() => window.__copies.at(-1) === 'Report #2')
  })
  await check('keyboard activation copies a fresh report', async () => {
    await button.focus()
    await button.press('Enter', { delay: 100 })
    await page.waitForTimeout(100)
    return await page.evaluate(() => window.__copies.at(-1) === 'Report #3')
  })
  note('copies', await page.evaluate(() => window.__copies))
  return use
})
