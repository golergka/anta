import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
async function grade({ page, check }) {
  const row = visibleText(page, 'Draft: Q4 plan'),
    del = page
      .getByRole('button', { name: 'Delete draft', exact: true })
      .filter({ visible: true })
      .first(),
    cancel = page
      .getByRole('button', { name: 'Cancel', exact: true })
      .filter({ visible: true })
      .first()
  await Promise.all([row, del].map(waitForVisible))
  await check('confirmation persists after activation', async () => {
    await del.click()
    await waitForVisible(cancel)
    return (
      (await attachedAndPainted(cancel)) &&
      (await page.getByRole('dialog').count()) +
        (await page.getByRole('alertdialog').count()) ===
        1
    )
  })
  await check('cancel preserves row', async () => {
    await cancel.click()
    return await attachedAndPainted(row)
  })
  await del.click()
  await waitForVisible(cancel)
  const confirm = page
    .getByRole('button', { name: 'Delete draft', exact: true })
    .filter({ visible: true })
    .last()
  await confirm.click()
  return !(await attachedAndPainted(row))
}
await runGrader(grade)
