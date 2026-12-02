import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
} from '../../runner/locators.mjs'
async function grade({ page, check }) {
  const first = visibleText(page, 'Build docs'),
    second = visibleText(page, 'Run tests'),
    failed = visibleText(page, 'Build docs failed'),
    passed = visibleText(page, 'Build docs passed'),
    retry = page
      .getByRole('button', { name: 'Retry build', exact: true })
      .filter({ visible: true })
      .first()
  await Promise.all([first, second, failed, retry].map(waitForVisible))
  await check('tasks start in order', async () => {
    const [a, b] = await Promise.all([
      first.boundingBox(),
      second.boundingBox(),
    ])
    return a && b && a.y <= b.y
  })
  await check('retry changes only notice', async () => {
    await retry.click()
    await waitForVisible(passed)
    return (
      (await attachedAndPainted(passed)) &&
      (await attachedAndPainted(first)) &&
      (await attachedAndPainted(second))
    )
  })
  await check('dismissing notice preserves ordered tasks', async () => {
    const dismiss = page
      .getByRole('button', { name: /^Dismiss/ })
      .filter({ visible: true })
      .first()
    await dismiss.click()
    return (
      (await attachedAndPainted(first)) && (await attachedAndPainted(second))
    )
  })
  return true
}
await runGrader(grade)
