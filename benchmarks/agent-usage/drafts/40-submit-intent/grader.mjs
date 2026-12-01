import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta }) => {
  const save = page.getByRole('button', { name: 'Save', exact: true })
  const close = page.getByRole('button', { name: 'Save and close', exact: true })
  const output = page.locator('output')
  await check('save submits save', async () => {
    await save.click()
    await page.waitForTimeout(100)
    return (await output.textContent()) === 'save'
  })
  await check('save and close submits close', async () => {
    await close.click()
    await page.waitForTimeout(100)
    return (await output.textContent()) === 'close'
  })
  await check('keyboard activates save', async () => {
    await save.focus()
    await save.press('Enter')
    await page.waitForTimeout(100)
    return (await output.textContent()) === 'save'
  })
  await check('empty title blocks submission', async () => {
    const before = await output.textContent()
    const title = page.getByLabel('Title')
    await page.evaluate(() => {
      window.__submissionCount = 0
      document.querySelector('form').addEventListener('submit', () => { window.__submissionCount++ })
    })
    await title.fill('')
    await save.click()
    return await title.evaluate(el => el.validity.valueMissing) && await page.evaluate(() => window.__submissionCount === 0) && (await output.textContent()) === before
  })
  const host = page.locator('a-button').and(save).or(page.locator('a-button').filter({ has: save }))
  const closeHost = page.locator('a-button').and(close).or(page.locator('a-button').filter({ has: close }))
  return await isAnta(host, 'a-button') && await isAnta(closeHost, 'a-button')
})
