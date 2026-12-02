import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const trigger = page.getByRole('button', { name: /\bActions\b/i })
  const menu = page.locator('a-menu')
  const duplicate = page.getByRole('menuitem', { name: /^Duplicate\b/i })
  const use = await requireAnta(menu, 'a-menu', 'Anta Project actions menu')
  await check(
    'Keyboard opens the actions menu and focuses Duplicate',
    async () => {
      await trigger.focus()
      await page.keyboard.press('Enter')
      await page.keyboard.press('ArrowDown')
      if (!(await attachedAndPainted(duplicate))) return false
      return duplicate.evaluate((element) => {
        let target = element.ownerDocument.activeElement
        while (target) {
          if (target === element || element.contains(target)) return true
          target = target.shadowRoot?.activeElement
        }
        return (
          element.getAttribute('aria-selected') === 'true' ||
          (element.id &&
            element
              .closest('[aria-activedescendant]')
              ?.getAttribute('aria-activedescendant') === element.id)
        )
      })
    },
  )
  await check('Enter activates Duplicate', async () => {
    await page.keyboard.press('Enter')
    const region = page
      .locator('[role="status"], output, [aria-live]')
      .filter({ visible: true })
    await region
      .filter({ hasText: /\bDuplicate\b/i })
      .first()
      .waitFor({ state: 'visible', timeout: 1000 })
      .catch(() => {})
    return (
      (await attachedAndPainted(
        region.filter({ hasText: /\bDuplicate\b/i }),
      )) ||
      attachedAndPainted(
        visibleText(page, /\bDuplicate (?:chosen|selected)\b/i),
      )
    )
  })
  return use
})
