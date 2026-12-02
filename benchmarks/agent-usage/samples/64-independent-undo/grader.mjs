import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
const row = (page, name) =>
  page.getByText(name, { exact: true }).locator('xpath=..')
async function sample({ page, check }) {
  const report = row(page, 'Quarterly report')
  const update = row(page, 'Team update')
  await waitForVisible(report)
  await check(
    'Both messages start visible',
    async () => (await report.isVisible()) && (await update.isVisible()),
  )
  await check('Archiving both exposes independent undo actions', async () => {
    await report.getByRole('button', { name: 'Archive' }).click()
    await update.getByRole('button', { name: 'Archive' }).click()
    return (
      (await page.getByRole('button', { name: 'Undo' }).count()) === 2 &&
      (await row(page, 'Quarterly report').count()) === 0 &&
      (await row(page, 'Team update').count()) === 0
    )
  })
  await check('Undoing Team update restores only Team update', async () => {
    const action = page
      .getByText('Team update archived', { exact: true })
      .locator('xpath=..')
      .getByRole('button', { name: 'Undo' })
    if ((await action.count()) !== 1) return false
    await action.click()
    return (
      (await row(page, 'Team update').isVisible()) &&
      (await row(page, 'Quarterly report').count()) === 0
    )
  })
  await check(
    'Undoing Quarterly report restores only Quarterly report',
    async () => {
      const action = page
        .getByText('Quarterly report archived', { exact: true })
        .locator('xpath=..')
        .getByRole('button', { name: 'Undo' })
      if ((await action.count()) !== 1) return false
      await action.click()
      return (
        (await row(page, 'Quarterly report').isVisible()) &&
        (await row(page, 'Team update').isVisible())
      )
    },
  )
  return null
}
await runGrader(sample)
