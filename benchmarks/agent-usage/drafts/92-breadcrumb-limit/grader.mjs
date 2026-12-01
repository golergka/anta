import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const nav = page.getByRole('navigation', { name: 'Report location' })
  const links = nav.getByRole('link').filter({ visible: true })
  const buttons = nav.getByRole('button').filter({ visible: true })
  const directItem = label => nav.getByRole('link', { name: label, exact: true })
    .or(nav.getByRole('button', { name: label, exact: true })).filter({ visible: true })
  await check('project trail remains', async () => {
    const project = page.getByRole('navigation', { name: 'Project location' })
    const current = project.getByRole('button', { name: 'Overview' }).or(project.getByRole('link', { name: 'Overview' }))
    return await project.isVisible() && await current.isVisible()
  })
  await check('at most three visible controls', async () => {
    const count = await links.count() + await buttons.count()
    note('visibleControls', count)
    return count <= 3
  })
  await check('current report is visible', async () => directItem('Q4 report').isVisible())
  await check('all path entries are reachable', async () => {
    const entries = [ ['Home', '#home'], ['Workspace', '#workspace'], ['Research', '#research'], ['Reports', '#reports'] ]
    for (const [label, hash] of entries) {
      const link = directItem(label)
      if (await link.count()) {
        await link.click()
      } else {
        await nav.getByRole('button', { name: /more/i }).click()
        await nav.getByRole('menuitem', { name: label, exact: true }).click()
      }
      if (await page.evaluate(() => location.hash) !== hash) return false
    }
    return true
  })
  return isAnta(nav, 'a-breadcrumbs')
})
