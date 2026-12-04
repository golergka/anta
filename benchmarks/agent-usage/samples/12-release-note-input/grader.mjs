import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, requireAntaInput } from '../../runner/input-field.mjs'
import { selectionField } from '../../runner/select-field.mjs'

await runGrader(async ({ page, check, requireUse, requireAnta, note }) => {
  const field = labeledInput(page, /^release note$/i)
  const preview = page.getByRole('region', { name: 'Preview' })
  const audience = selectionField(page, 'Audience')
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
  await check('can select both audiences', async () => {
    await audience.choose('Public')
    await audience.choose('Internal')
    return true
  })
  if (process.env.ANTA_GRADER_CONTEXT_LEVEL === '6') {
    await check(
      'switching audiences restores independent drafts and previews',
      async () => {
        await audience.choose('Internal')
        await field.fill('Internal draft text')
        await audience.choose('Public')
        if ((await read('publicBeforeEditing')) === 'Internal draft text')
          return false
        await field.fill('Public draft text')
        await audience.choose('Internal')
        if (
          (await read('restoredInternal')) !== 'Internal draft text' ||
          !(await preview
            .getByText('Internal draft text', { exact: true })
            .isVisible())
        )
          return false
        await audience.choose('Public')
        return (
          (await read('restoredPublic')) === 'Public draft text' &&
          (await preview
            .getByText('Public draft text', { exact: true })
            .isVisible())
        )
      },
    )
  }
  note('fieldValues', values)
  note(
    'eventInField',
    Object.values(values).some((value) =>
      /\[object (?:InputEvent|Event)\]/.test(value),
    ),
  )
  return requireAntaInput(
    page,
    field,
    requireUse,
    requireAnta,
    'release note field',
  )
})
