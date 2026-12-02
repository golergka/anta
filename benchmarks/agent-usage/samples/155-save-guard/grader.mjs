import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const save = page.getByRole('button', { name: 'Save', exact: true })
  const saved = page.getByText('Saved: Alex Morgan', { exact: true })
  const records = page.getByText('Records: 1', { exact: true })

  await check('Rapid Save creates one record and disables while pending', async () => {
    await save.scrollIntoViewIfNeeded()
    const bounds = await save.boundingBox()
    if (!bounds) return false
    const click = () => page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)

    // Keep the simulated 100 ms save pending across both real pointer clicks.
    const start = new Date()
    await page.clock.install({ time: start })
    await page.clock.pauseAt(new Date(start.getTime() + 1000))
    let disabledDuring
    try {
      await click()
      disabledDuring = await save.isDisabled()
      await click()
      await page.clock.runFor(150)
    } finally {
      await page.clock.resume()
    }
    if (!disabledDuring) return false
    await saved.waitFor()
    return records.isVisible()
  })
  return null
})
