import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

async function sample({ page, check }) {
  const save = page.getByRole('button', { name: 'Save' })
  await page.clock.install()
  await waitForVisible(save)
  await check('Rapid Save creates one record and disables while pending', async () => {
    const box = await save.boundingBox()
    if (!box) return false
    await page.clock.pauseAt(new Date(Date.now() + 5000))
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    await page.mouse.click(x, y)
    const disabledDuring = await save.isDisabled()
    await page.mouse.click(x, y)
    await page.clock.fastForward(150)
    return disabledDuring && await page.getByText('Saved: Alex Morgan', { exact: true }).isVisible()
      && await page.getByText('Records: 1', { exact: true }).isVisible()
  })
  return null
}
await runGrader(sample)
