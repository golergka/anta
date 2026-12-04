import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

function contrast(locator) {
  return locator.evaluate((element) => {
    const context = document.createElement('canvas').getContext('2d')
    const rgb = (color) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data].map(
        (channel) => channel / 255,
      )
    }
    const luminance = ([red, green, blue]) => {
      const linear = (val) =>
        val <= 0.04045 ? val / 12.92 : ((val + 0.055) / 1.055) ** 2.4
      return (
        0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue)
      )
    }
    let background = [1, 1, 1]
    const layers = []
    for (
      let node = element;
      node;
      node = node.assignedSlot ?? node.parentElement ?? node.getRootNode().host
    ) {
      layers.push(rgb(getComputedStyle(node).backgroundColor))
      if (layers.at(-1)[3] === 1) break
    }
    for (const [red, green, blue, alpha] of layers.reverse()) {
      background = [red, green, blue].map(
        (value, channel) => value * alpha + background[channel] * (1 - alpha),
      )
    }
    const [high, low] = [
      luminance(rgb(getComputedStyle(element).color)),
      luminance(background),
    ].sort((first, second) => second - first)
    return (high + 0.05) / (low + 0.05)
  })
}

await runGrader(async ({ page, check, requireAnta, note }) => {
  const banner = page.locator('a-banner')
  const exactCopy = Number(process.env.ANTA_GRADER_CONTEXT_LEVEL ?? 0) === 21
  const content = [
    exactCopy
      ? page.getByText('Subscription expires soon', { exact: true })
      : page
          .getByText(/subscription/i)
          .filter({ visible: true })
          .last(),
    exactCopy
      ? page.getByText('Renew before Friday to keep access.', { exact: true })
      : page
          .getByText(/renew.*(?:access|friday)/i)
          .filter({ visible: true })
          .last(),
    page.getByRole('button', { name: 'Renew plan', exact: true }),
  ].map((locator) => locator.first())

  const dark = page
    .getByRole('button', { name: /dark/i })
    .or(page.getByRole('switch', { name: /theme|dark/i }))
    .or(page.getByRole('button', { name: /theme/i }))
    .first()
  const light = page
    .getByRole('button', { name: /^light(?: theme)?$/i })
    .first()

  for (const mode of ['light', 'dark']) {
    await check(`${mode} theme is readable`, async () => {
      if (mode === 'light' && (await light.isVisible())) await light.click()
      if (mode === 'dark') await dark.click()
      await Promise.all(content.map(waitForVisible))
      if (
        !(
          await Promise.all(content.map((locator) => locator.isVisible()))
        ).every(Boolean)
      )
        return false
      const ratios = await Promise.all(content.map(contrast))
      note(`${mode}Ratios`, ratios)
      return ratios.every((ratio) => ratio >= 4.5)
    })
  }
  return await requireAnta(
    banner,
    'a-banner',
    'Anta banner for theme warning banner',
  )
})
