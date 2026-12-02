import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
async function sample({ page, check }) {
  const trigger = page.getByRole('button', { name: 'Notification preferences' })
  await waitForVisible(trigger)
  await check('Escape closes and preserves both toggles', async () => {
    await trigger.click()
    await page.getByRole('checkbox', { name: 'Email' }).check()
    await page.getByRole('checkbox', { name: 'Push' }).check()
    await page.getByRole('dialog').press('Escape')
    await trigger.click()
    return (
      (await page.getByRole('checkbox', { name: 'Email' }).isChecked()) &&
      (await page.getByRole('checkbox', { name: 'Push' }).isChecked())
    )
  })
  await check('Outside close preserves both toggles', async () => {
    await page.getByRole('button', { name: 'Outside' }).click()
    await trigger.click()
    return (
      (await page.getByRole('checkbox', { name: 'Email' }).isChecked()) &&
      (await page.getByRole('checkbox', { name: 'Push' }).isChecked())
    )
  })
  return null
}
await runGrader(sample)
