import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, requireAntaInput } from '../../runner/input-field.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

async function behavior({ page, session, check }) {
  const field = labeledInput(page, /^email$/i)
  const error = visibleText(page, 'Enter a valid email address')
  await check(
    'heading and supporting text remain',
    async () =>
      (await page
        .getByRole('heading', { name: 'Account contact', exact: true })
        .isVisible()) &&
      (await attachedAndPainted(
        visibleText(page, 'We use this address for notifications.'),
      )),
  )
  await check(
    'field starts empty',
    async () => (await field.inputValue()) === '',
  )
  await check('blur shows an accessible error and preserves text', async () => {
    await field.fill('bad')
    if (await attachedAndPainted(error)) return false
    await field.press('Tab')
    await waitForVisible(error)
    const alert = page
      .getByRole('alert')
      .filter({ hasText: 'Enter a valid email address' })
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    const described = nodes.some(
      (node) =>
        !node.ignored &&
        node.role?.value === 'textbox' &&
        /^email$/i.test(node.name?.value ?? '') &&
        /Enter a valid email address/i.test(node.description?.value ?? ''),
    )
    const errorMessage = await field.evaluate((element) => {
      const ids = (element.getAttribute('aria-errormessage') ?? '').split(/\s+/)
      return ids.some(
        (id) =>
          id &&
          element.ownerDocument
            .getElementById(id)
            ?.textContent?.includes('Enter a valid email address'),
      )
    })
    return (
      (await field.inputValue()) === 'bad' &&
      (await attachedAndPainted(error)) &&
      ((await attachedAndPainted(alert)) || described || errorMessage)
    )
  })
  await check('valid correction clears error and preserves value', async () => {
    await field.fill('alex@example.com')
    return (
      (await field.inputValue()) === 'alex@example.com' &&
      !(await attachedAndPainted(error))
    )
  })
  return null
}
await runGrader({
  behavior,
  use: async ({ page, requireUse, requireAnta }) =>
    requireAntaInput(
      page,
      labeledInput(page, /^email$/i),
      requireUse,
      requireAnta,
      'email field',
    ),
})
