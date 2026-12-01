import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) { const select = page.getByRole('combobox', { name: 'Assignee' }).or(page.getByRole('textbox', { name: 'Assignee' })).or(page.getByRole('button', { name: /Assignee/ })).filter({ visible: true }); await waitForVisible(select); await check('ArrowDown and Enter select Bob', async () => { await select.focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(20); return await page.getByText('Assignee: bob', { exact: true }).isVisible() || await page.getByText('Bob', { exact: true }).isVisible() }); return null }
await runGrader(sample)
