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
