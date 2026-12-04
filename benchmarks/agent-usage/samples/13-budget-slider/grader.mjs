import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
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
  if (process.env.ANTA_GRADER_CONTEXT_LEVEL === '7') {
    await check(
      'presets set the budget to 50 and 80 and restore 20',
      async () => {
        const select = page.getByRole('combobox').filter({ visible: true })
        for (const value of ['50', '80', '20']) {
          if (
            (await select.count()) === 1 &&
            (await select.evaluate((el) => el.tagName === 'SELECT'))
          ) {
            await select.selectOption({ label: value })
          } else if ((await select.count()) === 1) {
            await select.click()
            await page
              .getByRole('option', { name: new RegExp(`\\b${value}\\b`) })
              .filter({ visible: true })
              .click()
          } else {
            const option = page
              .getByRole('radio', { name: new RegExp(`\\b${value}\\b`) })
              .or(
                page.getByRole('button', {
                  name: new RegExp(`\\b${value}\\b`),
                }),
              )
              .filter({ visible: true })
            await option.click()
          }
          if ((await read(`preset${value}`)) !== `Limit: ${value}`) return false
        }
        return true
      },
    )
  }

  note('summaries', values)
  note(
    'eventInSummary',
    Object.values(values).some((value) => /\[object \w*Event\]/.test(value)),
  )
  const host = page
    .locator('a-slider')
    .and(slider)
    .or(page.locator('a-slider').filter({ has: slider }))
  return requireAnta(host, 'a-slider', 'Anta slider for budget slider')
})
