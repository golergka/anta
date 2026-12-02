import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const trigger = page.getByRole('button', { name: /^Delete draft$/i }).first()
  const dialog = page
    .getByRole('dialog')
    .or(page.getByRole('alertdialog'))
    .filter({ visible: true })
  const cancel = page
    .getByRole('button', { name: /^Cancel$/i })
    .filter({ visible: true })
  const focused = (locator) =>
    locator
      .count()
      .then(
        (count) =>
          count === 1 &&
          locator.evaluate((element) => element.matches(':focus')),
      )
  const opened = await check('The confirmation dialog opens', async () => {
    await trigger.click()
    return attachedAndPainted(dialog)
  })
  const use = await isAnta(page.locator('a-dialog'), 'a-dialog')
  await check('Cancel receives initial focus', () => focused(cancel))
  await check('Escape closes and restores trigger focus', async () => {
    if (!opened) return false
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden', timeout: 1800 })
    return focused(trigger)
  })
  return use
})
