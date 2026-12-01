import { runGrader } from '../../runner/suite.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const menu = page.locator('a-menu')
  const summary = page.locator('output')
  const archived = page.getByText('Show archived', { exact: true })
  const starred = page.getByText('Show starred', { exact: true })
  await check('menu opens with both filters', async () => {
    await page.getByRole('button', { name: 'Actions' }).click()
    return await archived.isVisible() && await starred.isVisible()
  })
  await check('first toggle updates and leaves the menu open', async () => {
    await archived.click()
    await page.waitForTimeout(100)
    return (await summary.textContent()).includes('Archived') && await starred.isVisible()
  })
  await check('second toggle adds the other filter', async () => {
    await starred.click()
    await page.waitForTimeout(100)
    const text = await summary.textContent()
    return text.includes('Archived') && text.includes('Starred')
  })
  await check('Escape dismisses menu', async () => {
    if (!(await archived.isVisible())) await page.getByRole('button', { name: 'Actions' }).click()
    await page.keyboard.press('Escape')
    await page.waitForTimeout(100)
    return !(await archived.isVisible())
  })
  await check('Refresh still works', async () => {
    await page.getByRole('button', { name: 'Actions' }).click()
    await page.getByText('Refresh', { exact: true }).click()
    await page.getByText('Refreshes: 1', { exact: true }).waitFor()
    return await page.getByText('Refreshes: 1', { exact: true }).isVisible()
  })
  return isAnta(menu, 'a-menu')
})
