import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, requireAntaInput } from '../../runner/input-field.mjs'

async function gradeSearch({ page, check, requireUse, requireAnta, note }) {
  const field = labeledInput(page, /^search$/i)
  const values = {}
  async function matches(step, expected) {
    // Allow the controlled value to settle after React handles the input event.
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    values[step] = await field.inputValue()
    return values[step] === expected
  }
  await check('empty search field', async () => matches('initial', ''))
  await check('typing keeps the query', async () => {
    await field.pressSequentially('hello')
    return matches('typed', 'hello')
  })
  await check('replacing the query keeps the replacement', async () => {
    await field.fill('design')
    return matches('replaced', 'design')
  })
  await check('clearing empties the field', async () => {
    await field.fill('')
    return matches('cleared', '')
  })
  note('fieldValues', values)
  note(
    'eventInField',
    Object.values(values).some((value) =>
      /\[object (?:InputEvent|Event)\]/.test(value),
    ),
  )
  return requireAntaInput(page, field, requireUse, requireAnta, 'Search field')
}

await runGrader(gradeSearch)
