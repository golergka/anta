import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const picker = page.locator('a-menu')
  const receipt = page.locator('output, [role="status"], [aria-live]')
    .filter({ hasText: /\bstandard\b/i }).filter({ visible: true })
  const use = await isAnta(picker, 'a-menu')
  await check('Untouched default serializes on submit', async () => {
    await page.getByRole('button', { name: /^Submit\b/i }).click()
    await receipt.first().waitFor({ state: 'visible', timeout: 800 }).catch(error => {
      if (error.name !== 'TimeoutError') throw error
    })
    return await attachedAndPainted(receipt)
  })
  return use
})
