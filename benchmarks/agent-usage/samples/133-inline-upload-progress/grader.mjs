import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const file = visibleText(page, 'release.zip')
  const progress = page.getByRole('progressbar', { name: 'Uploading release.zip', exact: true })
  const status = page.getByRole('status').filter({ hasText: 'Uploading release.zip' })
  const anyProgress = page.getByRole('progressbar')
  const cancel = page.getByRole('button', { name: 'Cancel upload', exact: true })
  await check('Upload has an accessible status and shows 65% progress', async () => {
    if (!await attachedAndPainted(file) || await anyProgress.count() !== 1) return false
    const numeric = await anyProgress.evaluate(element => {
      const value = Number(element.getAttribute('aria-valuenow') ?? element.getAttribute('value'))
      const maximum = Number(element.getAttribute('aria-valuemax') ?? element.getAttribute('max') ?? 100)
      return value / maximum
    })
    return numeric === 0.65 && (await progress.count() === 1 || await attachedAndPainted(status))
  })
  await check('Cancel stops the upload', async () => {
    await cancel.click()
    const canceled = visibleText(page, 'Upload canceled')
    await waitForVisible(canceled)
    if (!await attachedAndPainted(canceled)) return false
    if (!await anyProgress.isVisible()) return true
    const before = await anyProgress.getAttribute('aria-valuenow') ?? await anyProgress.getAttribute('value')
    await page.waitForTimeout(250)
    return before === (await anyProgress.getAttribute('aria-valuenow') ?? await anyProgress.getAttribute('value'))
  })
  return null
})
