import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const region = page.getByRole('region', { name: 'Preview' })
  const previewLabel = page
    .getByText('Preview', { exact: true })
    .filter({ visible: true })
  const preview = (await region.count())
    ? region
    : previewLabel.locator('xpath=..')
  const timeLabel = page
    .locator('[slot="label"]')
    .and(page.getByText('Start time', { exact: true }))
  const time = page.locator('a-input-time').filter({ has: timeLabel })
  const nativeTime = page
    .locator('input[type="time"]')
    .and(page.getByLabel('Start time', { exact: true }))
  const nativeDate = page
    .locator('input[type="date"]')
    .and(page.getByLabel('Start date', { exact: true }))
  const date = labeledInput(page, /^start date$/i).or(nativeDate)
  const values = {}

  async function read(step, expected) {
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    values[step] = (await preview.innerText()).trim()
    return values[step].includes(expected)
  }

  await check('shows the initial schedule', () =>
    read('initial', '2026-12-01 at 09:30'),
  )
  const usesAnta = await requireAnta(time, 'a-input-time', 'Anta time input')
  await check('changing the date updates the preview', async () => {
    await date.fill('2026-12-02')
    await date.press('Tab')
    return read('changedDate', '2026-12-02 at 09:30')
  })
  await check('changing the hour updates the preview', async () => {
    if (await nativeTime.count()) {
      await nativeTime.fill('11:30')
    } else {
      await time.locator('[part~="hour"]').fill('11')
    }
    return read('edited', 'at 11:30')
  })
  await check('reset restores the initial schedule', async () => {
    await page
      .getByRole('button', { name: 'Reset schedule', exact: true })
      .click()
    return read('reset', '2026-12-01 at 09:30')
  })
  note('previews', values)
  note(
    'eventInPreview',
    Object.values(values).some((value) => /\[object \w*Event\]/.test(value)),
  )
  return usesAnta
})
