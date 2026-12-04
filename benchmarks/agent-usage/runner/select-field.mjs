import { visibleText } from './locators.mjs'

export function selectionField(page, label) {
  const named = { name: new RegExp(`^${label}(?:$|[\\s:])`, 'i') }
  const control = page
    .getByRole('combobox', named)
    .or(page.getByRole('button', named))
    .filter({ visible: true })
  const host = page
    .locator('a-input')
    .filter({ has: visibleText(page, label) })
    .filter({ visible: true })
  const trigger = async () => ((await control.count()) ? control : host)
  const native = async (field) =>
    field.evaluate((element) => element.localName === 'select')
  const option = (name) =>
    ['option', 'menuitem', 'menuitemradio'].reduce(
      (matches, role) =>
        matches.or(
          page.getByRole(role, { name, exact: true }).filter({ visible: true }),
        ),
      visibleText(page, name),
    )

  return {
    async choose(name) {
      const field = await trigger()
      if (await native(field)) await field.selectOption({ label: name })
      else {
        await field.click()
        await option(name).last().click()
      }
    },
    async shows(name) {
      const field = await trigger()
      if (await native(field))
        return (
          (await field.locator('option:checked').textContent())?.trim() === name
        )
      const current = await field.evaluate((element) => {
        const input = element.matches('input')
          ? element
          : element.shadowRoot?.querySelector('input')
        return [
          input?.value,
          element.getAttribute('aria-valuetext'),
          element.innerText,
        ].filter(Boolean)
      })
      return current.some(
        (value) => value.trim() === name || value.trim().endsWith(` ${name}`),
      )
    },
    async offers(name) {
      const field = await trigger()
      if (await native(field))
        return (
          (await field.getByRole('option', { name, exact: true }).count()) > 0
        )
      await field.click()
      const found = (await option(name).count()) > 0
      await page.keyboard.press('Escape')
      return found
    },
  }
}
