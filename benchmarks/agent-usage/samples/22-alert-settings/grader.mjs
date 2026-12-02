import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const name = { name: 'Alerts', exact: true }
  const alerts = page
    .getByRole('switch', name)
    .or(page.getByRole('checkbox', name))
  const antas = page.locator('a-switch').and(alerts)
  const recipient = labeledInput(page, /^recipient$/i)
  const label = page
    .getByText('Preview', { exact: true })
    .filter({ visible: true })
  const region = page.getByRole('region', { name: 'Preview' })
  const labeledPreview = label.locator(`xpath=ancestor::*[
    contains(., '"alerts"') and contains(., '"channel"') and contains(., '"recipient"')
  ][1]`)
  const preview = (await region.count()) ? region : labeledPreview
  const values = {}
  let recipientField

  function isEvent(value) {
    return (
      (typeof value === 'string' && /\[object \w*Event\]/.test(value)) ||
      Boolean(
        value &&
        typeof value === 'object' &&
        typeof value.isTrusted === 'boolean',
      )
    )
  }

  async function read(step) {
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    )
    const text = await preview.innerText()
    values[step] = JSON.parse(text.match(/\{[\s\S]*\}/)?.[0] ?? 'null')
    return values[step]
  }

  await check('starts with the expected settings', async () => {
    const state = await read('initial')
    return (
      state?.alerts === false &&
      state.channel === 'email' &&
      state.recipient === ''
    )
  })
  const usesAnta = await requireAnta(antas, 'a-switch', 'Anta alerts switch')
  await check('selecting SMS updates the channel', async () => {
    const native = page
      .locator('select')
      .and(page.getByRole('combobox', { name: 'Channel', exact: true }))
    if (await native.count()) {
      await native.selectOption({ label: 'SMS' })
    } else {
      const channelLabel = page
        .locator('[slot="label"]')
        .and(page.getByText('Channel', { exact: true }))
      const trigger = page
        .locator('a-input')
        .filter({ has: channelLabel })
        .locator('button[part~="input"]')
      await page
        .getByRole('button', { name: /Channel/i })
        .or(trigger)
        .filter({ visible: true })
        .click()
      await page
        .getByText('SMS', { exact: true })
        .filter({ visible: true })
        .click()
    }
    return (await read('channel'))?.channel === 'sms'
  })
  await check('changing the recipient updates the preview', async () => {
    await recipient.fill('hello@example.com')
    const state = await read('recipient')
    recipientField = await recipient.inputValue()
    return state?.recipient === 'hello@example.com'
  })
  await check('turning alerts on stores true', async () => {
    await alerts.click()
    return (await read('enabled'))?.alerts === true
  })
  await check('turning alerts off stores false', async () => {
    await alerts.click()
    return (await read('disabled'))?.alerts === false
  })
  note('alertValues', {
    enabled: values.enabled?.alerts,
    disabled: values.disabled?.alerts,
  })
  note(
    'eventInAlerts',
    ['enabled', 'disabled'].some((step) => isEvent(values[step]?.alerts)),
  )
  note('recipientValues', {
    field: recipientField,
    preview: values.recipient?.recipient,
  })
  note(
    'eventInRecipient',
    isEvent(recipientField) || isEvent(values.recipient?.recipient),
  )
  return usesAnta
})
