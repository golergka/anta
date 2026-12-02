import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const form = page.locator('form')
  const trigger = form.locator('a-input')
  const nativePicker = form.locator('select').filter({
    has: page.locator('option').filter({ hasText: /^Canada$/i }),
  })
  const picker = form.locator('a-menu')
  const save = page.getByRole('button', { name: /^Save\b/i })
  const receipt = page
    .locator('output, [role="status"], [aria-live]')
    .filter({ visible: true })
    .first()
  const use = await isAnta(picker, 'a-menu')
  await page.evaluate(() => {
    document.addEventListener(
      'submit',
      (event) => {
        document.documentElement.dataset.countrySubmission = JSON.stringify(
          Array.from(new FormData(event.target).values()),
        )
      },
      true,
    )
  })
  const selected = await check('Canada can be selected', async () => {
    if (await nativePicker.count()) {
      await nativePicker.selectOption({ label: 'Canada' })
      return (
        (await nativePicker.locator('option:checked').textContent()) ===
        'Canada'
      )
    }
    await trigger.click()
    await page
      .getByText('Canada', { exact: true })
      .filter({ visible: true })
      .last()
      .click()
    return (await trigger.evaluate((element) => element.value ?? '')).includes(
      'Canada',
    )
  })
  await check(
    'Save outside the form submits the selected country',
    async () => {
      if (
        !selected ||
        !(await save.evaluate((element) => !element.closest('form')))
      )
        return false
      await save.click()
      const submission = await page.evaluate(() =>
        JSON.parse(
          document.documentElement.dataset.countrySubmission ?? 'null',
        ),
      )
      note('formData', submission)
      return (
        submission?.includes('ca') && /\bca\b/i.test(await receipt.innerText())
      )
    },
  )
  return use
})
