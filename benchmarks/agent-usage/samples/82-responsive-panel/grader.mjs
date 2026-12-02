import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible, attachedAndPainted } from '../../runner/locators.mjs'
const save = page => page.getByRole('button', { name: 'Save settings', exact: true }).filter({ visible: true }).first()
async function grade({ page, check, reload }) {
  const panels = page.locator('a-panel')
  const panel = await panels.count() ? panels.first() : page.locator('main').first()
  const title = visibleText(page, 'Workspace settings'); const saved = visibleText(page, 'Settings saved')
  await Promise.all([title, save(page)].map(waitForVisible))
  await check('contains settings', async () => await attachedAndPainted(title))
  for (const width of [900, 480]) {
    await page.setViewportSize({ width, height: 600 })
    await reload()
    await check(`contains content at ${width}px`, async () => panel.evaluate((el, width) => { const box = el.getBoundingClientRect(); return box.width > 0 && box.x + box.width <= width + 1 && el.scrollWidth <= el.clientWidth + 1 }, width))
    await check(`save works at ${width}px`, async () => { await save(page).click(); await waitForVisible(saved); return await attachedAndPainted(saved) })
  }
  return await panel.count() === 1
}
await runGrader({ behavior: grade, use: async ({ page, isAnta }) => isAnta(page.locator('a-panel'), 'a-panel') })
