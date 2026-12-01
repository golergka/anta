import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const slider = page.getByRole('slider', { name: 'Brightness' })
  const host = page.locator('a-slider').and(slider).or(page.locator('a-slider').filter({ has: slider }))
  const value = () => host.evaluate(el => el.value)
  const saves = page.getByLabel('Brightness saves')
  const saved = page.getByLabel('Saved brightness')
  let first
  let second
  await check('starts at twenty with no saves', async () => await value() === 20 && (await saves.textContent()) === '0')
  await check('preview changes during drag without saving', async () => {
    const thumb = await host.locator('[part~="thumb-1"]').boundingBox()
    const rail = await host.locator('[part~="rail-area"]').boundingBox()
    await page.mouse.move(thumb.x + thumb.width / 2, thumb.y + thumb.height / 2)
    await page.mouse.down()
    await page.mouse.move(rail.x + rail.width * 0.45, rail.y + rail.height / 2)
    await page.waitForTimeout(100)
    first = await value()
    await page.mouse.move(rail.x + rail.width * 0.75, rail.y + rail.height / 2)
    await page.waitForTimeout(100)
    second = await value()
    return first > 20 && second > first && (await saves.textContent()) === '0'
  })
  await check('release saves the final value once', async () => {
    await page.mouse.up()
    await page.waitForTimeout(100)
    return (await saves.textContent()) === '1' && Number(await saved.textContent()) === await value()
  })
  await check('keyboard step saves once', async () => {
    await slider.focus()
    await slider.press('ArrowRight')
    await page.waitForTimeout(100)
    return (await saves.textContent()) === '2' && Number(await saved.textContent()) === await value()
  })
  return isAnta(host, 'a-slider')
})
