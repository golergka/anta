import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
async function grade({ page, check }) {
  const file = visibleText(page, 'release.zip'),
    status = visibleText(page, 'Uploading release.zip'),
    cancel = page
      .getByRole('button', { name: 'Cancel upload', exact: true })
      .filter({ visible: true })
      .first(),
    done = visibleText(page, 'Upload canceled')
  await Promise.all([file, status, cancel].map(waitForVisible))
  await check(
    'progress is accessible',
    async () =>
      (await page.getByRole('progressbar').count()) === 1 &&
      (await attachedAndPainted(status)),
  )
  await check('cancel stops upload', async () => {
    await cancel.click()
    await waitForVisible(done)
    return await attachedAndPainted(done)
  })
  return true
}
await runGrader(grade)
