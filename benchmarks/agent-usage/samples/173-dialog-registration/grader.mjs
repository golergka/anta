import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) { const trigger = page.getByRole('button', { name: 'Delete draft' }); await waitForVisible(trigger); await check('Dialog opens with Cancel focused', async () => { await trigger.click(); const cancel = page.getByRole('button', { name: 'Cancel' }); return await cancel.evaluate(el => el.getRootNode().activeElement === el) }); await check('Escape closes and restores trigger focus', async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(50); return !(await page.getByRole('button', { name: 'Cancel' }).isVisible()) && await trigger.evaluate(el => el.getRootNode().activeElement === el) }); return null }
await runGrader(sample)
