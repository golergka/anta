import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const names = Array.from({ length: 16 }, (_, i) => `${String.fromCharCode(65 + Math.floor(i / 4))}${i % 4 + 1}`)
  const seat = name => page.getByRole('gridcell', { name, exact: true })
    .or(page.getByRole('button', { name, exact: true }))
    .or(page.getByRole('checkbox', { name, exact: true })).filter({ visible: true }).first()
  const selectionIs = async expected => {
    for (const name of names) {
      const selected = await seat(name).evaluate(element =>
        element.getAttribute('aria-selected') === 'true' || element.getAttribute('aria-pressed') === 'true' ||
        element.getAttribute('aria-checked') === 'true' || element.checked === true ||
        element.matches('[data-selected="true"], [data-state="selected"], .selected'))
      if (selected !== expected.includes(name)) return false
    }
    return true
  }
  await check('Plain click selects one seat', async () => {
    await seat('A1').click()
    return selectionIs(['A1'])
  })
  await check('Shift-click selects the complete rectangle', async () => {
    await seat('C3').click({ modifiers: ['Shift'] })
    return selectionIs(['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'])
  })
  await check('Plain click replaces the range', async () => {
    await seat('D4').click()
    return selectionIs(['D4'])
  })
  return null
})
