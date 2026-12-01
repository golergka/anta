import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const panel = page.locator('a-panel')
  const status = page.locator('p, output, [role=status], [aria-live]').filter({ hasText: /\b(?:maximized|normal|restored)\b/i }).first()
  const toggle = page.getByRole('button', { name: 'Maximize / restore' })
  const note = labeledInput(page, /^Workspace note$/i)
  const maximized = () => panel.evaluate(el => el.shadowRoot?.querySelector('[part="content"]')?.matches(':popover-open') === true)
  await check('starts in normal view', async () => !(await maximized()) && /\b(?:normal|restored)\b/i.test(await status.textContent() || ''))
  await check('maximizes with the existing button', async () => {
    await note.fill('Remember this')
    await toggle.click()
    await page.waitForTimeout(100)
    return await maximized() && /\bmaximized\b/i.test(await status.textContent() || '')
  })
  await check('restores without losing the note', async () => {
    await toggle.click()
    await page.waitForTimeout(100)
    return !(await maximized()) && /\b(?:normal|restored)\b/i.test(await status.textContent() || '') && await note.inputValue() === 'Remember this'
  })
  return isAnta(panel, 'a-panel')
})
