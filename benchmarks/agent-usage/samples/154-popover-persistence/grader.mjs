import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, note }) => {
  const trigger = page.getByRole('button', { name: 'Notification preferences', exact: true })
  const dialog = page.getByRole('dialog').filter({ visible: true })
  const toggle = name => dialog.getByRole('switch', { name })
    .or(dialog.getByRole('checkbox', { name }))
  const email = toggle(/\bemail\b/i)
  const push = toggle(/\bpush\b/i)
  const bothOn = async () => await email.isChecked() && await push.isChecked()

  const open = async () => {
    if (!await dialog.isVisible()) await trigger.click()
    await dialog.waitFor({ state: 'visible' })
  }
  const turnedOn = await check('both toggles can be turned on independently', async () => {
    await open()
    if (await email.isChecked() || await push.isChecked()) return false
    await email.click()
    if (!await email.isChecked() || await push.isChecked()) return false
    await push.click()
    return bothOn()
  })

  const escaped = await check('Escape dismisses the popover', async () => {
    await open()
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    return true
  })

  let retainedAfterEscape = false
  const outside = await check('clicking outside dismisses the popover', async () => {
    await open()
    if (turnedOn && escaped) retainedAfterEscape = await bothOn()
    const panel = await dialog.boundingBox()
    const opener = await trigger.boundingBox()
    const viewport = page.viewportSize()
    if (!panel || !viewport) return false
    const pointIn = (x, y, box) => box && x >= box.x && x <= box.x + box.width &&
      y >= box.y && y <= box.y + box.height
    const candidates = [0.1, 0.5, 0.9].flatMap(y =>
      [0.1, 0.5, 0.9].map(x => [x * viewport.width, y * viewport.height]))
    const point = candidates.find(([x, y]) => !pointIn(x, y, panel) && !pointIn(x, y, opener))
    if (!point) return false
    await page.mouse.click(...point)
    await dialog.waitFor({ state: 'hidden' })
    return true
  })

  await check('both toggle states survive both reopenings', async () => {
    if (!turnedOn || !escaped || !outside) {
      note('persistenceBlockedBy', [
        ...(!turnedOn ? ['turning on both toggles'] : []),
        ...(!escaped ? ['Escape dismissal'] : []),
        ...(!outside ? ['outside dismissal'] : []),
      ])
      return false
    }
    await open()
    return retainedAfterEscape && await bothOn()
  })
  return null
})
