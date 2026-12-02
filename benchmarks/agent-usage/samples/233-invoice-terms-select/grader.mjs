import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible, attachedAndPainted } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const form = page.locator('form'),
    select = form.locator('a-menu'),
    submit = page.getByRole('button', { name: 'Submit invoice', exact: true }),
    receipt = page
      .locator('output, [role="status"], [aria-live]')
      .filter({ visible: true })
      .first()
  await waitForVisible(submit)
  await check('untouched Net 30 submits net30', async () => {
    await submit.click()
    await receipt.waitFor({ state: 'visible', timeout: 1000 })
    return (
      /net30/i.test(await receipt.textContent()) &&
      (await attachedAndPainted(receipt))
    )
  })
  await check('changed Net 60 submits net60', async () => {
    const trigger = form.locator('a-input').filter({ visible: true }).last()
    await trigger.click()
    const option = page.getByText('Net 60', { exact: true }).last()
    await option.waitFor({ state: 'visible', timeout: 1000 })
    await option.click()
    await submit.click()
    await receipt.waitFor({ state: 'visible', timeout: 1000 })
    return /net60/i.test(await receipt.textContent())
  })
  return await isAnta(select, 'a-menu')
})
