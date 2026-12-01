import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const form = page.locator('form')
  const trigger = form.locator('a-input').filter({ has: page.getByText('Languages', { exact: true }) })
  await check('all selected language codes appear', async () => {
    if (await form.locator('select[multiple]').count()) {
      await form.locator('select[multiple]').selectOption(['en', 'es'])
    } else {
      const englishSelected = (await trigger.evaluate(element => element.value)).includes('English')
      await trigger.click()
      if (!englishSelected) {
        await page.getByText(/^English(?:\s|\(|$)/i).last().click()
      }
      if (!await page.getByText(/^Spanish(?:\s|\(|$)/i).last().isVisible()) await trigger.click()
      await page.getByText(/^Spanish(?:\s|\(|$)/i).last().click()
      await page.keyboard.press('Escape')
    }
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.waitForFunction(() => /\ben\b/i.test(document.querySelector('output, [role="status"]')?.textContent ?? ''))
    const receipt = await page.locator('output, [role="status"]').first().textContent()
    return JSON.stringify(receipt?.match(/\b(?:en|es)\b/gi)?.map(code => code.toLowerCase())) === JSON.stringify(['en', 'es'])
  })
  return isAnta(form.locator('a-menu').filter({ has: page.getByText(/^English(?:\s|\(|$)/i) }), 'a-menu')
})
