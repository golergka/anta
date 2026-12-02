import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const output = page.locator('output')
  const root = page
    .locator(':is(a-button, button, [role="button"]) + a-menu')
    .first()
  let dialog = root
  let search = page.getByRole('textbox', { name: 'Filter all facets' })
  await check('prefix matches Alpha', async () => {
    await root.locator('xpath=preceding-sibling::*[1]').click()
    if (!(await search.isVisible())) {
      await root.getByRole('menuitem', { name: 'Team', exact: true }).click()
      dialog = page
        .getByRole('dialog', { name: 'Team options' })
        .filter({ visible: true })
      search = dialog.getByRole('textbox', { name: 'Filter Team' })
    }
    await search.fill('al')
    return await dialog.getByText('Alpha', { exact: true }).isVisible()
  })
  await check('non-prefix text does not match', async () => {
    await search.fill('lph')
    return !(await dialog.getByText('Alpha', { exact: true }).isVisible())
  })
  await check('surrounding spaces do not change matches', async () => {
    await search.fill('  al  ')
    return await dialog.getByText('Alpha', { exact: true }).isVisible()
  })
  await check('selection updates filters', async () => {
    await search.fill('al')
    await dialog.getByText('Alpha', { exact: true }).click()
    await page.waitForTimeout(100)
    return JSON.parse(await output.textContent()).team === 'alpha'
  })
  return requireAnta(root, 'a-menu', 'Anta menu for facet search spaces')
})
