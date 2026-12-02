import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const bold = page.getByRole('button', { name: 'Bold' })
  const code = page.getByRole('button', { name: 'Code' })
  await waitForVisible(bold)
  await check('Bold and Code can be independently pressed', async () => {
    await bold.click()
    await code.focus()
    await page.keyboard.press('Enter')
    return (
      (await bold.getAttribute('aria-pressed')) === 'true' &&
      (await code.getAttribute('aria-pressed')) === 'true'
    )
  })
  await check('Toggling Bold off preserves Code', async () => {
    await bold.click()
    return (
      (await bold.getAttribute('aria-pressed')) === 'false' &&
      (await code.getAttribute('aria-pressed')) === 'true'
    )
  })
  return null
}
await runGrader(sample)
