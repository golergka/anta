import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const labeled = page
    .getByLabel('Reminder time', { exact: true })
    .and(page.locator('input, textarea, [contenteditable="true"]'))
  const field = labeled.or(page.locator('input[type="time"]'))
  const error = visibleText(page, 'Enter a complete time')
  await check('incomplete blur shows error without false time', async () => {
    await field.fill('')
    await field.blur()
    const announced = page
      .getByRole('alert')
      .filter({ hasText: 'Enter a complete time' })
    const described = await field.evaluate((node) => {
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
    await field.fill('10:45')
    await field.blur()
    return (
      !(await attachedAndPainted(error)) &&
      (await attachedAndPainted(visibleText(page, /\b10:45\b/)))
    )
  })
  return null
})
