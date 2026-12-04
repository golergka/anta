import { runGrader } from '../../runner/suite.mjs'

async function behavior({ page, check }) {
  const select = page
    .getByRole('combobox', { name: 'Assignee' })
    .or(page.getByRole('button', { name: /Assignee|^Alice$/ }))
    .or(page.locator('a-input[aria-haspopup]'))
    .filter({ visible: true })
    .first()
  const bob = page
    .getByRole('option', { name: 'Bob', exact: true })
    .or(page.getByRole('menuitemradio', { name: 'Bob', exact: true }))
    .or(page.getByRole('menuitem', { name: 'Bob', exact: true }))
  await check('ArrowDown and Enter select Bob', async () => {
    await select.focus({ timeout: 1500 })
    const native = await select.evaluate(
      (element) => element instanceof HTMLSelectElement,
    )
    await page.keyboard.press('Enter')
    if (native) {
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('Enter')
      return select.evaluate(
        (element) => element.selectedOptions[0]?.textContent?.trim() === 'Bob',
      )
    }
    await bob.waitFor({ timeout: 1500 })
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await bob.waitFor({ state: 'hidden', timeout: 1500 })
    const selection = page
      .getByText(/^(?:Assignee:\s*)?Bob$/i)
      .filter({ visible: true })
      .first()
    return (
      (await selection.isVisible()) ||
      (await select.evaluate(
        (control) =>
          (control.value ?? control.getAttribute('value'))?.toLowerCase() ===
          'bob',
      ))
    )
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, isAnta }) => {
    const menu = page.locator('a-menu')
    if ((await menu.count()) !== 1) return false
    const trigger = menu.locator('xpath=preceding-sibling::*[1]')
    return (
      (await isAnta(menu, 'a-menu')) &&
      (await isAnta(trigger, 'a-input')) &&
      /assignee/i.test(await trigger.textContent())
    )
  },
})
