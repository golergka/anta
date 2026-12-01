import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible, attachedAndPainted } from '../../runner/locators.mjs'
const remove = (page, label) => page.getByRole('button', { name: `Remove ${label}`, exact: true }).filter({ visible: true }).first()
async function grade({ page, check }) {
  const owner = visibleText(page, 'Owner: Maya'), status = visibleText(page, 'Status: Failed'), all = visibleText(page, 'All statuses'), three = visibleText(page, '3 matching tasks'), five = visibleText(page, '5 matching tasks')
  await Promise.all([owner, status, remove(page, 'Status: Failed')].map(waitForVisible))
  await check('both chips and filtered count start visible', async () => await attachedAndPainted(owner) && await attachedAndPainted(status) && await attachedAndPainted(three))
  await check('status remove action is keyboard focusable', async () => { const action = remove(page, 'Status: Failed'); await action.focus(); return await action.evaluate(el => el.getRootNode().activeElement === el) })
  await check('removing status updates data and keeps owner chip', async () => { await page.keyboard.press('Enter'); await waitForVisible(all); await waitForVisible(five); return await attachedAndPainted(all) && await attachedAndPainted(five) && await attachedAndPainted(owner) })
  return true
}
await runGrader(grade)
