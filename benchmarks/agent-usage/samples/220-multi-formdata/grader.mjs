import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const form = page.locator('form')
  const trigger = form
    .getByRole('combobox', { name: /languages/i })
    .or(
      form.locator('a-input').filter({
        has: page.getByText('Languages', { exact: true }),
      }),
    )
    .first()
  const nativePicker = form.locator('select[multiple]')
  const picker = form.locator('a-menu')
  const use = await requireAnta(
    picker,
    'a-menu',
    'Anta menu for multi formdata',
  )
  const submit = page.getByRole('button', { name: /^Submit\b/i })
  const receipt = page
    .locator('output, [role="status"], [aria-live]')
    .filter({ visible: true })
    .first()
  const selected = await check('The picker accepts two choices', async () => {
    if (await nativePicker.count()) {
      await nativePicker.selectOption({ label: 'Spanish' })
      await nativePicker.selectOption([
        { label: 'Spanish' },
        { label: 'English' },
      ])
    } else if (await form.getByRole('checkbox', { name: /Spanish/i }).count()) {
      await form.getByRole('checkbox', { name: /Spanish/i }).check()
      await form.getByRole('checkbox', { name: /English/i }).check()
    } else {
      for (const label of ['Spanish', 'English']) {
        const option = picker
          .getByText(new RegExp(`^${label}(?:\\s*\\([^)]*\\))?$`, 'i'))
          .filter({ visible: true })
          .last()
        if (!(await option.isVisible())) await trigger.click()
        await option.click()
      }
      await page.keyboard.press('Escape')
      await page.waitForFunction(
        () => {
          const form = document.querySelector('form')
          if (!form) return false
          const values = Array.from(new FormData(form).values())
          return values.includes('en') && values.includes('es')
        },
        null,
        { timeout: 1200 },
      )
    }
    const values = await form.evaluate((element) =>
      Array.from(new FormData(element).values()),
    )
    note(
      'submittedLanguageCodes',
      values.filter((value) => value === 'en' || value === 'es'),
    )
    return values.includes('en') && values.includes('es')
  })
  await check('The receipt shows both codes in selection order', async () => {
    if (!selected) return false
    await submit.click()
    const text = await receipt.innerText()
    return /\bes\b[\s\S]*\ben\b/.test(text)
  })
  return use
})
