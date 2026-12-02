import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(async ({ page, check, uses }) => {
  const question = page.getByText('How do I reset my password?', {
    exact: true,
  })
  const answer = page.getByText('Choose Reset password on the sign-in page.', {
    exact: true,
  })
  const answerShown = () =>
    answer.evaluate(
      (element) =>
        new Promise((resolve) => {
          const observer = new IntersectionObserver(
            ([entry]) => {
              observer.disconnect()
              resolve(entry.intersectionRatio > 0.8)
            },
            { threshold: 0.8 },
          )
          observer.observe(element)
        }),
    )
  async function waitForAnswer(visible) {
    for (let attempt = 0; attempt < 25; attempt++) {
      if ((await answerShown()) === visible) return true
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    return false
  }
  await check(
    'answers start collapsed',
    async () => (await question.isVisible()) && !(await answerShown()),
  )
  await check('pointer expands and collapses', async () => {
    await question.click()
    if (!(await waitForAnswer(true))) return false
    await question.click()
    return waitForAnswer(false)
  })
  await page.reload({ waitUntil: 'networkidle' })
  await check('keyboard expands a closed answer', async () => {
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    return (
      (await waitForAnswer(true)) &&
      (await page
        .getByText('How do I contact support?', { exact: true })
        .isVisible())
    )
  })
  return uses(['a-expander'])
}, {})
