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
        await page.getByText('English', { exact: true }).last().click()
        await trigger.click()
      }
      await page.getByText('Spanish', { exact: true }).last().click()
      await page.keyboard.press('Escape')
    }
    await page.getByRole('button', { name: 'Submit' }).click()
    await page.waitForFunction(() => /en\s*,\s*es/i.test(document.body.innerText))
    return true
  })
  return isAnta(form.locator('a-menu'), 'a-menu')
})
