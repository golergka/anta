import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) { const slider = page.getByRole('slider', { name: 'Volume' }); await waitForVisible(slider); await check('Default and step are exact', async () => await slider.inputValue() === '40' && await slider.getAttribute('step') === '10'); await check('ArrowRight, Home, and End update the value', async () => { await slider.focus(); await page.keyboard.press('ArrowRight'); if (await slider.inputValue() !== '50') return false; await page.keyboard.press('Home'); if (await slider.inputValue() !== '0') return false; await page.keyboard.press('End'); return await slider.inputValue() === '100' }); return null }
await runGrader(sample)
