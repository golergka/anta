import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, requireAntaInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

async function behavior({ page, check }) {
  const time = page.locator('a-input-time').filter({ hasText: 'Reminder time' })
  const segmented = (await time.count()) === 1
  const field = labeledInput(page, /^Reminder time$/i).or(
    page
      .getByLabel('Reminder time', { exact: true })
      .and(page.locator('input[type="time"]')),
  )
  const hour = time.getByRole('textbox', { name: 'Hour' })
  const minute = time.getByRole('textbox', { name: 'Minute' })
  const error = visibleText(page, 'Enter a complete time')
  await check('incomplete blur shows error without false time', async () => {
    if (segmented) {
      await minute.fill('')
      await minute.blur()
    } else {
      await field.fill('')
      await field.blur()
    }
    const announced = page
      .getByRole('alert')
      .filter({ hasText: 'Enter a complete time' })
    const described = await (segmented ? time : field).evaluate((node) => {
      const ids = node.getAttribute('aria-describedby')?.split(/\s+/) ?? []
      return ids.some(
        (id) =>
          node.getRootNode().getElementById(id)?.textContent?.trim() ===
          'Enter a complete time',
      )
    })
    return (
      (await attachedAndPainted(error)) &&
      ((await attachedAndPainted(announced)) || described) &&
      !(await attachedAndPainted(visibleText(page, /\b00:00\b/)))
    )
  })
  await check('correction clears error and updates summary', async () => {
    if (segmented) {
      await hour.fill('10')
      await minute.fill('45')
      await minute.blur()
    } else {
      await field.fill('10:45')
      await field.blur()
    }
    return (
      !(await attachedAndPainted(error)) &&
      (await attachedAndPainted(visibleText(page, /\b10:45\b/)))
    )
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireUse, requireAnta }) => {
    const time = page
      .locator('a-input-time')
      .filter({ hasText: 'Reminder time' })
    if ((await time.count()) === 1)
      return requireAnta(time, 'a-input-time', 'Anta Reminder time input')
    return requireAntaInput(
      page,
      labeledInput(page, /^Reminder time$/i),
      requireUse,
      requireAnta,
      'Reminder time field',
    )
  },
})
