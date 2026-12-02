import { labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'
import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const fieldName = /^Repository URL$/i
  const input = labeledInput(page, fieldName)
  const named = page.getByRole('textbox', { name: fieldName })
  const hint = visibleText(page, 'Use an HTTPS repository URL')
  const clear = page.getByRole('button', { name: 'Clear URL', exact: true })

  await check('accessible name and description are present', async () => {
    if (!(await attachedAndPainted(hint)) || (await named.count()) !== 1)
      return false
    return named.evaluate((field) => {
      const ids = field.getAttribute('aria-describedby')?.split(/\s+/) ?? []
      return ids.some((id) => {
        const description =
          field.getRootNode().getElementById(id) ??
          field.ownerDocument.getElementById(id)
        return description?.textContent?.includes('Use an HTTPS repository URL')
      })
    })
  })
  await check('clear removes only value', async () => {
    const value = 'https://example.test/repo'
    await input.fill(value)
    if ((await input.inputValue()) !== value) return false
    await clear.click()
    return (
      (await input.inputValue()) === '' &&
      (await named.count()) === 1 &&
      (await attachedAndPainted(hint)) &&
      (await clear.isVisible())
    )
  })
  return null
})
