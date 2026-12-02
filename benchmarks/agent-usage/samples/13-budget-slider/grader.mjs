import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const slider = page.getByRole('slider', { name: 'Budget limit' })
  const summary = page
    .getByText(/^Limit:\s*/)
    .filter({ visible: true })
    .first()
  const values = {}

  async function read(step) {
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    values[step] = (await summary.textContent()).trim()
    return values[step]
  }

  await check(
    'starts at 20',
    async () => (await read('initial')) === 'Limit: 20',
  )
  await check('increment updates the budget to 25', async () => {
    await slider.press('ArrowRight')
    return (await read('incremented')) === 'Limit: 25'
  })
  await check('decrement updates the budget to 20', async () => {
    await slider.press('ArrowLeft')
    return (await read('decremented')) === 'Limit: 20'
  })
  await check('reset restores 20 after an edit', async () => {
    await slider.press('ArrowRight')
    await page
      .getByRole('button', { name: 'Reset budget', exact: true })
      .click()
    return (await read('reset')) === 'Limit: 20'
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
  return isAnta(host, 'a-slider')
})
