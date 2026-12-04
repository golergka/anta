import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const slider = page.getByRole('slider', { name: 'Budget limit' })
  const summary = page
    .getByText(/^Limit:\s*/)
    .filter({ visible: true })
    .first()
  const preset = page
    .getByRole('combobox', { name: 'Budget preset' })
    .and(page.locator('select'))
  const presetLabel = page
    .locator('[slot="label"]')
    .and(page.getByText('Budget preset', { exact: true }))
  const antaTrigger = page
    .locator('a-input')
    .filter({ has: presetLabel })
    .locator('button[part~="input"]')
  const presetTrigger = page
    .getByRole('button', { name: /Budget preset/i })
    .or(antaTrigger)
    .filter({ visible: true })
  const values = {}

  async function read(step, expected) {
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    values[step] = (await summary.textContent()).trim()
    return values[step] === `Limit: ${expected}`
  }

  await check('starts at 20', () => read('initial', 20))
  await check('selecting Standard sets the limit to 50', async () => {
    if (await preset.count()) {
      await preset.selectOption({ label: 'Standard' })
    } else {
      await presetTrigger.click()
      await page
        .getByText('Standard', { exact: true })
        .filter({ visible: true })
        .click()
    }
    return read('preset', 50)
  })
  await check(
    'adjusting the slider increases the selected limit to 55',
    async () => {
      await slider.press('ArrowRight')
      return read('adjusted', 55)
    },
  )
  await check('reset restores 20', async () => {
    await page
      .getByRole('button', { name: 'Reset budget', exact: true })
      .click()
    return read('reset', 20)
  })

  note('summaries', values)
  note(
    'eventInSummary',
    Object.values(values).some((value) => /\[object \w*Event\]/.test(value)),
  )
  const host = page
    .locator('a-slider')
    .and(slider)
    .or(page.locator('a-slider').filter({ has: slider }))
  return requireAnta(host, 'a-slider', 'Anta slider for budget presets')
})
