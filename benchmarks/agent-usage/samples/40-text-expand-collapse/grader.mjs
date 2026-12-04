import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta }) => {
  const section = page.getByRole('region', { name: 'Incident' })
  const text = section.locator('a-text')
  const control = section
    .locator('a-text > a-button')
    .or(section.getByRole('button', { name: /Show (more|less)/ }))
    .first()
  let collapsed = 0
  await check('starts collapsed with a show-more control', async () => {
    await control.waitFor({ state: 'visible' })
    collapsed = (await text.boundingBox()).height
    return collapsed > 0
  })
  await check('expands the full summary', async () => {
    await control.click()
    await page.waitForTimeout(100)
    return (await text.boundingBox()).height > collapsed + 20
  })
  await check(
    'collapse control stays available',
    async () => await control.isVisible(),
  )
  await check('collapses again', async () => {
    if (!(await control.isVisible())) return false
    await control.click()
    await page.waitForTimeout(100)
    return (
      (await text.boundingBox()).height <= collapsed + 2 &&
      (await control.isVisible())
    )
  })
  await check('can expand again', async () => {
    if (!(await control.isVisible())) return false
    await control.click()
    await page.waitForTimeout(100)
    return (
      (await text.boundingBox()).height > collapsed + 20 &&
      (await control.isVisible())
    )
  })
  return requireAnta(text, 'a-text', 'Anta text for text expand collapse')
})
