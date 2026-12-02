import { runGrader } from '../../runner/suite.mjs'
import { visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const chart = page
    .getByRole('img', { name: /chart/i })
    .or(page.getByLabel(/chart/i).and(page.locator('[tabindex], canvas, svg')))
  const zoom = visibleText(page, /^Zoom \d+%$/)
  const level = async () => Number((await zoom.textContent()).match(/\d+/)[0])

  const scrollSurface = () =>
    chart.evaluateHandle((node) => {
      for (
        let parent = node.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (
          /(auto|scroll)/.test(getComputedStyle(parent).overflowY) &&
          parent.scrollHeight > parent.clientHeight
        )
          return parent
      }
      return document.scrollingElement
    })

  async function wheelScroll(surface, point) {
    const before = await surface.evaluate((node) => node.scrollTop)
    await page.mouse.move(point.x, point.y)
    await page.mouse.wheel(0, 160)
    await page.waitForFunction(
      ({ node, before }) => node.scrollTop > before,
      { node: surface, before },
      { timeout: 1200 },
    )
    return true
  }

  await check('focused chart zooms monotonically', async () => {
    await chart.focus()
    const start = await level()
    await chart.dispatchEvent('wheel', { deltaY: -100 })
    return (await level()) > start
  })
  await reload()
  await check('surrounding report scrolls', async () => {
    const surface = await scrollSurface()
    try {
      const point = await chart.evaluate((chart, surface) => {
        const chartBox = chart.getBoundingClientRect()
        const surfaceBox =
          surface === document.scrollingElement
            ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight }
            : surface.getBoundingClientRect()
        const x =
          (Math.max(0, surfaceBox.left) +
            Math.min(innerWidth, surfaceBox.right)) /
          2
        const below = Math.max(0, chartBox.bottom) + 4
        const above = Math.min(innerHeight, chartBox.top) - 4
        const y =
          below < Math.min(innerHeight, surfaceBox.bottom) ? below : above
        return y > Math.max(0, surfaceBox.top) ? { x, y } : null
      }, surface)
      return point !== null && (await wheelScroll(surface, point))
    } finally {
      await surface.dispose()
    }
  })
  await reload()
  await check('blurred chart scrolls rather than zooming', async () => {
    await chart.focus()
    await page.keyboard.press('Tab')
    if (await chart.evaluate((node) => node.matches(':focus'))) return false
    const before = await level()
    const box = await chart.boundingBox()
    const surface = await scrollSurface()
    try {
      const scrolled =
        box &&
        (await wheelScroll(surface, {
          x: box.x + box.width / 2,
          y: box.y + box.height / 2,
        }))
      return scrolled === true && (await level()) === before
    } finally {
      await surface.dispose()
    }
  })
  return null
})
