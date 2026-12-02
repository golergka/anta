import { navigate } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, note }) => {
  const progress = page.getByRole('progressbar')
  const canceled = visibleText(page, 'Indexing canceled')
  const value = () => progress.evaluate(element => {
    const raw = element.getAttribute('aria-valuenow') ?? element.getAttribute('value')
    return raw === null ? null : Number(raw)
  })
  const press = async name => {
    const button = page.getByRole('button', { name, exact: true })
    await button.evaluate(element => element.scrollIntoView({ block: 'nearest' }))
    const box = await button.boundingBox()
    if (!box) return false
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    return true
  }
  const start = new Date()
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(start.getTime() + 1000))
  try {
    await navigate(() => page.reload({ waitUntil: 'networkidle' }))
    let frozen = null
    await check('starts at numeric 40%', async () => await value() === 40)
    await check('cancel freezes numeric value', async () => {
      await page.clock.runFor(400)
      if (!await press('Cancel indexing') || !await canceled.isVisible()) return false
      frozen = await value()
      await page.clock.runFor(500)
      return frozen !== null && await value() === frozen
    })
    await check('resume advances from frozen value', async () => {
      if (frozen === null) { note('resumeBlockedBy', 'canceling indexing'); return false }
      if (await value() !== frozen || !await press('Resume indexing') || await value() !== frozen) return false
      for (let i = 0; i < 30; i++) {
        await page.clock.runFor(50)
        const current = await value()
        if (current < frozen) return false
        if (current > frozen) return true
      }
      return false
    })
  } finally {
    await page.clock.resume()
  }
  return null
})
