import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
  hasOne,
} from '../../runner/locators.mjs'
async function cardFooter({ page, check, isAnta }) {
  const heading = visibleText(page, 'Backup options'),
    description = visibleText(page, 'Choose where backups are stored')
  const daily = visibleText(page, 'Daily snapshots'),
    weekly = visibleText(page, 'Weekly snapshots')
  const action = page
    .getByRole('button', { name: /^(Show|Hide) details$/i })
    .filter({ visible: true })
  await Promise.all([heading, description, action].map(waitForVisible))
  const card = page.locator('a-card').filter({ has: heading }).first()
  const footer = card.locator('a-card-footer')
  const use =
    (await hasOne(card)) &&
    (await isAnta(card, 'a-card')) &&
    (await hasOne(footer.filter({ has: action })))
  await check(
    'existing heading and description remain',
    async () =>
      (await attachedAndPainted(heading)) &&
      (await attachedAndPainted(description)),
  )
  const detailsHidden = async () =>
    !(await attachedAndPainted(daily)) && !(await attachedAndPainted(weekly))
  await check('details start hidden', detailsHidden)
  await check('first activation reveals both options', async () => {
    await action.click()
    await waitForVisible(daily)
    await waitForVisible(weekly)
    return (
      (await attachedAndPainted(daily)) && (await attachedAndPainted(weekly))
    )
  })
  await check('second activation hides both options', async () => {
    await action.click()
    return detailsHidden()
  })
  return use
}
await runGrader(cardFooter)
