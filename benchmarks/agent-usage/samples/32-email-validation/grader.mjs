import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
async function sample({ page, check }) {
  const field = labeledInput(page, /^email$/i)
  await check('field starts empty', () =>
    field.inputValue().then((v) => v === ''),
  )
  await field.fill('bad')
  await field.press('Tab')
  await check(
    'blur shows accessible error and preserves text',
    async () =>
      (await field.inputValue()) === 'bad' &&
      (await page
        .getByRole('alert')
        .getByText('Enter a valid email address', { exact: true })
        .isVisible()),
  )
  await field.fill('alex@example.com')
  await check(
    'valid correction clears error and preserves value',
    async () =>
      (await field.inputValue()) === 'alex@example.com' &&
      !(await page.getByRole('alert').isVisible()),
  )
  return null
}
await runGrader(sample)
