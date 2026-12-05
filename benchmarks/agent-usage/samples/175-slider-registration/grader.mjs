import { runGrader } from '../../runner/suite.mjs'

async function behavior({ page, check }) {
  const slider = page.getByRole('slider', { name: 'Volume' })
  async function shows(value) {
    const display = page
      .getByText(new RegExp(`^(?:Volume:\\s*)?${value}(?:\\s*%)?$`, 'i'))
      .filter({ visible: true })
    return display.first().isVisible()
  }
  await check('the visible default is 40', () => shows(40))
  await check('ArrowRight, Home, and End update the value', async () => {
    await slider.focus({ timeout: 1500 })
    await page.keyboard.press('ArrowRight')
    if (!(await shows(50))) return false
    await page.keyboard.press('Home')
    if (!(await shows(0))) return false
    await page.keyboard.press('ArrowLeft')
    if (!(await shows(0))) return false
    await page.keyboard.press('End')
    if (!(await shows(100))) return false
    await page.keyboard.press('ArrowRight')
    return shows(100)
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta }) => {
    const slider = page.getByRole('slider', { name: 'Volume' })
    const host = page
      .locator('a-slider')
      .and(slider)
      .or(page.locator('a-slider').filter({ has: slider }))
    return requireAnta(host, 'a-slider', 'Anta Volume slider')
  },
})
