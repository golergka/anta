import { runGrader } from '../../runner/suite.mjs'

const countryPair = /\bcountry\b["']?\s*[:=]?\s*["']?ca\b/i
const regionPair = /\bregion\b["']?\s*(?:[:=]|\s+["']?(?:west|empty|null)\b)/i

await runGrader({
  async behavior({ page, check, note }) {
    const form = page.locator('form')
    const selector = async (name, label) => {
      const named = form
        .locator(`select[name="${name}"], a-input[name="${name}"][button]`)
        .filter({ visible: true })
      return (await named.count())
        ? named
        : form.getByRole('combobox', { name: label, exact: true })
    }
    await check('The disabled Region keeps its visible value', async () => {
      const region = await selector('region', 'Region')
      if ((await region.count()) !== 1) return false
      return region.evaluate((element) => {
        const value =
          element instanceof HTMLSelectElement
            ? element.selectedOptions[0]?.textContent
            : (element.value ?? element.textContent)
        const disabled =
          element.disabled ||
          element.hasAttribute('disabled') ||
          element.getAttribute('aria-disabled') === 'true'
        return disabled && String(value ?? '').trim() === 'West'
      })
    })
    await check(
      'Submit includes the enabled country and omits Region',
      async () => {
        const country = await selector('country', 'Country')
        if (
          (await country.count()) !== 1 ||
          !(await country.isEnabled()) ||
          (await country.evaluate((element) => Boolean(element.disabled)))
        )
          return false
        await form.evaluate((element) => {
          element.addEventListener(
            'submit',
            () => {
              element.dataset.profileSubmission = JSON.stringify([
                ...new FormData(element),
              ])
            },
            { once: true, capture: true },
          )
        })
        const explicit = form
          .locator('button[type="submit"], input[type="submit"]')
          .filter({ visible: true })
        const submit =
          (await explicit.count()) === 1
            ? explicit
            : form.getByRole('button', { name: /^Submit\b/i })
        const receipt = page
          .locator('output, [role="status"], [aria-live]')
          .filter({ hasText: countryPair, visible: true })
          .or(page.getByText(countryPair).filter({ visible: true }))
        const previous = new Set(await receipt.allInnerTexts())
        await submit.click()
        const entries = await form.evaluate((element) =>
          JSON.parse(element.dataset.profileSubmission ?? '[]'),
        )
        const data = new URLSearchParams(entries)
        note('formData', Object.fromEntries(data))
        if (data.getAll('country').join() !== 'ca' || data.has('region'))
          return false
        const receipts = (await receipt.allInnerTexts()).filter(
          (text) => !previous.has(text),
        )
        return (
          receipts.length > 0 &&
          receipts.every((text) => !regionPair.test(text))
        )
      },
    )
  },
  async use({ page, requireAnta }) {
    const form = page.locator('form')
    const controls = await Promise.all(
      ['country', 'region'].map((name) =>
        requireAnta(
          form.locator(
            `[name="${name}"] + a-menu, :has(> [name="${name}"]) + a-menu`,
          ),
          'a-menu',
          `Anta select menu for ${name}`,
        ),
      ),
    )
    return controls.every(Boolean)
  },
})
