import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const target = page.getByRole('region', { name: 'Import job' })
  const reference = page.getByRole('region', { name: 'Backup job' })
  const tag = target.locator('a-tag')
  const waiting = reference.locator('a-tag')
  async function color(locator, property) {
    return locator.evaluate((node, property) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const context = canvas.getContext('2d')
      context.fillStyle = getComputedStyle(node)[property]
      context.fillRect(0, 0, 1, 1)
      return Array.from(context.getImageData(0, 0, 1, 1).data)
    }, property)
  }
  async function sameAppearance() {
    for (const property of ['color', 'backgroundColor']) {
      const [actual, expected] = await Promise.all([color(tag, property), color(waiting, property)])
      if (actual.some((channel, i) => Math.abs(channel - expected[i]) > 12)) return false
    }
    return true
  }
  await check('starts waiting with warning appearance', async () => (await tag.innerText()).includes('Waiting') && await sameAppearance())
  await check('pause updates the status', async () => {
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    await page.waitForTimeout(100)
    return (await tag.innerText()).includes('Paused')
  })
  await check('paused keeps the warning appearance', sameAppearance)
  note('tone', await tag.getAttribute('tone'))
  return isAnta(tag, 'a-tag')
})
