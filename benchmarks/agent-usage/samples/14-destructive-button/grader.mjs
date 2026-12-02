import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const action = page
    .getByRole('button', { name: 'Remove access', exact: true })
    .filter({ visible: true })
  const confirmation = page
    .getByText('Confirm removal', { exact: true })
    .filter({ visible: true })
  await check(
    'confirmation starts closed',
    async () => (await confirmation.count()) === 0,
  )
  await check('button opens the confirmation', async () => {
    await action.click()
    await confirmation.waitFor()
    return true
  })
  if (!(await isAnta(action, 'a-button'))) return false
  const { tone, unsupportedTone } = await action.evaluate((node) => {
    const tone = node.getAttribute('tone')
    const namedTones = [
      'neutral',
      'brand',
      'critical',
      'info',
      'success',
      'warning',
    ]
    const unsupportedTone = Boolean(
      tone && !namedTones.includes(tone) && !CSS.supports('color', tone),
    )
    return { tone, unsupportedTone }
  })
  note('tone', tone)
  note('unsupportedTone', unsupportedTone)
  return tone === 'critical'
})
