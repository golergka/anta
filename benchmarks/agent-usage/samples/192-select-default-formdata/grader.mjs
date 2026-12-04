import { TimeoutError } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const picker = page.locator('a-menu')
  const receipt = page.getByText(/\bstandard\b/i).filter({ visible: true })
  const use = await requireAnta(
    picker,
    'a-menu',
    'Anta menu for the default select value',
  )
  await page.evaluate(() => {
    document.addEventListener(
      'submit',
      (event) => {
        document.documentElement.dataset.submittedValues = JSON.stringify(
          Array.from(new FormData(event.target).values()).filter(
            (value) => typeof value === 'string',
          ),
        )
      },
      true,
    )
  })
  await check('Untouched default serializes on submit', async () => {
    const before = await receipt.count()
    await page.getByRole('button', { name: /^Submit\b/i }).click()
    await receipt
      .first()
      .waitFor({ state: 'visible', timeout: 800 })
      .catch((error) => {
        if (!(error instanceof TimeoutError)) throw error
      })
    const values = await page.evaluate(() => {
      const submitted = document.documentElement.dataset.submittedValues
      return submitted ? JSON.parse(submitted) : null
    })
    note('submittedValues', values)
    return (
      values?.includes('standard') === true &&
      (await receipt.count()) > before &&
      (await attachedAndPainted(receipt))
    )
  })
  return use
})
