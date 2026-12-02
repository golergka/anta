import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const input = page
    .getByRole('textbox', { name: /filter/i })
    .or(page.getByRole('searchbox', { name: /filter/i }))
  const action = page.getByRole('button', { name: 'Open history', exact: true })
  const help = visibleText(page, 'View document history')
  const opened = visibleText(page, /^(History opened|Document history)$/i)
    .or(page.getByRole('dialog', { name: /history/i }))
    .or(page.getByRole('heading', { name: /history/i }))

  await check('row shortcut opens history', async () => {
    await action.focus()
    await page.keyboard.press('h')
    await waitForVisible(opened)
    return await attachedAndPainted(opened)
  })
  await reload()
  await check('typing H does not open history', async () => {
    await input.fill('')
    await input.press('h')
    return (
      (await input.inputValue()) === 'h' && !(await attachedAndPainted(opened))
    )
  })
  await check('history action reveals help', async () => {
    if (await attachedAndPainted(help)) return false
    await action.hover()
    await waitForVisible(help)
    if (await attachedAndPainted(help)) return true
    await action.focus()
    await waitForVisible(help)
    return await attachedAndPainted(help)
  })
  return null
})
