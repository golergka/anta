import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const day = date => page.getByRole('gridcell', { name: `January ${date}, 2026` })
    .or(page.getByRole('button', { name: `January ${date}, 2026` })).filter({ visible: true }).first()
  const focused = date => day(date).evaluate(element => {
    const active = document.activeElement
    return active === element || element.contains(active) ||
      (!!element.id && active?.getAttribute('aria-activedescendant') === element.id)
  })
  const disabled = date => day(date).evaluate(element => element.matches(':disabled, [aria-disabled="true"]') || !!element.querySelector(':disabled, [aria-disabled="true"]'))
  await check('January 2 starts selected and focused; weekends are disabled', async () =>
    await day(2).getAttribute('aria-selected') === 'true' && await focused(2) && await disabled(3) && await disabled(4))
  await check('ArrowRight skips the weekend and Enter commits January 5', async () => {
    await page.keyboard.press('ArrowRight')
    if (!await focused(5)) return false
    await page.keyboard.press('Enter')
    return page.getByText('Selected: January 5, 2026', { exact: true }).isVisible()
  })
  return null
})
