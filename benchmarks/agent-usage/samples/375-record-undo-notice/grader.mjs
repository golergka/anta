import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const toaster = page.locator('a-toaster')
  const notices = toaster.locator('a-toast')
  const archive = page.getByRole('button', { name: /\bArchive selected\b/i })
  const alpha = notices.getByText('Alpha report', { exact: true })
  const beta = notices.getByText('Beta report', { exact: true })
  const undoAlpha = notices.getByRole('button', {
    name: 'Undo Alpha',
    exact: true,
  })
  const undoBeta = notices.getByRole('button', {
    name: 'Undo Beta',
    exact: true,
  })

  await check('archive creates one notice with two records', async () => {
    await archive.click()
    await Promise.all([alpha, beta].map(waitForVisible))
    return (
      (await notices.count()) === 1 &&
      (await attachedAndPainted(alpha)) &&
      (await attachedAndPainted(beta))
    )
  })
  await check('Undo Alpha preserves Beta', async () => {
    await undoAlpha.click()
    await alpha.waitFor({ state: 'hidden' })
    return (await attachedAndPainted(beta)) && (await undoBeta.isEnabled())
  })
  await check(
    'Undo Beta removes final record and closes the notice',
    async () => {
      await undoBeta.click()
      await notices.waitFor({ state: 'hidden' })
      return !(await attachedAndPainted(beta))
    },
  )
  return await isAnta(toaster, 'a-toaster')
})
