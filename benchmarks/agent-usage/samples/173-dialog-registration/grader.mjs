import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const trigger = page.getByRole('button', { name: 'Delete draft', exact: true })
  const cancel = page.getByRole('button', { name: 'Cancel', exact: true })
  const focused = (locator) => locator.and(page.locator(':focus'))
  const opened = await check('Dialog opens with Cancel focused', async () => {
    await trigger.click({ timeout: 1500 })
    await focused(cancel).waitFor({ timeout: 1500 })
    return true
  })
  await check('Escape closes and restores trigger focus', async () => {
    if (!opened) return false
    await page.keyboard.press('Escape')
    await cancel.waitFor({ state: 'hidden', timeout: 1500 })
    await focused(trigger).waitFor({ timeout: 1500 })
    return true
  })
  return null
})
