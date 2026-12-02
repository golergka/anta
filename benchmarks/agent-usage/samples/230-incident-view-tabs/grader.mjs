import { runGrader } from '../../runner/suite.mjs'
import { waitForVisible } from '../../runner/locators.mjs'
await runGrader(async ({ page, check, isAnta, reload }) => {
  const tabs = page.getByRole('tab'),
    search = page.getByRole('textbox', { name: 'Search incidents' }),
    list = page.locator('main ul').last(),
    count = page.getByLabel('Incident count')
  await waitForVisible(search)
  await check(
    'open view starts selected',
    async () =>
      (await page
        .getByRole('heading', { name: 'Open incidents', exact: true })
        .isVisible()) && (await tabs.filter({ hasText: 'Open' }).count()) === 1,
  )
  await search.fill('API')
  await check(
    'search filters current view',
    async () =>
      (await list.getByText('API latency', { exact: true }).isVisible()) &&
      (await list.getByText('Cache outage', { exact: true }).count()) === 0,
  )
  await tabs.filter({ hasText: 'Resolved' }).click()
  await check(
    'pointer selection commits and preserves search',
    async () =>
      (await page
        .getByRole('heading', { name: 'Resolved incidents', exact: true })
        .isVisible()) &&
      (await list.getByText('Billing retry', { exact: true }).count()) === 0 &&
      (await count.textContent()) === '0',
  )
  await reload()
  await tabs.filter({ hasText: 'Open' }).focus()
  await page.keyboard.press('ArrowRight')
  await check(
    'keyboard selection commits',
    async () =>
      await page
        .getByRole('heading', { name: 'Resolved incidents', exact: true })
        .isVisible(),
  )
  await search.fill('Billing')
  await check(
    'resolved search updates rows and count',
    async () =>
      (await list.getByText('Billing retry', { exact: true }).isVisible()) &&
      (await count.textContent()) === '1',
  )
  return await isAnta(page.locator('a-tabs'), 'a-tabs')
})
