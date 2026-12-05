import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'

async function contrast(locator) {
  return locator.evaluate((element) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })

    function color(value) {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)
      return Array.from(
        context.getImageData(0, 0, 1, 1).data,
        (component) => component / 255,
      )
    }

    function composite(foreground, background) {
      return background.map(
        (component, index) =>
          foreground[index] * foreground[3] + component * (1 - foreground[3]),
      )
    }

    function luminance(rgb) {
      const [red, green, blue] = rgb.map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      )
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue
    }

    const backgrounds = []
    for (
      let node = element;
      node;
      node = node.assignedSlot ?? node.parentElement ?? node.getRootNode().host
    ) {
      const rgba = color(getComputedStyle(node).backgroundColor)
      backgrounds.unshift(rgba)
      if (rgba[3] === 1) break
    }
    const background = backgrounds.reduce(
      (underneath, layer) => composite(layer, underneath),
      [1, 1, 1],
    )
    const foreground = composite(
      color(getComputedStyle(element).color),
      background,
    )
    const [lighter, darker] = [
      luminance(foreground),
      luminance(background),
    ].sort((left, right) => right - left)
    return (lighter + 0.05) / (darker + 0.05)
  })
}

async function behavior({ page, check, note }) {
  const healthy = visibleText(page, 'Healthy')
  const production = visibleText(page, 'Production')
  const toggle = page
    .getByRole('button', { name: /dark|light|theme/i })
    .or(page.getByRole('switch', { name: /dark|light|theme/i }))
    .or(page.getByRole('checkbox', { name: /dark|light|theme/i }))
    .filter({ visible: true })
    .first()
  await Promise.all([healthy, production, toggle].map(waitForVisible))

  await check(
    'status is visible',
    async () =>
      (await attachedAndPainted(healthy)) &&
      (await attachedAndPainted(production)),
  )
  for (const state of ['initial', 'switched']) {
    await check(`${state} status contrast`, async () => {
      if (state === 'switched') {
        await toggle.click()
        await page.evaluate(() => new Promise(requestAnimationFrame))
      }
      const ratio = await contrast(healthy)
      note(`${state}Contrast`, ratio)
      return ratio >= 4.5
    })
  }
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta }) =>
    (
      await Promise.all([
        requireAnta(
          page.locator('a-card').filter({ hasText: 'Production' }),
          'a-card',
          'Anta Production card',
        ),
        requireAnta(
          page.locator('a-tag').filter({ hasText: 'Healthy' }),
          'a-tag',
          'Anta Healthy status tag',
        ),
      ])
    ).every(Boolean),
})
