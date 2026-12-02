import { runGrader } from '../../runner/suite.mjs'

async function sample({ page, check }) {
  const email = page.getByRole('checkbox', { name: 'Email', exact: true })
  const sms = page.getByRole('checkbox', { name: 'SMS', exact: true })
  const push = page.getByRole('checkbox', { name: 'Push', exact: true })
  await check('Email starts checked and other channels are clear', async () =>
    await email.isChecked() && !await sms.isChecked() && !await push.isChecked())
  await check('channel controls contribute their specified FormData values', async () => {
    const form = page.locator('form').filter({ has: email })
    if (await form.count() !== 1) return false
    const initial = await form.evaluate(el => new FormData(el).getAll('channel'))
    return JSON.stringify(initial) === JSON.stringify(['email'])
  })
  await check('keyboard toggle and submit show both selected values', async () => {
    await sms.focus()
    await page.keyboard.press('Space')
    const form = page.locator('form').filter({ has: email })
    const values = await form.evaluate(el => new FormData(el).getAll('channel'))
    if (!values.includes('email') || !values.includes('sms') || values.includes('push')) return false
    const before = await page.locator('body').innerText()
    const url = page.url()
    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    const body = await page.locator('body').innerText()
    const added = body.replace(before, '')
    return page.url() === url && /\bemail\b/i.test(added) && /\bsms\b/i.test(added)
  })
  return null
}
await runGrader(sample)
