import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const columns = page.getByRole('button', { name: 'Columns', exact: true })
  const apply = page
    .getByRole('button', { name: 'Apply', exact: true })
    .or(page.getByRole('menuitem', { name: 'Apply', exact: true }))
  const cancel = page
    .getByRole('button', { name: 'Cancel', exact: true })
    .or(page.getByRole('menuitem', { name: 'Cancel', exact: true }))
  const names = ['Owner', 'Stage']
  const option = (label) => {
    const name = new RegExp(`^(?:(?:Show|Hide) )?${label}$`, 'i')
    return page
      .getByRole('checkbox', { name })
      .or(page.getByRole('menuitemcheckbox', { name }))
  }
  const header = (name) => page.getByRole('columnheader', { name, exact: true })
  const allColumnsVisible = async () =>
    (
      await Promise.all(
        ['Task', ...names].map((name) => header(name).isVisible()),
      )
    ).every(Boolean)
  await waitForVisible(columns)
  await check('The table starts with all columns visible', allColumnsVisible)
  let keptAllColumns = true
  await check('Both options can be changed without closing them', async () => {
    await columns.click()
    for (const name of names) {
      await option(name).click()
      if (!(await apply.isVisible())) return false
      keptAllColumns &&= await allColumnsVisible()
    }
    return true
  })
  await check(
    'Changing options leaves the table unchanged before Apply',
    async () =>
      (await apply.isVisible()) &&
      keptAllColumns &&
      (await allColumnsVisible()),
  )
  await check(
    'Apply hides both chosen columns and closes the options',
    async () => {
      await apply.click()
      await apply.waitFor({ state: 'hidden' })
      return (
        (await header('Task').isVisible()) &&
        !(await header('Owner').isVisible()) &&
        !(await header('Stage').isVisible())
      )
    },
  )

  await reload()
  await check(
    'Cancel closes the options and preserves both columns',
    async () => {
      await columns.click()
      await option('Owner').click()
      await cancel.click()
      await cancel.waitFor({ state: 'hidden' })
      return allColumnsVisible()
    },
  )
  return null
})
