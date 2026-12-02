import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
async function grade({ page, check }) {
  const progress = page.getByRole('progressbar'),
    cancel = page.getByRole('button', { name: 'Cancel indexing', exact: true }),
    resume = page.getByRole('button', { name: 'Resume indexing', exact: true }),
    canceled = visibleText(page, 'Indexing canceled')
  await Promise.all([progress, cancel].map(waitForVisible))
  await check(
    'starts at numeric 40%',
    async () => (await progress.getAttribute('aria-valuenow')) === '40',
  )
  await page.waitForTimeout(120)
  const before = Number(await progress.getAttribute('aria-valuenow'))
  await cancel.click()
  await waitForVisible(canceled)
  await page.waitForTimeout(120)
  await check(
    'cancel freezes numeric value',
    async () => Number(await progress.getAttribute('aria-valuenow')) === before,
  )
  await resume.click()
  await page.waitForTimeout(120)
  await check(
    'resume advances from frozen value',
    async () => Number(await progress.getAttribute('aria-valuenow')) > before,
  )
  return true
}
await runGrader(grade)
