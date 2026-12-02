import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const control = (name) =>
    page
      .getByRole('button', { name, exact: true })
      .or(page.locator('summary').filter({ hasText: name }))
      .filter({ visible: true })
  const billing = control('How billing works')
  const exports = control('How exports work')
  const expanders = page.locator('a-expander')
  const use =
    (await expanders.count()) === 2 &&
    (
      await Promise.all(
        [0, 1].map((index) => isAnta(expanders.nth(index), 'a-expander')),
      )
    ).every(Boolean)
  const expanded = (trigger, open) =>
    trigger.evaluate((element, expected) => {
      const value = element.getAttribute('aria-expanded')
      if (value !== null) return value === String(expected)
      return element.closest('details')?.open === expected
    }, open)

  await check('Pointer opens and closes a disclosure', async () => {
    await billing.click()
    if (!(await expanded(billing, true))) return false
    await billing.click()
    return expanded(billing, false)
  })
  const opened = await check(
    'Enter and Space open each disclosure',
    async () => {
      await billing.press('Enter')
      await exports.press('Space')
      return (await expanded(billing, true)) && (await expanded(exports, true))
    },
  )
  await check('Collapse all closes both', async () => {
    if (!opened) return false
    await page.getByRole('button', { name: /^Collapse all$/i }).click()
    return (await expanded(billing, false)) && (await expanded(exports, false))
  })
  return use
})
