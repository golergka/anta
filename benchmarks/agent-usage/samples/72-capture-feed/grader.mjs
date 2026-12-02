import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const canvas = page
    .locator('a-capture[aria-label="Timeline canvas"]')
    .filter({ visible: true })
  const offset = page.getByText(/^Timeline offset:/)
  const selections = page.getByText(/^Selections:/)
  const number = async (locator) =>
    Number((await locator.textContent()).match(/-?\d+(?:\.\d+)?/)?.[0])
  const use = await requireAnta(
    canvas,
    'a-capture',
    'Anta capture for capture feed',
  )
  await check('wheel changes the offset', async () => {
    const initial = await number(offset)
    await canvas.hover()
    await page.waitForTimeout(800)
    await page.mouse.wheel(0, 100)
    await page.waitForTimeout(150)
    return (await number(offset)) > initial
  })
  await check('wheel up reverses the offset', async () => {
    const initial = await number(offset)
    await page.mouse.wheel(0, -100)
    await page.waitForTimeout(150)
    return (await number(offset)) < initial
  })
  await check('drag selection still works', async () => {
    const initial = await number(selections)
    const bounds = await canvas.boundingBox()
    await page.mouse.move(bounds.x + 30, bounds.y + 30)
    await page.mouse.down()
    await page.mouse.move(bounds.x + 100, bounds.y + 80, { steps: 4 })
    await page.mouse.up()
    await page.waitForTimeout(150)
    return (await number(selections)) > initial
  })
  return use
})
