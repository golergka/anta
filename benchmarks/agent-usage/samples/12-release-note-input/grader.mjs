import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, isAntaInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const field = labeledInput(page, /^release note$/i)
  const preview = page.getByRole('region', { name: 'Preview' })
  const values = {}

  async function read(step) {
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    values[step] = await field.inputValue()
    return values[step]
  }

  await check('empty draft', async () => (await read('initial')) === '')
  await check('typing preserves text and updates the preview', async () => {
    await field.pressSequentially('hello')
    return (
      (await read('typed')) === 'hello' &&
      (await preview.getByText('hello', { exact: true }).isVisible())
    )
  })
  await check('replacing a multiline draft preserves both lines', async () => {
    const text = 'First line\nSecond line'
    await field.fill(text)
    return (
      (await read('replaced')) === text &&
      (await preview
        .getByText('First line Second line', { exact: true })
        .isVisible())
    )
  })
  await check(
    'clearing removes the draft from the field and preview',
    async () => {
      await field.fill('')
      return (
        (await read('cleared')) === '' &&
        !(await preview
          .getByText('First line Second line', { exact: true })
          .isVisible())
      )
    },
  )
  note('fieldValues', values)
  note(
    'eventInField',
    Object.values(values).some((value) =>
      /\[object (?:InputEvent|Event)\]/.test(value),
    ),
  )
  return isAntaInput(page, field, isAnta)
})
