import { runGrader } from '../../runner/suite.mjs'
async function sample({ page, check }) {
  const select = page.getByRole('button', { name: /Americas|Europe|Asia/ }).first()
  async function choose(value, label) {
    await select.click(); await page.getByRole('option', { name: label, exact: true }).click()
  }
  await check('default region and timezone', async () => await select.getAttribute('value').then(v => v === 'americas').catch(() => select.getAttribute('aria-label').then(v => /Americas/.test(v ?? ''))) && await page.getByText('Timezone: UTC−5').isVisible())
  await check('Europe updates the readout', async () => { await choose('europe', 'Europe'); return await page.getByText('Timezone: UTC+1').isVisible() })
  await check('Asia updates the readout', async () => { await choose('asia', 'Asia'); return await page.getByText('Timezone: UTC+9').isVisible() })
  await check('Reset restores the default', async () => { await page.getByRole('button', { name: 'Reset' }).click(); return await select.inputValue() === 'americas' && await page.getByText('Timezone: UTC−5').isVisible() })
  return false
}
await runGrader(sample)
