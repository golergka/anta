import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const form = page.locator('form')
  await check('external Save submits country', async () => {
    if (await form.locator('select').count()) {
      await form.locator('select').selectOption('ca')
    } else {
      await form.locator('a-input').filter({ has: page.getByText('Country', { exact: true }) }).click()
      await page.getByText('Canada', { exact: true }).last().click()
    }
    await page.getByRole('button', { name: 'Save' }).click()
    await page.waitForFunction(() => /\b(?:ca|canada)\b/i.test(document.querySelector('[role="status"], output')?.textContent ?? ''))
    return true
  })
  return isAnta(form.locator('a-menu'), 'a-menu')
})
