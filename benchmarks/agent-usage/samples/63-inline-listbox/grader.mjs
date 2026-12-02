import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const list = page.getByRole('listbox', { name: 'Deployment region' })
  const options = (name) =>
    page.getByRole('option', { name: new RegExp(`^${name}\\b`) })
  await waitForVisible(list)
  await check(
    'All five inline options are visible and Central is disabled',
    async () =>
      (await page.getByRole('option').count()) === 5 &&
      (await options('Central').evaluate(
        (el) =>
          el.getAttribute('aria-disabled') === 'true' ||
          el.hasAttribute('disabled') ||
          el.disabled === true,
      )),
  )
  await check('ArrowRight skips Central', async () => {
    await list.focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    return (
      (await options('West').getAttribute('aria-selected')) === 'true' &&
      (await list.getAttribute('aria-activedescendant')) === 'region-3'
    )
  })
  await check('Home and End reach enabled boundaries', async () => {
    await page.keyboard.press('Home')
    if ((await list.getAttribute('aria-activedescendant')) !== 'region-0')
      return false
    await page.keyboard.press('End')
    return (await list.getAttribute('aria-activedescendant')) === 'region-4'
  })
  await check('Enter commits the focused option', async () => {
    await page.keyboard.press('Enter')
    return await page.getByText('Region: South', { exact: true }).isVisible()
  })
  return null
}
await runGrader(sample)
