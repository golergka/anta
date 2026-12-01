import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
const row = (page, name) => page.locator('[data-job]').filter({ hasText: name })
async function sample({ page, check }) {
  const report = row(page, 'Generate report'); const down = report.getByRole('button', { name: 'Move down' }); const up = report.getByRole('button', { name: 'Move up' })
  await waitForVisible(report)
  await check('Jobs start in the requested order', async () => (await page.locator('[data-job]').allTextContents()).map(text => text.trim().split('Move')[0].trim()).join('|') === 'Import customers|Generate report|Send digest')
  await check('Keyboard activation moves the middle job down', async () => { await down.focus(); await page.keyboard.press('Enter'); return (await page.locator('[data-job]').allTextContents()).map(text => text.trim().split('Move')[0].trim()).join('|') === 'Import customers|Send digest|Generate report' })
  await check('Focus remains on an operable control in the moved row', async () => row(page, 'Generate report').evaluate(el => el.contains(el.getRootNode().activeElement) && (el.getRootNode().activeElement instanceof HTMLElement) && !el.getRootNode().activeElement.hasAttribute('disabled')))
  await check('Keyboard activation moves the job back up', async () => { const moved = row(page, 'Generate report'); await moved.getByRole('button', { name: 'Move up' }).focus(); await page.keyboard.press(' '); return (await page.locator('[data-job]').allTextContents()).map(text => text.trim().split('Move')[0].trim()).join('|') === 'Import customers|Generate report|Send digest' })
  return null
}
await runGrader(sample)
