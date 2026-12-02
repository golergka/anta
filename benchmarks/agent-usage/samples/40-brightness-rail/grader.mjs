import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const slider = page.getByRole('slider', { name: 'Brightness' })
  const host = page.locator('a-slider').and(slider).or(page.locator('a-slider').filter({ has: slider }))
  const value = () => host.evaluate(el => el.value)
  await check('starts at 20', async () => await value() === 20)
  await check('keyboard adjusts brightness', async () => {
    await slider.press('ArrowRight')
    await page.waitForTimeout(100)
    return await value() === 21
  })
  await check('clicking the bar jumps', async () => {
    const bar = host.locator('[part~="control"]')
    const box = await bar.boundingBox()
    await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2)
    await page.waitForTimeout(100)
    return await value() >= 70
  })
  return requireAnta(host, 'a-slider', 'Anta slider for brightness rail')
})
