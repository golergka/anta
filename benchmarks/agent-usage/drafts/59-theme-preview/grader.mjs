import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const panel = page.locator('main')
  const preview = page.getByRole('button', { name: 'Preview theme', exact: true })
  const tokensMatch = async mode => panel.evaluate((element, scheme) => {
    const probe = document.createElement('div')
    probe.className = scheme
    document.body.append(probe)
    const actual = getComputedStyle(element)
    const expected = getComputedStyle(probe)
    const match = ['--bg-2', '--text-2'].every(name => actual.getPropertyValue(name).trim() === expected.getPropertyValue(name).trim())
    probe.remove()
    return match
  }, mode)
  await check('starts with light theme roles', async () => tokensMatch('light'))
  await check('preview applies dark theme roles', async () => {
    await preview.click()
    await page.waitForTimeout(100)
    return tokensMatch('dark')
  })
  await check('second click restores light theme roles', async () => {
    await preview.click()
    await page.waitForTimeout(100)
    return tokensMatch('light')
  })
  return isAnta(page.getByRole('button', { name: 'Save changes', exact: true }), 'a-button')
})
