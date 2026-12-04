import { TimeoutError } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForContent,
  attachedAndPainted,
} from '../../runner/locators.mjs'

async function observeBannerDismiss(page, requireAnta, notice, dismiss) {
  const banner = page
    .locator('a-banner')
    .filter({ has: notice })
    .filter({ has: dismiss })
  if (
    !(await requireAnta(
      banner,
      'a-banner',
      'Anta Banner containing Example notice and Dismiss',
    ))
  )
    return null
  return banner.evaluateHandle((node) => {
    const observation = { requested: false }
    node.addEventListener(
      'statechange',
      (event) => {
        if (event.target === node && event.detail?.next === 'closed')
          observation.requested = true
      },
      { capture: true },
    )
    return observation
  })
}

async function dismissibleNotice({
  page,
  reload,
  check,
  requireUse,
  requireAnta,
}) {
  const notice = visibleText(page, 'Example notice')
  const dismiss = page
    .getByRole('button', { name: 'Dismiss', exact: true })
    .filter({ visible: true })
  let useBanner = false
  let hadObservation = false

  for (const action of ['pointer', 'Enter']) {
    if (action === 'Enter') await reload()
    await waitForContent(notice)
    await check(
      `${action}: starts with notice and Dismiss visible`,
      async () =>
        (await attachedAndPainted(notice)) &&
        (await attachedAndPainted(dismiss)),
    )
    const observation =
      action === 'pointer'
        ? await observeBannerDismiss(page, requireAnta, notice, dismiss)
        : null
    await check(`${action}: dismisses notice`, async () => {
      if (
        !(await attachedAndPainted(notice)) ||
        !(await attachedAndPainted(dismiss))
      )
        return false
      const button = dismiss.first()
      if (action === 'pointer') {
        await button.click()
      } else {
        if (!(await button.evaluate((element) => element.tabIndex >= 0)))
          return false
        await button.focus()
        if (
          !(await button.evaluate(
            (element) => element.getRootNode().activeElement === element,
          ))
        )
          return false
        await page.keyboard.press('Enter')
      }
      await notice
        .first()
        .waitFor({ state: 'hidden', timeout: 1500 })
        .catch((error) => {
          if (!(error instanceof TimeoutError)) throw error
        })
      return !(await attachedAndPainted(notice))
    })
    if (observation) {
      hadObservation = true
      useBanner = await observation.evaluate((record) => record.requested)
      await observation.dispose()
    }
  }
  if (hadObservation)
    await requireUse(
      'The Anta Banner dismiss action did not request the closed state.',
      () => useBanner,
    )
  return useBanner
}

await runGrader(dismissibleNotice)
