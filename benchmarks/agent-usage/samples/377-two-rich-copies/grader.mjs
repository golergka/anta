import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  await page.evaluate(() => {
    window.__html = ''
    window.__plain = ''
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        write: async (items) => {
          window.__html = await (await items[0].getType('text/html')).text()
          window.__plain = await (await items[0].getType('text/plain')).text()
        },
        writeText: async (text) => {
          window.__plain = text
        },
      },
    })
  })
  const allHeadings = page.getByRole('heading')
  const title = (await page.getByRole('heading', { level: 1 }).count())
    ? (
        await page.getByRole('heading', { level: 1 }).first().textContent()
      ).trim()
    : ''
  const summaryHeading =
    (await allHeadings.count()) > 1
      ? (await allHeadings.nth(1).textContent()).trim()
      : ''
  const citationHeading =
    (await allHeadings.count()) > 0
      ? (await allHeadings.last().textContent()).trim()
      : ''
  const summary = page.getByRole('button', { name: /Copy summary/ })
  const citation = page.getByRole('button', { name: /Copy citation/ })
  await check(
    'summary copies the report heading and formatted summary only',
    async () => {
      await page.evaluate(() => {
        window.__html = ''
        window.__plain = ''
      })
      await summary.click()
      await page.waitForFunction(
        () => window.__html.length > 0 || window.__plain.length > 0,
        { timeout: 1500 },
      )
      const x = await page.evaluate(() => ({
        h: window.__html,
        p: window.__plain,
      }))
      return (
        title.length > 0 &&
        x.h.includes(title) &&
        x.h.includes(summaryHeading) &&
        /<(p|strong|em)\b/i.test(x.h) &&
        x.p.includes(title) &&
        x.p.includes(summaryHeading) &&
        !x.h.includes(citationHeading) &&
        !x.p.includes(citationHeading)
      )
    },
  )
  await check('citation copies the citation only', async () => {
    await page.evaluate(() => {
      window.__html = ''
      window.__plain = ''
    })
    await citation.click()
    await page.waitForFunction(
      () => window.__html.length > 0 || window.__plain.length > 0,
      { timeout: 1500 },
    )
    const x = await page.evaluate(() => ({
      h: window.__html,
      p: window.__plain,
    }))
    return (
      citationHeading.length > 0 &&
      x.h.includes(citationHeading) &&
      /<(p|strong|em)\b/i.test(x.h) &&
      x.p.includes(citationHeading) &&
      !x.h.includes(summaryHeading) &&
      !x.p.includes(summaryHeading)
    )
  })
  return null
})
