import { runGrader } from '../../runner/suite.mjs'

async function sample({ page, check }) {
  const field = page.getByRole('combobox', { name: 'Project' })
  const options = page.getByRole('option').filter({ visible: true })
  const selected = name => page.getByText(new RegExp(`\\b${name}\\b`, 'i')).filter({ visible: true })
  await check('draft does not change committed project', async () => {
    await field.fill('Mo')
    return await selected('Website').count() > 0
  })
  await check('typing filters the suggestions', async () => {
    const names = await options.allTextContents()
    return names.some(name => /Mobile app/i.test(name)) && !names.some(name => /Website|Docs/i.test(name))
  })
  await check('Escape dismisses suggestions and preserves the committed project', async () => {
    await field.press('Escape')
    return await options.count() === 0 && await selected('Website').count() > 0
  })
  await check('Enter commits the matching project', async () => {
    await field.fill('Mobile')
    await field.press('Enter')
    return await selected('Mobile app').count() > 0 && await selected('Website').count() === 0
  })
  return null
}
await runGrader(sample)
