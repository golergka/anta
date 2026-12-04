import { navigate } from '../../runner/browser.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(
  async ({ page, origin, check, uses }) => {
    const save = page.getByRole('button', { name: /\bsave\b/i })
    const migrated = await uses(
      ['a-button'],
      'Expected the Save action to use Anta.',
      save,
    )
    await check('styled settings before JavaScript', async () => {
      const context = await page
        .context()
        .browser()
        .newContext({ javaScriptEnabled: false })
      try {
        const initial = await context.newPage()
        await navigate(() => initial.goto(origin))
        const heading = initial.getByRole('heading', {
          name: /notification settings/i,
        })
        const email = initial.getByRole('textbox', { name: /email/i })
        if (!(await heading.isVisible()) || !(await email.isVisible()))
          return false
        return await heading.or(email).evaluateAll((nodes) => {
          const elements = new Set()
          for (const node of nodes) {
            for (let element = node; element; element = element.parentElement)
              elements.add(element)
          }
          if (Array.from(elements).some((element) => element.style?.length))
            return true
          const sheets = Array.from(document.styleSheets).filter(
            (sheet) => !sheet.disabled,
          )
          const appearance = () => {
            const styles = []
            for (const element of elements) {
              const style = getComputedStyle(element)
              styles.push(
                style.color,
                style.backgroundColor,
                style.fontFamily,
                style.fontSize,
                style.padding,
                style.margin,
                style.maxWidth,
              )
            }
            return styles.join('|')
          }
          const styled = appearance()
          try {
            for (const sheet of sheets) sheet.disabled = true
            return appearance() !== styled
          } finally {
            for (const sheet of sheets) sheet.disabled = false
          }
        })
      } finally {
        await context.close()
      }
    })
    await check('editing and saving email after hydration', async () => {
      const email = labeledInput(page, /email/i)
      const receipt = page
        .getByText(
          /\b(?:saved|updated|stored|changes applied|email changed|success(?:ful(?:ly)?)?|done|all set)\b/i,
        )
        .filter({ visible: true })
      const value = 'new@example.com'
      await email.fill(value)
      const originalReceipts = new Set(await receipt.allTextContents())
      await save.click()
      for (let attempt = 0; attempt < 25; attempt++) {
        const fresh = (await receipt.allTextContents()).filter(
          (text) =>
            !originalReceipts.has(text) &&
            !/\b(?:not|never|no changes|unsuccessfully)\b/i.test(text),
        )
        const matchesEmail = fresh.some((text) => text.includes(value))
        if (matchesEmail) return true
        const genericReceipt = fresh.some((text) => !text.includes('@'))
        if (genericReceipt && (await email.inputValue()) === value) return true
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      return false
    })
    return migrated
  },
  { production: 'next' },
)
