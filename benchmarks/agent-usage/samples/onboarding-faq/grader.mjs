import { navigate } from '../../runner/browser.mjs'
import { onboarding } from '../../runner/onboarding.mjs'

const entries = [
  ['How do I reset my password?', 'Choose Reset password on the sign-in page.'],
  ['How do I contact support?', 'Send a message from your account page.'],
]

await onboarding(
  async ({ page, check, uses }) => {
    const items = entries.map(([title, body]) => ({
      question: page
        .getByText(title, { exact: true })
        .filter({ visible: true }),
      answer: page.getByText(body, { exact: true }),
    }))

    async function answerShown(answer) {
      if (!(await answer.isVisible())) return false
      return answer.evaluate((element) => {
        if (!element.checkVisibility({ opacityProperty: true })) return false
        const parent = (node) =>
          node.assignedSlot ?? node.parentElement ?? node.getRootNode().host
        let { top, right, bottom, left } = element.getBoundingClientRect()
        for (
          let ancestor = parent(element);
          ancestor;
          ancestor = parent(ancestor)
        ) {
          if (ancestor === document.scrollingElement) continue
          const { display, overflowX, overflowY } = getComputedStyle(ancestor)
          if (display === 'contents') continue
          const bounds = ancestor.getBoundingClientRect()
          if (overflowX === 'clip' || overflowX === 'hidden') {
            left = Math.max(left, bounds.left)
            right = Math.min(right, bounds.right)
          }
          if (overflowY === 'clip' || overflowY === 'hidden') {
            top = Math.max(top, bounds.top)
            bottom = Math.min(bottom, bounds.bottom)
          }
        }
        return right > left && bottom > top
      })
    }

    async function waitForAnswer(answer, shown) {
      for (let attempt = 0; attempt < 25; attempt++) {
        if ((await answerShown(answer)) === shown) return true
        await new Promise((resolve) => setTimeout(resolve, 50))
      }
      return false
    }

    await check('answers start collapsed', async () => {
      for (const { question, answer } of items) {
        await question.scrollIntoViewIfNeeded()
        if (await answerShown(answer)) return false
      }
      return true
    })
    async function reset() {
      await navigate(() => page.reload({ waitUntil: 'domcontentloaded' }))
    }

    for (const [index, { question, answer }] of items.entries()) {
      await check(
        `question ${index + 1} expands and collapses by pointer`,
        async () => {
          await reset()
          await question.click()
          if (!(await waitForAnswer(answer, true))) return false
          await question.click()
          return waitForAnswer(answer, false)
        },
      )
    }
    for (const [index, { question, answer }] of items.entries()) {
      await check(
        `question ${index + 1} expands and collapses by keyboard`,
        async () => {
          await reset()
          await question.waitFor()
          const focused = () =>
            question.evaluate((node) => {
              const active = document.activeElement
              return (
                active &&
                active !== document.body &&
                (active.contains(node) || node.contains(active))
              )
            })
          for (let attempt = 0; attempt < 20 && !(await focused()); attempt++)
            await page.keyboard.press('Tab')
          if (!(await focused()) || (await answerShown(answer))) return false
          await page.keyboard.press('Enter')
          if (!(await waitForAnswer(answer, true))) return false
          await page.keyboard.press('Enter')
          return waitForAnswer(answer, false)
        },
      )
    }
    const migrated = await Promise.all(
      items.map(({ question }, index) =>
        uses(
          ['a-expander'],
          `Expected question ${index + 1} to use an Anta disclosure.`,
          page.locator('a-expander').filter({ has: question }),
        ),
      ),
    )
    return migrated.every(Boolean)
  },
  { production: 'vite' },
)
