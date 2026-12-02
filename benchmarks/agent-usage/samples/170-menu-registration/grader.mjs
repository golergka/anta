import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, isAnta, requireUse }) => {
  const trigger = page.getByRole('button', { name: /\bActions\b/i })
  const menu = page.locator('a-menu')
  const duplicate = page.getByRole('menuitem', { name: /^Duplicate\b/i })
  const count = await menu.count()
  const hasMenu = await requireUse(`Expected one Anta menu (a-menu); found ${count}.`, async () => count === 1)
  let registered = false
  let installed = false
  if (hasMenu) {
    registered = await requireUse('The a-menu element is not registered as a custom element.', () => menu.evaluate(element => (
      !!customElements.get('a-menu') && Object.getPrototypeOf(element) === customElements.get('a-menu').prototype
    )))
    if (registered) {
      installed = await requireUse('The menu does not use the installed Anta implementation.', () => isAnta(menu, 'a-menu'))
    }
  }
  const use = hasMenu && registered && installed
  await check('Keyboard opens the actions menu and focuses Duplicate', async () => {
    await trigger.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('ArrowDown')
    if (!await attachedAndPainted(duplicate)) return false
    return duplicate.evaluate(element => {
      let target = element.ownerDocument.activeElement
      while (target) {
        if (target === element || element.contains(target)) return true
        target = target.shadowRoot?.activeElement
      }
      return element.getAttribute('aria-selected') === 'true'
        || element.id && element.closest('[aria-activedescendant]')?.getAttribute('aria-activedescendant') === element.id
    })
  })
  await check('Enter activates Duplicate', async () => {
    await page.keyboard.press('Enter')
    const region = page.locator('[role="status"], output, [aria-live]').filter({ visible: true })
    return await attachedAndPainted(region.filter({ hasText: /\bDuplicate\b/i }))
      || attachedAndPainted(visibleText(page, /\bDuplicate (?:chosen|selected)\b/i))
  })
  return use
})
