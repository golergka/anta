import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible, attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const title = visibleText(page, 'Workspace settings').first()
  const field = name => page.getByRole('textbox', { name, exact: true })
    .or(page.getByRole('combobox', { name, exact: true }))
    .or(page.getByLabel(name, { exact: true })).first()
  const project = field('Project name')
  const region = field('Region')
  const save = page.getByRole('button', { name: 'Save settings', exact: true }).filter({ visible: true }).first()
  const saved = visibleText(page, 'Settings saved').first()
  const antaPanel = page.locator('a-panel')

  async function surface() {
    await Promise.all([title, project, region, save].map(waitForVisible))
    const handles = await Promise.all([project, region, save].map(locator => locator.elementHandle()))
    try {
      await title.evaluate((element, fields) => {
        document.querySelectorAll('[data-grader-panel]').forEach(node => node.removeAttribute('data-grader-panel'))
        let panel = element.closest('a-panel')
        if (!panel) {
          panel = element.parentElement
          while (panel && !fields.every(field => panel.contains(field))) panel = panel.parentElement
        }
        if (panel && panel !== document.body && panel !== document.documentElement) panel.setAttribute('data-grader-panel', '')
      }, handles)
    } finally {
      await Promise.all(handles.map(handle => handle.dispose()))
    }
    return page.locator('[data-grader-panel]')
  }

  await check('A panel contains the settings fields', async () => {
    const panel = await surface()
    if (await panel.count() !== 1) return false
    return await panel.filter({ has: project }).filter({ has: region }).count() === 1
  })
  for (const width of [900, 480]) {
    await page.setViewportSize({ width, height: 600 })
    await reload()
    await check(`contains content at ${width}px`, async () => {
      const panel = await surface()
      if (await panel.filter({ has: project }).filter({ has: region }).count() !== 1) return false
      const fields = await Promise.all([project, region].map(locator => locator.boundingBox()))
      return panel.evaluate((element, { width, fields }) => {
        const box = element.getBoundingClientRect()
        return box.width > 0 && box.left >= -1 && box.right <= width + 1
          && element.scrollWidth <= element.clientWidth + 1
          && document.documentElement.scrollWidth <= width + 1
          && fields.every(field => field && field.x >= box.left - 1 && field.x + field.width <= box.right + 1)
      }, { width, fields })
    })
    await check(`save works at ${width}px`, async () => {
      if (await attachedAndPainted(saved)) return false
      await save.click()
      await waitForVisible(saved)
      return attachedAndPainted(saved)
    })
  }
  if (await antaPanel.count() !== 1 || !await project.count() || !await region.count()) return false
  const fields = await Promise.all([project, region].map(locator => locator.elementHandle()))
  try { return await antaPanel.evaluate((element, controls) => controls.every(control => element.contains(control)), fields) }
  finally { await Promise.all(fields.map(handle => handle.dispose())) }
})
