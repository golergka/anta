import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  await page.evaluate(() => {
    window.__copiedHtml = ''
    window.__copiedPlain = ''
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        write: async (items) => {
          const item = items[0]
          if (item.types.includes('text/plain')) {
            window.__copiedPlain = await (
              await item.getType('text/plain')
            ).text()
          }
          if (item.types.includes('text/html')) {
            window.__copiedHtml = await (await item.getType('text/html')).text()
          }
        },
        writeText: async (text) => {
          window.__copiedPlain = text
        },
      },
    })
  })

  const refresh = page.getByRole('button', {
    name: 'Refresh result',
    exact: true,
  })
  const copy = page.getByRole('button', { name: 'Copy summary', exact: true })
  const checks = await Promise.all([
    requireAnta(page.locator('a-card'), 'a-card', 'Anta summary card'),
    requireAnta(
      page
        .locator('a-button')
        .filter({ has: page.locator('a-copy') })
        .first()
        .locator('a-copy'),
      'a-copy',
      'Anta copy control inside the button',
    ),
  ])
  const use = checks.every(Boolean)

  const hasCurrentResult = (text) =>
    ['Result updated', 'Improved search', 'Ready for review'].every((value) =>
      text.includes(value),
    ) &&
    ['Initial result', 'Old search', 'Refresh result', 'Copy summary'].every(
      (value) => !text.includes(value),
    )

  await check('copies refreshed current result', async () => {
    await refresh.click()
    await page
      .getByText('Result updated', { exact: true })
      .first()
      .waitFor({ state: 'visible' })
    await copy.click()
    await page.waitForFunction(
      () => window.__copiedPlain.length > 0,
      undefined,
      { timeout: 700 },
    )
    const text = await page.evaluate(() => window.__copiedPlain)
    note('copiedPlain', text)
    return hasCurrentResult(text)
  })
  await check('refreshed formatting is preserved', async () => {
    await page.waitForFunction(
      () => window.__copiedHtml.length > 0,
      undefined,
      { timeout: 700 },
    )
    const { html, text, boldHeading, emphasizedExplanation } =
      await page.evaluate(() => {
        const html = window.__copiedHtml
        const document = new DOMParser().parseFromString(html, 'text/html')
        const hasText = (selector, text) =>
          [...document.body.querySelectorAll(selector)].some((element) =>
            element.textContent.includes(text),
          )
        return {
          html,
          text: document.body.textContent,
          boldHeading: hasText(
            'strong, b, h1, h2, h3, h4, h5, h6, [style*="font-weight"]',
            'Result updated',
          ),
          emphasizedExplanation: hasText(
            'em, i, [style*="font-style"]',
            'Improved search',
          ),
        }
      })
    note('copiedHtml', html)
    return hasCurrentResult(text) && boldHeading && emphasizedExplanation
  })
  return use
})
