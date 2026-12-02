import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const field = page.getByLabel('Date', { exact: true }).or(page.locator('input[name="date"], select[name="date"]'))
  const submit = page.getByRole('button', { name: 'Submit', exact: true })
  const receipt = date => page.getByText(date).filter({ visible: true })
  const isSelect = () => field.evaluate(element => element.localName === 'select')
  const change = async date => {
    if (await isSelect()) await field.selectOption(date)
    else await field.fill(date)
  }
  await check('baseline date', async () => await field.inputValue() === '2026-12-15')
  await check('disallowed date is rejected', async () => {
    if (await isSelect() && await field.locator('option[value="2026-12-17"]:enabled').count() === 0) return true
    const invalid = page.getByText(/^(?:submitted(?: date)?\s*:?\s*)?2026-12-17[.!]?$/i)
      .filter({ visible: true })
    const visibleBefore = await invalid.count()
    await change('2026-12-17')
    await submit.click()
    return await invalid.count() <= visibleBefore
  })
  await check('receipt has submitted date', async () => {
    await change('2026-12-20')
    const submitted = receipt('2026-12-20')
    const visibleBefore = await submitted.count()
    await submit.click()
    return await submitted.count() > visibleBefore
  })
  await check('reset restores baseline', async () => {
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    return await field.inputValue() === '2026-12-15'
  })
  return null
})
