import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const form = page.locator('form')
  const select = form.locator('a-menu')
  const trigger = form.locator('a-input')
  await check('profile picker displays the initial country', async () =>
    (await trigger.evaluate((el) => el.value)).includes('Canada'),
  )
  await check('selection is visible', async () => {
    await form.locator('a-input').click()
    await page.getByText('Japan', { exact: true }).last().click()
    await page.waitForFunction(() =>
      document.querySelector('form a-input')?.value?.includes('Japan'),
    )
    return (await trigger.evaluate((el) => el.value)).includes('Japan')
  })
  await check('save submits the selected country code', async () => {
    await page.getByRole('button', { name: 'Save' }).click()
    const saved = await page.locator('output').textContent()
    note('saved', saved)
    return JSON.parse(saved).country === 'jp'
  })
  return requireAnta(select, 'a-menu', 'Anta menu for profile country')
})
