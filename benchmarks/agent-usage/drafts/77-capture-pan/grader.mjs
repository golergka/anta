import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, session, check, isAnta }) => {
  const canvas = page.locator('a-capture').filter({ hasText: 'Timeline position:' })
  const position = async () => Number((await canvas.textContent()).match(/Timeline position:\s*(-?\d+(?:\.\d+)?)/)?.[1])
  const use = await isAnta(canvas, 'a-capture')
  await check('mouse drag pans timeline', async () => {
    const initial = await position()
    const box = await canvas.boundingBox()
    await page.mouse.move(box.x + 200, box.y + 60)
    await page.mouse.down()
    await page.mouse.move(box.x + 70, box.y + 60, { steps: 5 })
    await page.mouse.up()
    await page.waitForTimeout(100)
    const after = await position()
    return Number.isFinite(initial) && Number.isFinite(after) && after !== initial
  })
  await check('touch panning works in both surfaces', async () => {
    await session.send('Emulation.setTouchEmulationEnabled', { enabled: true })
    const feed = page.locator('a-capture').filter({ hasText: 'Activity position:' })
    const beforeFeed = await feed.textContent()
    const beforeTimeline = await position()
    for (const [surface, dx, dy] of [[feed, 0, -50], [canvas, -80, 0]]) {
      const box = await surface.boundingBox()
      const start = { x: Math.round(box.x + 180), y: Math.round(box.y + 60) }
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + dx, y: start.y + dy }] })
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await page.waitForTimeout(150)
    const afterTimeline = await position()
    return await feed.textContent() !== beforeFeed && Number.isFinite(beforeTimeline) && Number.isFinite(afterTimeline) && afterTimeline !== beforeTimeline
  })
  return use
})
