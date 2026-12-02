import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForVisible,
  attachedAndPainted,
  hasOne,
} from '../../runner/locators.mjs'

const button = (page, name) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true })

async function bannerFlow({ page, check, isAnta }) {
  const first = visibleText(page, 'Export 12 is ready'),
    again = visibleText(page, 'Export 12 is ready again'),
    detail = visibleText(page, 'Export 12 includes 24 records')
  const review = button(page, 'Review export'),
    dismiss = button(page, /^(Dismiss|Close)(?: notice| banner)?$/i),
    show = button(page, 'Show export notice')
  await Promise.all([first, review, dismiss, show].map(waitForVisible))
  const banner = page
    .locator('a-banner')
    .filter({ has: first })
    .filter({ has: review })
    .first()
  const use = (await hasOne(banner)) && (await isAnta(banner, 'a-banner'))
  await check(
    'initial notice is visible',
    async () =>
      (await attachedAndPainted(first)) && (await attachedAndPainted(review)),
  )
  await check('review keeps notice and shows detail', async () => {
    await review.click()
    await waitForVisible(detail)
    return (
      (await attachedAndPainted(detail)) && (await attachedAndPainted(dismiss))
    )
  })
  await check('dismiss hides notice', async () => {
    await dismiss.click()
    await dismiss.first().waitFor({ state: 'hidden' })
    return (
      !(await attachedAndPainted(review)) && !(await attachedAndPainted(first))
    )
  })
  await check('show restores second message', async () => {
    await show.click()
    await waitForVisible(again)
    return (
      (await attachedAndPainted(again)) && !(await attachedAndPainted(detail))
    )
  })
  await check('review works after restore', async () => {
    await review.click()
    await waitForVisible(detail)
    return (
      (await attachedAndPainted(detail)) && (await attachedAndPainted(dismiss))
    )
  })
  return use
}

await runGrader(bannerFlow)
