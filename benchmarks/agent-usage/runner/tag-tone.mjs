import { runGrader } from './suite.mjs'
import png from '/opt/benchmark/node_modules/pngjs/lib/png-sync.js'
import { visibleText } from './locators.mjs'

async function paintsGreen(badge) {
  const options = { animations: 'disabled', scale: 'css' }
  const original = png.read(await badge.screenshot(options))
  // Grayscaling just the badge leaves any green page behind a transparent badge intact.
  const gray = png.read(
    await badge.screenshot({
      ...options,
      style:
        '[data-anta-grade-color-probe] { filter: grayscale(1) !important; }',
    }),
  )
  if (gray.width !== original.width || gray.height !== original.height)
    return false
  let greenPixels = 0
  for (let i = 0; i < original.data.length; i += 4) {
    const [red, green, blue] = original.data.subarray(i, i + 3)
    const lossOfGreen = green - red - (gray.data[i + 1] - gray.data[i])
    if (green - red >= 6 && green - blue >= 3 && lossOfGreen >= 5) greenPixels++
  }
  return greenPixels >= 6
}

export function runSuccessTagGrader(labelText) {
  return runGrader(async ({ page, check, requireAnta, requireUse, note }) => {
    const withCheckmark = new RegExp(
      `^(?:[✓✔]\\s*)?${RegExp.escape(labelText)}(?:\\s*[✓✔])?$`,
      'u',
    )
    const label = visibleText(page, labelText).or(
      page.getByText(withCheckmark).filter({ visible: true }),
    )
    await check(`${labelText} is visible`, async () => {
      await label.waitFor()
      return true
    })
    const tags = page.locator('a-tag')
    const tag = tags
      .and(label)
      .or(tags.filter({ has: label }))
      .filter({ visible: true })
    await check('badge shows success styling', async () => {
      const badge = (await tag.count()) === 1 ? tag : label
      await badge.evaluate((node) =>
        node.setAttribute('data-anta-grade-color-probe', ''),
      )
      try {
        return await paintsGreen(badge)
      } finally {
        await badge.evaluate((node) =>
          node.removeAttribute('data-anta-grade-color-probe'),
        )
      }
    })
    const usesTag = await requireAnta(tag, 'a-tag', `Anta ${labelText} tag`)
    if ((await tag.count()) !== 1) return false
    const appearance = await tag.evaluate((node) => {
      const tone = node.getAttribute('tone')
      const literal = node.style.getPropertyValue('--tag-tone-source').trim()
      return { tone, literal: CSS.supports('color', literal) ? literal : null }
    })
    const usesSuccess = appearance.tone === 'success'
    if (!usesSuccess) note('renderedTone', appearance)
    const successTone = await requireUse(
      `The ${labelText} tag must use tone=success; found ${appearance.tone ?? 'no tone'}.`,
      () => usesSuccess,
    )
    return usesTag && successTone
  })
}
