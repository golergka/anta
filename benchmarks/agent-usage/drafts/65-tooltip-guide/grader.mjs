import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const trigger = page.getByRole('button', { name: /Retry policy/ })
  const tooltip = trigger.locator('a-tooltip')
  const link = page.getByRole('link', { name: 'Read guide' })
  await check('retry help appears', async () => {
    await trigger.hover()
    await link.waitFor({ state: 'visible' })
    return (await tooltip.textContent()).includes('Retry settings control automatic retries')
  })
  await check('guide link is usable', async () => {
    await link.click()
    return page.evaluate(() => location.hash === '#retry-guide')
  })
  return isAnta(tooltip, 'a-tooltip')
})
