import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const avatar = page.locator('a-avatar')
  const field = labeledInput(page, /^Display name$/i)
  let original
  await check('starts with the existing name and portrait', async () => {
    original = await avatar.screenshot()
    return await field.inputValue() === 'Ada Stone' && await avatar.getAttribute('aria-label') === 'Ada Stone'
  })
  await check('editing updates the displayed and accessible name', async () => {
    await field.fill('Morgan Field')
    await page.waitForTimeout(100)
    return await page.getByRole('heading', { name: 'Morgan Field', exact: true }).isVisible() && await avatar.getAttribute('aria-label') === 'Morgan Field'
  })
  await check('the generated portrait stays the same', async () => {
    const edited = await avatar.screenshot()
    return Boolean(original) && original.equals(edited)
  })
  return isAnta(avatar, 'a-avatar')
})
