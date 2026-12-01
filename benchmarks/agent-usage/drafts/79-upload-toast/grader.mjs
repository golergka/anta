import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const toast = page.locator('a-toast')
  const advance = page.getByRole('button', { name: 'Advance' })
  async function displays(percent) {
    await page.waitForFunction(value => {
      const item = document.querySelector('a-toast')
      return item?.textContent?.includes(`${value}%`)
    }, percent)
    return await toast.count() === 1 && (await toast.textContent()).includes(`${percent}%`)
  }
  await check('upload notification starts at zero', async () => {
    await page.getByRole('button', { name: 'Start upload' }).click()
    return displays(0)
  })
  const use = await isAnta(toast, 'a-toast')
  await check('notification updates to 25 percent', async () => {
    await advance.click()
    return displays(25)
  })
  await check('notification updates to 50 percent', async () => {
    await advance.click()
    return displays(50)
  })
  return use
})
