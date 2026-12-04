export function labeledInput(page, fieldName) {
  const name = { name: fieldName }
  const namedField = page
    .getByRole('searchbox', name)
    .or(page.getByRole('textbox', name))
  // Playwright does not resolve Anta's cross-shadow label reference in all versions.
  const label = page.locator('[slot="label"]').and(page.getByText(fieldName))
  const labeledHost = page.locator('a-input').filter({ has: label })
  return namedField
    .or(labeledHost.locator('[part~="input"]'))
    .or(page.getByPlaceholder(fieldName).and(page.locator('input, textarea')))
    .filter({ visible: true })
}

export async function isAntaInput(page, field, isAnta) {
  if ((await field.count()) !== 1) return false
  const editable = await field.elementHandle()
  try {
    for (const host of await page.locator('a-input').all()) {
      const ownsField = await host.evaluate(
        (node, control) => control.getRootNode().host === node,
        editable,
      )
      if (ownsField) return await isAnta(host, 'a-input')
    }
    return false
  } finally {
    await editable.dispose()
  }
}

export async function requireAntaInput(
  page,
  field,
  requireUse,
  requireAnta,
  description,
) {
  if (typeof description !== 'string' || !description.trim())
    throw new TypeError('A field description is required')
  const count = await field.count()
  if (count !== 1)
    return requireUse(
      `Expected one ${description}; found ${count}.`,
      () => false,
    )
  const editable = await field.elementHandle()
  try {
    for (const host of await page.locator('a-input').all()) {
      if (
        await host.evaluate(
          (node, control) => control.getRootNode().host === node,
          editable,
        )
      ) {
        return requireAnta(host, 'a-input', `Anta input for ${description}`)
      }
    }
    return requireUse(
      `The ${description} is not owned by an Anta input (a-input).`,
      () => false,
    )
  } finally {
    await editable.dispose()
  }
}
