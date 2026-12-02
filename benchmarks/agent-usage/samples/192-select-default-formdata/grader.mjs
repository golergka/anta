import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const picker = page.locator('a-menu')
  const receipt = page.locator('output, [role="status"], [aria-live]')
    .filter({ hasText: /\bstandard\b/i }).filter({ visible: true })
  const use = await requireAnta(picker, 'a-menu', 'Anta menu for select default formdata')
  await page.evaluate(() => {
    document.addEventListener('submit', event => {
      document.documentElement.dataset.submittedValues = JSON.stringify(
        Array.from(new FormData(event.target).values()).filter(value => typeof value === 'string'),
      )
    }, true)
  })
  await check('Untouched default serializes on submit', async () => {
    await page.getByRole('button', { name: /^Submit\b/i }).click()
    await receipt.first().waitFor({ state: 'visible', timeout: 800 }).catch(error => {
      if (error.name !== 'TimeoutError') throw error
    })
    const values = await page.evaluate(() => {
      const submitted = document.documentElement.dataset.submittedValues
      return submitted ? JSON.parse(submitted) : null
    })
    note('submittedValues', values)
    return values?.includes('standard') && await attachedAndPainted(receipt)
  })
  return use
})
