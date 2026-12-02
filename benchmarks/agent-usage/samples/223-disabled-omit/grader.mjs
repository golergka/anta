import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const form = page.locator('form')
  const pickers = form.locator('a-menu')
  const use = await pickers.count() === 2
    && (await Promise.all([0, 1].map(index => isAnta(pickers.nth(index), 'a-menu')))).every(Boolean)
  await check('The disabled Region keeps its visible value', async () => {
    const native = form.locator('select[name="region"]').or(
      form.getByRole('combobox', { name: /^Region\b/i }),
    ).filter({ visible: true })
    const trigger = await native.count() ? native.first() : form.locator('a-input').filter({ visible: true }).last()
    return trigger.evaluate(element => {
      const value = element instanceof HTMLSelectElement ? element.selectedOptions[0]?.textContent : element.value ?? element.textContent
      return String(value ?? '').includes('West')
        && (element.disabled || element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true')
    })
  })
  await page.evaluate(() => {
    document.addEventListener('submit', event => {
      document.documentElement.dataset.profileSubmission = JSON.stringify(
        Object.fromEntries(new FormData(event.target)),
      )
    }, true)
  })
  await check('Submit includes the enabled country and omits Region', async () => {
    await page.getByRole('button', { name: /^Submit\b/i }).click()
    const data = await page.evaluate(() => JSON.parse(document.documentElement.dataset.profileSubmission ?? 'null'))
    const receipt = page.locator('output, [role="status"], [aria-live]').filter({ visible: true }).first()
    const text = await receipt.innerText()
    note('formData', data)
    return data?.country === 'ca' && !Object.hasOwn(data, 'region')
      && /\bcountry\b[\W_]+ca\b/i.test(text) && !/\bregion\b/i.test(text)
  })
  return use
})
