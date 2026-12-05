import { runGrader } from '../../runner/suite.mjs'

async function behavior({ page, check }) {
  const tab = (name) => page.getByRole('tab', { name, exact: true })
  const active = async (name) => {
    await page
      .getByRole('heading', { name, exact: true })
      .waitFor({ state: 'visible' })
    return tab(name).evaluate(async (element) => {
      for (let frame = 0; frame < 30; frame++) {
        if (
          element.matches(':focus') ||
          element.contains(document.activeElement)
        )
          return true
        await new Promise(requestAnimationFrame)
      }
      return false
    })
  }
  await check('Jump action selects Activity', async () => {
    await page.getByRole('button', { name: 'Jump to Activity' }).click()
    return page
      .getByRole('heading', { name: 'Activity', exact: true })
      .isVisible()
  })
  await check(
    'Arrow, Home and End keys change focus and selection',
    async () => {
      await tab('Overview').click()
      await tab('Overview').focus()
      for (const [key, name] of [
        ['ArrowRight', 'Activity'],
        ['ArrowLeft', 'Overview'],
        ['End', 'Settings'],
        ['Home', 'Overview'],
      ]) {
        await page.keyboard.press(key)
        if (!(await active(name))) return false
      }
      return true
    },
  )
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireAnta }) =>
    requireAnta(
      page
        .locator('a-tabs')
        .filter({ has: page.getByRole('tab', { name: 'Overview' }) }),
      'a-tabs',
      'Anta Overview tabs',
    ),
})
