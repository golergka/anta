import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const toggle = page.getByRole('checkbox', { name: /^Register this device$/i })
  const serial = labeledInput(page, /^Serial number$/i)
  const submit = page.getByRole('button', { name: /^Submit\b/i })
  const receipt = page
    .locator('output, [role="status"], [aria-live]')
    .filter({ visible: true })
    .first()
  const noSerial = visibleText(page, /^Serial:\s*none$/i)
  const expected = visibleText(page, /^Serial:\s*SN-42$/i)
  const use = await requireAnta(
    page.locator('a-checkbox'),
    'a-checkbox',
    'Anta checkbox for registration toggle',
  )

  await check('Unchecked registration omits the serial', async () => {
    await submit.click()
    return attachedAndPainted(noSerial)
  })
  await check(
    'Checked registration blocks an empty serial with an error',
    async () => {
      await toggle.click()
      await submit.click()
      return (
        (await attachedAndPainted(page.getByRole('alert'))) ||
        (await serial.evaluate(
          (element) => element.validity?.valueMissing === true,
        ))
      )
    },
  )
  await check('Checked registration submits the entered serial', async () => {
    await serial.fill('SN-42')
    const fieldValue = await serial.inputValue()
    await submit.click()
    const result = (await receipt.isVisible())
      ? await receipt.innerText()
      : null
    note('checkedSubmission', { fieldValue, receipt: result })
    return await attachedAndPainted(expected)
  })
  return use
})
