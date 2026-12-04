import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, requireAnta, reload }) => {
  const tab = (name) => page.getByRole('tab', { name, exact: true })
  const search = page.getByRole('textbox', { name: 'Search incidents' })
  const list = page.locator('main ul').last()
  const row = (name) => list.getByText(name, { exact: true })
  const count = page.getByLabel('Incident count')
  const heading = (name) => page.getByRole('heading', { name, exact: true })
  const selected = (name) =>
    tab(name).evaluate(
      (element) =>
        element.getAttribute('aria-selected') === 'true' ||
        element.matches('[selected], :state(selected)'),
    )

  await check('open view starts selected', async () => {
    await heading('Open incidents').waitFor({ state: 'visible' })
    return (await tab('Open').count()) === 1 && (await selected('Open'))
  })
  await check('search filters current view', async () => {
    await search.fill('API')
    await row('Cache outage').waitFor({ state: 'hidden' })
    return await row('API latency').isVisible()
  })
  await check('pointer selection commits and preserves search', async () => {
    await tab('Resolved').click()
    await heading('Resolved incidents').waitFor({ state: 'visible' })
    return (
      (await selected('Resolved')) &&
      !(await row('Billing retry').isVisible()) &&
      (await count.textContent()) === '0'
    )
  })
  await reload()
  await check('keyboard selection commits', async () => {
    await tab('Open').focus()
    await page.keyboard.press('ArrowRight')
    await heading('Resolved incidents').waitFor({ state: 'visible' })
    return selected('Resolved')
  })
  await check('resolved search updates rows and count', async () => {
    await search.fill('Billing')
    await row('Billing retry').waitFor({ state: 'visible' })
    return (await count.textContent()) === '1'
  })
  return requireAnta(
    page.locator('a-tabs'),
    'a-tabs',
    'Anta tab strip for incident views',
  )
})
