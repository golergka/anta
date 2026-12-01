import { runGrader } from '../../runner/suite.mjs'

async function gradeSearch({ page, check, isAnta, note }) {
  const name = { name: /^search$/i }
  const namedField = page.getByRole('searchbox', name).or(page.getByRole('textbox', name))
  // Playwright does not resolve Anta's cross-shadow label reference in all versions.
  const label = page.locator('[slot="label"]').and(page.getByText(/^search$/i))
  const labeledHost = page.locator('a-input').filter({ has: label })
  const field = namedField.or(labeledHost.locator('[part~="input"]'))
    .or(page.getByPlaceholder(/^search$/i).and(page.locator('input, textarea'))).filter({ visible: true })
  const values = {}
  async function matches(step, expected) {
    // Allow the controlled value to settle after React handles the input event.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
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
  note('eventInField', Object.values(values).some(value => /\[object (?:InputEvent|Event)\]/.test(value)))
  if (await field.count() !== 1) return false
  const editable = await field.elementHandle()
  try {
    for (const host of await page.locator('a-input').all()) {
      const ownsField = await host.evaluate((node, control) => control.getRootNode().host === node, editable)
      if (ownsField) return await isAnta(host, 'a-input')
    }
    return false
  } finally {
    await editable.dispose()
  }
}

await runGrader(gradeSearch)
