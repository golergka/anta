import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const northwind = page.getByRole('button', { name: 'Northwind', exact: true })
  const sort = page.getByRole('button', { name: 'Sort by amount' })
  await waitForVisible(northwind)
  await check('Northwind can be selected', async () => {
    await northwind.click()
    return (await northwind.getAttribute('aria-pressed')) === 'true'
  })
  await check('Selection follows Northwind after descending sort', async () => {
    await sort.click()
    return (
      (await page
        .getByRole('button', { name: 'Northwind', exact: true })
        .getAttribute('aria-pressed')) === 'true'
    )
  })
  return null
}
await runGrader(sample)
