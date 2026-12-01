import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) { const trigger = page.getByRole('button', { name: 'Actions' }); await waitForVisible(trigger); await check('Keyboard opens the actions menu and focuses Duplicate', async () => { await trigger.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('ArrowDown'); return await page.getByRole('menuitem', { name: 'Duplicate' }).isVisible() }); await check('Enter activates Duplicate', async () => { await page.keyboard.press('Enter'); await page.waitForTimeout(20); return await page.getByRole('status').getByText('Duplicate chosen', { exact: true }).isVisible() }); return null }
await runGrader(sample)
