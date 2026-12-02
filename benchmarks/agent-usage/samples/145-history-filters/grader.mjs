import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const search = page.getByRole('textbox', { name: 'Search' })
  const status = page.getByRole('combobox', { name: 'Status' })
  const apply = page.getByRole('button', { name: 'Apply filters' })
  const length = () => page.evaluate(() => history.length)
  const content = () => page.locator('body').innerText()
  const selected = async name => (await status.locator('option:checked').textContent())?.trim().toLowerCase() === name
  const initial = await length()
  await check('Editing filters does not add history entries', async () => {
    await search.fill('alpha')
    await status.selectOption({ label: 'Open' })
    return await length() === initial
  })
  await check('Back and Forward restore applied filters and visible results', async () => {
    await apply.click()
    const firstLength = await length(), first = await content()
    await search.fill('beta')
    await status.selectOption({ label: 'Closed' })
    if (await length() !== firstLength) return false
    await apply.click()
    const second = await content()
    if (await length() !== firstLength + 1 || first === second) return false
    await page.goBack()
    if (await search.inputValue() !== 'alpha' || !await selected('open') || await content() !== first) return false
    await page.goForward()
    return await search.inputValue() === 'beta' && await selected('closed') && await content() === second
  })
  return null
})
