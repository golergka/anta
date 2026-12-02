import { labeledInput } from '../../runner/input-field.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, reload }) => {
  const message = labeledInput(page, 'Message')
  const postedCount = (text) =>
    page
      .getByText(text, { exact: true })
      .filter({ visible: true })
      .evaluateAll(
        (elements) =>
          elements.filter(
            (element) =>
              !element.closest('textarea, input, [contenteditable="true"]'),
          ).length,
      )
  await waitForVisible(message)

  await check('Ordinary Enter posts once and clears the field', async () => {
    const text = 'Hello team'
    await message.fill(text)
    await message.press('Enter')
    return (
      (await postedCount(text)) === 1 && (await message.inputValue()) === ''
    )
  })

  await reload()
  await check('Shift+Enter inserts a newline without posting', async () => {
    await message.fill('First line')
    await message.press('End')
    await message.press('Shift+Enter')
    await page.keyboard.type('Second line')
    return (
      (await message.inputValue()) === 'First line\nSecond line' &&
      (await postedCount('First line')) === 0
    )
  })

  await reload()
  const composed = 'こんにちは'
  await check('Composing Enter leaves the draft in the field', async () => {
    await message.fill(composed)
    await message.focus()
    await message.evaluate((field) =>
      field.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          isComposing: true,
          bubbles: true,
          cancelable: true,
          composed: true,
        }),
      ),
    )
    return (
      (await message.inputValue()) === composed &&
      (await postedCount(composed)) === 0
    )
  })
  await check('The next ordinary Enter leaves one posted message', async () => {
    await message.press('Enter')
    return (
      (await message.inputValue()) === '' && (await postedCount(composed)) === 1
    )
  })
  return null
})
