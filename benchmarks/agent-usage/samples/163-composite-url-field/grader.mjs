import { labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'
import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, session, check }) => {
  const fieldName = /^Repository URL$/i
  const hintText = 'Use an HTTPS repository URL'
  const input = labeledInput(page, fieldName)
  const hint = visibleText(page, hintText)
  const clear = page.getByRole('button', { name: 'Clear URL', exact: true })

  const hasAccessibleField = async () => {
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    const named = nodes.filter(node => !node.ignored && node.role?.value === 'textbox'
      && fieldName.test(node.name?.value ?? ''))
    return named.length === 1 && named[0].description?.value === hintText
  }
  let accessibleBeforeClear = false
  await check('clear removes only value', async () => {
    const value = 'https://example.test/repo'
    await input.fill(value)
    accessibleBeforeClear = await hasAccessibleField()
    if (await input.inputValue() !== value) return false
    await clear.click()
    return await input.inputValue() === '' && await attachedAndPainted(hint) && await clear.isVisible()
  })
  await check('accessible name and description are present', async () => {
    return accessibleBeforeClear && await attachedAndPainted(hint) && await hasAccessibleField()
  })
  return null
})
