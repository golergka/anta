import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const row = visibleText(page, 'Draft: Q4 plan')
  const deleteButtons = page.getByRole('button', { name: 'Delete draft', exact: true })
    .filter({ visible: true })
  const open = deleteButtons.first()
  const cancel = page.getByRole('button', { name: 'Cancel', exact: true })
    .filter({ visible: true }).first()
  await Promise.all([row, open].map(waitForVisible))

  await check('confirmation persists after activation', async () => {
    await open.click()
    await waitForVisible(cancel)
    const dialogs = await page.getByRole('dialog').count() + await page.getByRole('alertdialog').count()
    return await attachedAndPainted(cancel) && dialogs === 1
  })
  await check('cancel preserves row', async () => {
    await cancel.click()
    return await attachedAndPainted(row)
  })
  await check('confirmation deletes the draft', async () => {
    await open.click()
    await waitForVisible(cancel)
    await deleteButtons.last().click()
    return !await attachedAndPainted(row)
  })
  return null
})
