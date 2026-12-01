import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const guide = page.locator('a-tooltip').filter({ hasText: 'guide' })
  const feedback = page.locator('a-tooltip').filter({ hasText: 'Changes in this release' })
  const count = text => page.getByText(text, { exact: true }).isVisible()
  await check('guide link does not select the card', async () => {
    await guide.locator('..').hover()
    await page.waitForTimeout(700)
    await guide.getByRole('link', { name: 'guide' }).click()
    return count('Card selections: 0')
  })
  await check('feedback action increases helpful count', async () => {
    await page.getByRole('heading', { name: 'Release dashboard' }).hover()
    await page.waitForTimeout(600)
    await feedback.locator('..').hover()
    await page.waitForTimeout(700)
    await feedback.getByRole('button', { name: 'Mark helpful' }).click()
    await page.waitForTimeout(150)
    return count('Helpful: 1')
  })
  await check('feedback action does not select the card', async () => count('Card selections: 0'))
  await check('card itself remains selectable', async () => {
    await page.getByText('Click this card to select the release.').click()
    return count('Card selections: 1')
  })
  return isAnta(feedback, 'a-tooltip')
})
