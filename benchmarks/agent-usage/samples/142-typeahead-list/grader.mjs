import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const list = page.getByRole('listbox', { name: 'Commands' })
  await waitForVisible(list)
  await check('Repeated d cycles Deploy then Delete then Deploy', async () => {
    await list.focus()
    await page.keyboard.press('d')
    if ((await list.getAttribute('aria-activedescendant')) !== 'command-2')
      return false
    await page.keyboard.press('d')
    if ((await list.getAttribute('aria-activedescendant')) !== 'command-3')
      return false
    await page.keyboard.press('d')
    return (await list.getAttribute('aria-activedescendant')) === 'command-2'
  })
  await check('Repeated b cycles Build then Browse', async () => {
    await page.keyboard.press('b')
    if ((await list.getAttribute('aria-activedescendant')) !== 'command-0')
      return false
    await page.keyboard.press('b')
    return (await list.getAttribute('aria-activedescendant')) === 'command-1'
  })
  return null
}
await runGrader(sample)
