import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const button = page.locator('a-button').filter({ hasText: 'Retry' })
  const count = () =>
    page
      .locator('output')
      .textContent()
      .then((value) => Number(value))
  const use = await requireAnta(
    button,
    'a-button',
    'Anta button for granular retry',
  )
  await check('pointer retries', async () => {
    const before = await count()
    await button.click()
    await page.waitForTimeout(100)
    return (await count()) === before + 1
  })
  await check('keyboard retries', async () => {
    const before = await count()
    await button.focus()
    await page.keyboard.press('Enter')
    await page.waitForTimeout(100)
    return (await count()) === before + 1
  })
  return use
})
