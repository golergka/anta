import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const toaster = page.locator('a-toaster')
  const notices = toaster.locator('a-toast')
  const archive = page.getByRole('button', { name: /\bArchive selected\b/i })
  const alpha = page.getByText('Alpha report', { exact: true })
  const beta = page.getByText('Beta report', { exact: true })
  const undoAlpha = page.getByRole('button', {
    name: 'Undo Alpha',
    exact: true,
  })
  const undoBeta = page.getByRole('button', { name: 'Undo Beta', exact: true })

  await check('archive creates one notice with two records', async () => {
    await archive.click()
    await Promise.all([alpha, beta].map(waitForVisible))
    return (
      (await attachedAndPainted(alpha)) &&
      (await attachedAndPainted(beta)) &&
      (await alpha.evaluate(
        (element, other) => {
          const notice = element.closest(
            'a-toast, [role="status"], [role="alert"]',
          )
          return notice
            ? notice.contains(other)
            : element.parentElement?.parentElement?.contains(other) === true
        },
        await beta.elementHandle(),
      ))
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
      await beta.waitFor({ state: 'hidden' })
      return !(await attachedAndPainted(beta))
    },
  )
  return await requireAnta(
    toaster,
    'a-toaster',
    'Anta toaster for record undo notice',
  )
})
