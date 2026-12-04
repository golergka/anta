import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, requireUse, requireAnta }) => {
  const search = labeledInput(page, /^Search activity$/i)
  const mentions = page.getByRole('tab', { name: /^Mentions$/i })
  const results = page.getByRole('listitem')
  const deploy = results.filter({ hasText: 'Deploy note' })
  const mention = results.filter({ hasText: 'Mention from Alex' })
  const tabs = page.locator('a-tabs')
  const items = tabs.locator('a-tab')
  const count = await items.count()
  const checks = await Promise.all([
    requireAnta(tabs, 'a-tabs', 'Anta activity tab strip'),
    requireUse(
      `Expected two Anta activity tabs; found ${count}.`,
      () => count === 2,
    ),
    ...[0, 1].map((index) =>
      requireAnta(items.nth(index), 'a-tab', `Anta activity tab ${index + 1}`),
    ),
  ])
  const use = checks.every(Boolean)
  const selected = (tab) =>
    tab.evaluate(
      (element) =>
        element.matches(':state(selected),[selected]') ||
        element.getAttribute('aria-selected') === 'true',
    )

  await check('Existing search filters the default view', async () => {
    await search.fill('Deploy')
    return (
      (await deploy.first().isVisible()) && !(await mention.first().isVisible())
    )
  })
  await check('Tabs switch view and preserve the search term', async () => {
    await mentions.click()
    await mentions
      .and(
        page.locator(
          ':is(:state(selected), [selected], [aria-selected="true"])',
        ),
      )
      .waitFor({ timeout: 1200 })
    return (
      (await selected(mentions)) &&
      (await search.inputValue()) === 'Deploy' &&
      !(await deploy.first().isVisible())
    )
  })
  await check('Changing the search filters the new view', async () => {
    await search.fill('Alex')
    await mention.first().waitFor({ timeout: 1200 })
    return (
      (await mention.first().isVisible()) && !(await deploy.first().isVisible())
    )
  })
  return use
})
