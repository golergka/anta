import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, requireAntaInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, requireUse, requireAnta, note }) => {
  const time = page.locator('a-input-time')
  const usesTime = (await time.count()) === 1
  const field = labeledInput(page, /^start time$/i)
  const use = usesTime
    ? await requireAnta(time, 'a-input-time', 'Anta Start time input')
    : await requireAntaInput(
        page,
        field,
        requireUse,
        requireAnta,
        'Start time field',
      )
  await check('initial time', async () =>
    usesTime
      ? (await time.evaluate((el) => el.value)) === '09:30'
      : (await field.inputValue()) === '09:30',
  )
  await check('save edited time', async () => {
    if (usesTime) {
      await time.getByRole('textbox', { name: 'Hour' }).fill('10')
      await time.getByRole('textbox', { name: 'Minute' }).fill('45')
    } else {
      await field.fill('10:45')
    }
    await page.getByRole('button', { name: 'Save' }).click()
    const saved = await page
      .getByLabel('Saved draft')
      .or(page.locator('output'))
      .textContent()
    note('saved', saved)
    try {
      return JSON.parse(saved)?.time === '10:45'
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
      return false
    }
  })
  return use
})
