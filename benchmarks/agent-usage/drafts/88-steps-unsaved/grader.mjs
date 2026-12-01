import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, reload, check, isAnta }) => {
  const steps = page.locator('a-tabs[data-steps]')
  const setup = page.getByRole('tab', { name: 'Setup' })
  const review = page.getByRole('tab', { name: 'Review' })
  const current = page.getByLabel('Current step')
  await check('clean note allows navigation', async () => {
    await review.click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Current step"]')?.textContent === 'review')
    return review.evaluate(node => node.matches(':state(selected)'))
  })
  await check('unsaved note blocks navigation', async () => {
    await reload()
    await page.getByRole('textbox', { name: 'Note' }).fill('New note')
    await review.click()
    await page.getByText('Save changes first', { exact: true }).waitFor({ state: 'visible' })
    return await setup.evaluate(node => node.matches(':state(selected)')) && await current.textContent() === 'setup'
  })
  await check('saving allows navigation', async () => {
    await reload()
    await page.getByRole('textbox', { name: 'Note' }).fill('New note')
    await page.getByRole('button', { name: 'Save note' }).click()
    await review.click()
    await page.waitForFunction(() => document.querySelector('output[aria-label="Current step"]')?.textContent === 'review')
    return review.evaluate(node => node.matches(':state(selected)'))
  })
  return isAnta(steps, 'a-tabs')
})
