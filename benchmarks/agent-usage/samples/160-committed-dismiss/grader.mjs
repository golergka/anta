import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

async function behavior({ page, check }) {
  const notice = visibleText(page, 'Draft saved locally')
  const dismiss = page.getByRole('button', { name: 'Dismiss', exact: true })
  const name = page.getByRole('textbox', {
    name: 'Workspace name',
    exact: true,
  })
  const save = page
    .getByRole('button', { name: 'Save preferences', exact: true })
    .or(page.locator('a-button').and(visibleText(page, 'Save preferences')))

  const pending = await check('dismiss is only a request', async () => {
    if (!(await attachedAndPainted(notice))) return false
    await dismiss.click()
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    return await attachedAndPainted(notice)
  })
  const visibleUntilSave = await check(
    'unrelated change keeps notice',
    async () => {
      if (!pending) return false
      await name.fill('New workspace')
      return await attachedAndPainted(notice)
    },
  )
  await check('save closes the requested notice', async () => {
    if (!visibleUntilSave) return false
    await save.click()
    await notice.first().waitFor({ state: 'hidden' })
    await name.fill('Another workspace')
    return !(await attachedAndPainted(notice))
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta }) =>
    requireAnta(
      page.locator('a-banner').filter({ hasText: 'Draft saved locally' }),
      'a-banner',
      'Anta Draft saved locally banner',
    ),
})
