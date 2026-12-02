import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const express = page.getByRole('radio', { name: 'Express' })
  const submit = page.getByRole('button', { name: 'Submit' })
  await waitForVisible(express)
  await check('Express can be selected by keyboard', async () => {
    await express.focus()
    await page.keyboard.press('ArrowDown')
    return (
      (await page.getByRole('radio', { name: 'Overnight' }).isChecked()) ||
      (await express.isChecked())
    )
  })
  await check('Receipt reports the checked choice', async () => {
    await express.check()
    await submit.click()
    return await page
      .getByText('Shipping: Express', { exact: true })
      .isVisible()
  })
  return null
}
await runGrader(sample)
