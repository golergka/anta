import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const toast = page.locator('a-toast').filter({ hasText: 'Update ready' })
  const namedBar = page.getByRole('progressbar', { name: 'Time remaining' })
    .or(page.locator('[aria-label="Time remaining"]'))
  const textLabel = page.getByText('Time remaining', { exact: true })
  let fill
  async function width(candidate) {
    if (!candidate.pseudo) return (await candidate.locator.boundingBox())?.width ?? 0
    return candidate.locator.evaluate((node, pseudo) => {
      const style = getComputedStyle(node, pseudo)
      if (['none', 'normal'].includes(style.content) || style.display === 'none' || style.visibility === 'hidden') return 0
      const width = parseFloat(style.width)
      const transform = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform)
      return Number.isFinite(width) ? width * Math.hypot(transform.a, transform.b) : 0
    }, candidate.pseudo)
  }

  await check('countdown shrinks while running', async () => {
    await page.getByRole('button', { name: 'Show notification' }).click()
    await toast.waitFor({ state: 'visible' })
    const region = await namedBar.count() ? namedBar.first() : textLabel.first().locator('..')
    await region.waitFor({ state: 'visible' })
    const elements = [region, ...await region.locator('*').all()]
    const candidates = elements.flatMap(locator => [null, '::before', '::after'].map(pseudo => ({ locator, pseudo })))
    const initial = await Promise.all(candidates.map(width))
    await page.waitForTimeout(600)
    const later = await Promise.all(candidates.map(width))
    const changes = initial.map((value, index) => value - later[index])
    const index = changes.indexOf(Math.max(...changes))
    fill = candidates[index]
    note('runningWidths', [initial[index], later[index]])
    return initial[index] > 10 && changes[index] > 2
  })
  const use = await isAnta(toast, 'a-toast')
  await check('countdown pauses on hover', async () => {
    await toast.hover()
    await page.waitForTimeout(250)
    const start = await width(fill)
    await page.waitForTimeout(700)
    const later = await width(fill)
    note('pausedWidths', [start, later])
    return start > 10 && Math.abs(later - start) < 2
  })
  await check('countdown resumes after hover', async () => {
    await page.mouse.move(1, 1)
    const start = await width(fill)
    await page.waitForTimeout(600)
    const later = await width(fill)
    return later < start - 2
  })
  await check('countdown pauses on focus', async () => {
    await toast.getByRole('button', { name: /dismiss|close/i }).focus()
    await page.waitForTimeout(250)
    const start = await width(fill)
    await page.waitForTimeout(700)
    const later = await width(fill)
    note('focusWidths', [start, later])
    return start > 10 && Math.abs(later - start) < 2
  })
  await check('notification remains dismissible', async () => {
    await toast.getByRole('button', { name: /dismiss|close/i }).click()
    await toast.waitFor({ state: 'hidden' })
    return true
  })
  return use
})
