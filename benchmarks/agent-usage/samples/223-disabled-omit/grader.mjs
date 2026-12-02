import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, isAnta, note }) => {
  const form = page.locator('form')
  const pickers = form.locator('a-menu')
  const use =
    (await pickers.count()) === 2 &&
    (
      await Promise.all(
        [0, 1].map((index) => isAnta(pickers.nth(index), 'a-menu')),
      )
    ).every(Boolean)
  await check('The disabled Region keeps its visible value', async () => {
    const trigger = form.locator('a-input').filter({ visible: true }).last()
    return trigger.evaluate(
      (element) =>
        String(element.value ?? '').includes('West') &&
        (element.disabled ||
          element.hasAttribute('disabled') ||
          element.getAttribute('aria-disabled') === 'true'),
    )
  })
  await page.evaluate(() => {
    document.addEventListener(
      'submit',
      (event) => {
        document.documentElement.dataset.profileSubmission = JSON.stringify(
          Object.fromEntries(new FormData(event.target)),
        )
      },
      true,
    )
  })
  await check(
    'Submit includes the enabled country and omits Region',
    async () => {
      await page.getByRole('button', { name: /^Submit\b/i }).click()
      const data = await page.evaluate(() =>
        JSON.parse(
          document.documentElement.dataset.profileSubmission ?? 'null',
        ),
      )
      const receipt = form
        .locator('output, [role="status"], [aria-live]')
        .filter({ visible: true })
        .first()
      const text = await receipt.innerText()
      note('formData', data)
      return (
        data?.country === 'ca' &&
        !Object.hasOwn(data, 'region') &&
        /\bcountry\b[\W_]+ca\b/i.test(text) &&
        !/\bregion\b/i.test(text)
      )
    },
  )
  return use
})
