import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const staging = page.getByText('Staging', { exact: true }).filter({ visible: true }).first()
  const row = page.locator('tr, li, [role="row"], [data-row], article, div')
    .filter({ has: page.getByText('Production', { exact: true }) })
    .filter({ has: page.getByRole('button', { name: /star/i }) }).last()
  const star = page.getByRole('button', { name: /^Star Production$/i })
    .or(row.getByRole('button', { name: /^Star$/i })).filter({ visible: true }).first()
  const detail = page.getByRole('heading', { name: 'Staging', exact: true })
  await check('Row activation opens details', async () => {
    await staging.click()
    return detail.isVisible()
  })
  await check('Star does not change the current detail', async () => {
    await star.click()
    return await detail.isVisible() && await star.getAttribute('aria-pressed') === 'true'
  })
  return null
})
