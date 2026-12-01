import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) { const field = page.getByRole('textbox', { name: 'Project search' }); const status = page.getByRole('status'); await waitForVisible(field); await check('Newest response wins after both deterministic delays', async () => { await field.fill('a'); await field.fill('ab'); await page.waitForTimeout(80); if (!await status.getByText('Beta project', { exact: true }).isVisible()) return false; await page.waitForTimeout(240); return await status.getByText('Beta project', { exact: true }).isVisible() && !(await status.getByText('Alpha project', { exact: true }).isVisible()) }); return null }
await runGrader(sample)
