import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const labels = /^(?:Import customers|Generate report|Send digest)$/
  const initial = 'Import customers|Generate report|Send digest'
  const moved = 'Import customers|Send digest|Generate report'
  const order = async () =>
    (await page.getByText(labels).allTextContents())
      .map((text) => text.trim())
      .join('|')
  const moveUp = /^Move\b.*\bup\b/i
  const moveDown = /^Move\b.*\bdown\b/i
  const report = page
    .locator('main *')
    .filter({ has: page.getByText('Generate report', { exact: true }) })
    .filter({ has: page.getByRole('button', { name: moveUp }) })
    .filter({ has: page.getByRole('button', { name: moveDown }) })
    .last()
  const down = report.getByRole('button', { name: moveDown })
  const up = report.getByRole('button', { name: moveUp })

  await check(
    'Jobs start in the requested order',
    async () => (await order()) === initial,
  )
  await check('Keyboard activation moves the middle job down', async () => {
    await down.press('Enter')
    return (await order()) === moved
  })
  await check('Focus remains on an operable control in the moved row', () =>
    report.evaluate((element) => {
      let active = element.ownerDocument.activeElement
      while (active?.shadowRoot?.activeElement)
        active = active.shadowRoot.activeElement
      return (
        active !== null &&
        element.contains(active) &&
        !active.matches(':disabled,[aria-disabled="true"]')
      )
    }),
  )
  await check('Keyboard activation moves the job back up', async () => {
    await up.press('Space')
    return (await order()) === initial
  })
  await check('Pointer activation moves the job down', async () => {
    await down.click()
    return (await order()) === moved
  })
  return null
})
