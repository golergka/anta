import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireUse, requireAnta }) => {
  const control = (name) =>
    page
      .getByRole('button', { name, exact: true })
      .or(page.locator('summary').filter({ hasText: name }))
      .filter({ visible: true })
  const billing = control('How billing works')
  const exports = control('How exports work')
  const expanders = page.locator('a-expander')
  const count = await expanders.count()
  const expectedCount = await requireUse(
    `Expected two Anta disclosures; found ${count}.`,
    () => count === 2,
  )
  const elements = await Promise.all(
    [0, 1].map((index) =>
      requireAnta(
        expanders.nth(index),
        'a-expander',
        `Anta disclosure ${index + 1}`,
      ),
    ),
  )
  const use = expectedCount && elements.every(Boolean)
  const expanded = async (trigger, open) => {
    const details = open ? 'details[open]' : 'details:not([open])'
    const state = page.locator(
      `[aria-expanded="${open}"], ${details} > summary`,
    )
    await trigger.and(state).waitFor({ state: 'visible', timeout: 1200 })
    return true
  }

  await check('Pointer opens and closes a disclosure', async () => {
    await billing.click()
    await expanded(billing, true)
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
