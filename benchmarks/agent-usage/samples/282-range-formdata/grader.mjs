import { runGrader } from '../../runner/suite.mjs'
import { attachedAndPainted, visibleText } from '../../runner/locators.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const slider = page.getByRole('slider', { name: /^Volume\b/i })
  const form = page.locator('form')
  const use = await requireAnta(
    page.locator('a-slider'),
    'a-slider',
    'Anta slider for range formdata',
  )
  await check('Keyboard changes displayed value', async () => {
    const initial = await form.evaluate((element) =>
      new FormData(element).get('volume'),
    )
    const range = await slider.evaluate((element) => {
      const defaults =
        element instanceof HTMLInputElement || element.localName === 'a-slider'
      const number = (name, fallback) => {
        const value =
          element.getAttribute(name) ??
          element.getAttribute(`aria-value${name}`)
        return value === null ? (defaults ? fallback : null) : Number(value)
      }
      return {
        min: number('min', 0),
        max: number('max', 100),
        step: number('step', 1),
      }
    })
    await slider.press('ArrowRight')
    await slider.press('ArrowRight')
    return (
      initial === '40' &&
      range.min === 0 &&
      range.max === 100 &&
      range.step === 1 &&
      (await attachedAndPainted(visibleText(page, /^(?:Volume:\s*)?42%?$/i)))
    )
  })
  await check('Receipt serializes changed number', async () => {
    const data = await form.evaluate((element) =>
      new FormData(element).get('volume'),
    )
    await page.getByRole('button', { name: /^Submit\b/i }).click()
    const receipt = page
      .locator('output,[aria-label="FormData receipt"]')
      .filter({ visible: true })
      .first()
    const text = await receipt.innerText()
    note('submittedVolume', data)
    note('receipt', text)
    return data === '42' && /\b42\b/.test(text)
  })
  return use
})
