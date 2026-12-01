import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const experimental = page.getByRole('tab', { name: 'Experimental' })
  await check('channels selectable', async () => {
    await page.getByRole('tab', { name: 'Preview' }).click()
    const preview = await page.getByRole('tab', { name: 'Preview' }).evaluate(el => el.matches(':state(selected)'))
    await experimental.click()
    return preview && await experimental.evaluate(el => el.matches(':state(selected)'))
  })
  await check('custom indicator accent', async () => {
    await page.mouse.move(0, 0)
    await page.waitForTimeout(300)
    return experimental.evaluate(el => {
      const parent = el.closest('a-tabs')
      const own = getComputedStyle(el).boxShadow
      const shared = getComputedStyle(parent, '::before').boxShadow
      return { own, shared }
    }).then(x => x.own.includes('0.5px') && x.own !== 'none')
  })
  return isAnta(experimental, 'a-tab')
})
