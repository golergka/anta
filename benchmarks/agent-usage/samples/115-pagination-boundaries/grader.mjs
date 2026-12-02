import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const previous = page.getByRole('button', { name: 'Previous' })
  const next = page.getByRole('button', { name: 'Next' })
  await waitForVisible(next)
  await check(
    'Page 1 disables Previous',
    async () =>
      (await page
        .getByRole('heading', { name: 'Page 1', exact: true })
        .isVisible()) && (await previous.isDisabled()),
  )
  await check('Keyboard Next reaches Page 3', async () => {
    await next.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    return await page
      .getByRole('heading', { name: 'Page 3', exact: true })
      .isVisible()
  })
  await check(
    'Page 3 disables Next and keeps Previous usable',
    async () => (await next.isDisabled()) && !(await previous.isDisabled()),
  )
  return null
}
await runGrader(sample)
