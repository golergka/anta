import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

async function sample({ page, check }) {
  const row = name => page.getByRole('row').filter({ hasText: name })
  const northwind = row('Northwind')
  const select = northwind.getByRole('checkbox').or(northwind.getByRole('radio'))
    .or(northwind.getByRole('button', { name: 'Northwind', exact: true })).first()
  const sort = page.getByRole('button', { name: 'Sort by amount', exact: true })
  const selected = async () => {
    const role = await select.getAttribute('role')
    const tag = await select.evaluate(el => el.tagName.toLowerCase())
    if (tag === 'input' || role === 'checkbox' || role === 'radio') return select.isChecked()
    return await select.getAttribute('aria-pressed') === 'true'
  }
  await waitForVisible(sort)
  await check('Northwind can be selected', async () => {
    await select.click()
    return selected()
  })
  await check('Invoices are sorted descending', async () => {
    await sort.click()
    const names = await page.getByRole('row').allTextContents()
    const rows = names.filter(text => /Northwind|Alpine|Contoso|Fabrikam/.test(text))
    return rows.length === 4 && ['Contoso', 'Northwind', 'Fabrikam', 'Alpine'].every((name, index) => rows[index].includes(name))
  })
  await check('Selection follows Northwind after sorting', selected)
  return null
}
await runGrader(sample)
