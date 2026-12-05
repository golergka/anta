import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

async function readRange(readout) {
  return readout.evaluateAll((elements) => {
    for (const element of elements) {
      for (let line = element; line; line = line.parentElement) {
        const text = line.innerText
        if (!text || (/Draft range/i.test(text) && /Report range/i.test(text)))
          break
        const match = text.match(/\b(\d+)\s*(?:to|[-–—])\s*(\d+)\b/i)
        if (match) return `${match[1]}:${match[2]}`
      }
    }
    return null
  })
}

async function behavior({ page, check, reload }) {
  const sliders = page.getByRole('slider')
  const draft = page.getByText(/^Draft range\b/i)
  const report = page.getByText(/^Report range\b/i)
  await waitForVisible(sliders.first())

  await check(
    'Both ranges start at 20 to 80',
    async () =>
      (await sliders.count()) === 2 &&
      (await readRange(draft)) === '20:80' &&
      (await readRange(report)) === '20:80',
  )

  let heldRange
  await check(
    'Dragging updates the draft and leaves the report unchanged',
    async () => {
      const slider = sliders.first()
      const box = await slider.boundingBox()
      if (!box) return false
      const nativeRange = await slider.evaluate((element) =>
        element.matches('input[type="range"]'),
      )
      const x = box.x + box.width * (nativeRange ? 0.2 : 0.5)
      const y = box.y + box.height / 2
      const shift = nativeRange ? box.width / 4 : 85
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(
        Math.min(x + shift, page.viewportSize().width - 10),
        y,
        { steps: 8 },
      )
      heldRange = await readRange(draft)
      return (
        heldRange !== null &&
        heldRange !== '20:80' &&
        (await readRange(report)) === '20:80'
      )
    },
  )
  await check('Pointer release applies the draft range', async () => {
    await page.mouse.up()
    return (
      Boolean(heldRange && heldRange !== '20:80') &&
      (await readRange(report)) === heldRange
    )
  })
  await reload()
  await check('An arrow-key step applies the maximum immediately', async () => {
    await sliders.last().press('ArrowRight')
    return (
      (await readRange(draft)) === '20:90' &&
      (await readRange(report)) === '20:90'
    )
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta, requireUse }) => {
    const hosts = await page.locator('a-slider').all()
    const checks = await Promise.all([
      requireUse(
        `Expected one or two Anta range slider hosts; found ${hosts.length}.`,
        () => hosts.length >= 1 && hosts.length <= 2,
      ),
      requireUse(
        'Expected two visible range slider controls.',
        async () => (await page.getByRole('slider').count()) === 2,
      ),
      ...hosts.map(async (host, index) => {
        const controls = await Promise.all([
          requireAnta(host, 'a-slider', `Anta range slider ${index + 1}`),
          requireUse(
            `Anta range slider ${index + 1} does not contain a slider control.`,
            async () =>
              (await host.and(page.getByRole('slider')).count()) > 0 ||
              (await host.getByRole('slider').count()) > 0,
          ),
        ])
        return controls.every(Boolean)
      }),
    ])
    return checks.every(Boolean)
  },
})
