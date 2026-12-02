import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const standard = page.getByRole('radio', { name: 'Standard', exact: true })
  const express = page.getByRole('radio', { name: 'Express', exact: true })
  await check('Arrow keys move the checked choice', async () => {
    if (!await standard.isChecked()) return false
    await standard.focus()
    await page.keyboard.press('ArrowRight')
    return express.isChecked()
  })
  await check('Receipt reports the checked choice', async () => {
    await express.check()
    await page.getByRole('button', { name: 'Submit' }).click()
    return page.getByText(/\bExpress\b/i).filter({ visible: true }).count().then(count => count > 1)
  })
  return null
})
