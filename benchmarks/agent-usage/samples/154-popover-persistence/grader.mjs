import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

const toggle = (page, name) => page.getByRole('switch', { name }).or(page.getByRole('checkbox', { name }))
const popover = page => page.getByRole('dialog').or(page.locator('[popover]')).filter({ visible: true })
const isChecked = control => control.evaluate(element => typeof element.checked === 'boolean'
  ? element.checked : element.getAttribute('aria-checked') === 'true')

async function openAndSet(page) {
  const trigger = page.getByRole('button', { name: 'Notification preferences' })
  await waitForVisible(trigger)
  await trigger.click()
  for (const name of [/email/i, /push/i]) {
    const control = toggle(page, name)
    if (!await isChecked(control)) await control.click()
  }
  return trigger
}

async function preserved(page) {
  return await isChecked(toggle(page, /email/i)) && await isChecked(toggle(page, /push/i))
}

await runGrader({
  async behavior({ page, check, reload }) {
    await check('Escape closes and preserves both toggles', async () => {
      const trigger = await openAndSet(page)
      const dialog = popover(page)
      await toggle(page, /email/i).focus()
      await page.keyboard.press('Escape')
      if (await dialog.isVisible()) return false
      await trigger.click()
      return await preserved(page)
    })
    await reload()
    await check('Outside close preserves both toggles', async () => {
      const trigger = await openAndSet(page)
      const dialog = popover(page)
      const box = await dialog.boundingBox()
      const viewport = page.viewportSize()
      const point = [[1, 1], [viewport.width - 2, 1], [1, viewport.height - 2], [viewport.width - 2, viewport.height - 2]]
        .find(([x, y]) => x < box.x || x > box.x + box.width || y < box.y || y > box.y + box.height)
      if (!point) return false
      await page.mouse.click(...point)
      if (await dialog.isVisible()) return false
      await trigger.click()
      return await preserved(page)
    })
  },
  async use({ page, isAnta }) {
    const trigger = page.getByRole('button', { name: 'Notification preferences' })
    await waitForVisible(trigger)
    await trigger.click()
    return await isAnta(toggle(page, /email/i), 'a-switch') &&
      await isAnta(toggle(page, /push/i), 'a-switch') && await trigger.isVisible()
  },
})
