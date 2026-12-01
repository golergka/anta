import { runGrader } from '../../runner/suite.mjs'
import { isAntaInput, labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

async function hasFocus(locator) {
  return locator.count().then(count => count === 1
    && locator.evaluate(element => element.getRootNode().activeElement === element))
}

await runGrader(async ({ page, check, isAnta }) => {
  const edit = page.getByRole('button', { name: /^Edit$/i })
  const name = labeledInput(page, /^Name$/i)
  const refresh = page.getByRole('button', { name: /^Refresh$/i })
  const close = page.getByRole('button', { name: /^Close$/i })
  const status = visibleText(page, /\bRefreshed\b/i)
  await check('Opening focuses Name', async () => {
    await edit.click()
    return hasFocus(name)
  })
  const use = await isAnta(page.locator('a-dialog'), 'a-dialog') && await isAntaInput(page, name, isAnta)
  await page.keyboard.press('Tab')
  await check('Tab moves to Refresh', () => hasFocus(refresh))
  await check('Refresh updates status and keeps keyboard focus', async () => {
    const before = await status.first().isVisible() ? await status.first().textContent() : null
    await page.keyboard.press('Enter')
    return await attachedAndPainted(status) && await status.first().textContent() !== before
      && await hasFocus(refresh)
  })
  await check('Closing restores focus to Edit', async () => {
    if (await close.count() === 1) await close.click()
    else await page.keyboard.press('Escape')
    await name.waitFor({ state: 'hidden' })
    return hasFocus(edit)
  })
  return use
})
