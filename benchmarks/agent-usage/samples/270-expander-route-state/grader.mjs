import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const expanders = page.locator('a-expander').first()
  const details = page.locator('a-expander-summary').nth(1)
  const detailsAnswer = page.getByText('Details answer', { exact: true })
  const summaryAnswer = page.getByText('Summary answer', { exact: true })
  const summary = page.locator('a-expander-summary').first()
  const summaryHost = page.locator('a-expander').first()
  const detailsHost = page.locator('a-expander').nth(1)
  const first = await check(
    'Details selection updates the section URL and panel',
    async () => {
      await details.click()
      await page.waitForTimeout(50)
      return (
        new URL(page.url()).searchParams.get('section') === 'details' &&
        (await detailsHost.getAttribute('state')) === 'open' &&
        (await summaryHost.getAttribute('state')) === 'closed'
      )
    },
  )
  await check('A clean summary URL reload opens only Summary', async () => {
    await page.evaluate(() => history.replaceState({}, '', '?section=summary'))
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(30)
    return (
      (await summaryHost.getAttribute('state')) === 'open' &&
      (await detailsHost.getAttribute('state')) === 'closed'
    )
  })
  return await isAnta(expanders, 'a-expander')
})
