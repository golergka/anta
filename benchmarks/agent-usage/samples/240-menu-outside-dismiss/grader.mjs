import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const use = await requireAnta(
    page.locator('a-menu'),
    'a-menu',
    'Anta menu for menu outside dismiss',
  )
  const trigger = page.getByRole('button', { name: /^Actions$/i })
  const rename = page.getByRole('menuitem', { name: /^Rename$/i })
  const details = visibleText(page, 'Project details').first()
  const status = page.locator('[role="status"], output, [aria-live]').first()

  await check(
    'Project details is noninteractive outside the menu',
    async () =>
      (await attachedAndPainted(details)) &&
      (await details.evaluate(
        (element) =>
          !element.closest(
            'button,a[href],input,[role="button"],[role="link"],[tabindex="0"]',
          ),
      )),
  )
  const opened = await check('Actions opens the menu', async () => {
    await trigger.click()
    return attachedAndPainted(rename)
  })
  await check(
    'Outside click dismisses the menu without an action',
    async () => {
      if (!opened) return false
      await details.click()
      await rename.waitFor({ state: 'hidden' })
      const text = (await status.count()) ? await status.innerText() : ''
      return text.trim() === ''
    },
  )
  return use
})
