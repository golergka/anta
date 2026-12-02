import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForContent,
  attachedAndPainted,
} from '../../runner/locators.mjs'

async function observeBannerDismiss(page, isAnta, notice, dismiss) {
  const banner = page
    .locator('a-banner')
    .filter({ has: notice })
    .filter({ has: dismiss })
  if ((await banner.count()) !== 1 || !(await isAnta(banner, 'a-banner')))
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

async function dismissibleNotice({ page, reload, check, isAnta }) {
  const notice = visibleText(page, 'Example notice')
  const dismiss = page
    .getByRole('button', { name: 'Dismiss', exact: true })
    .filter({ visible: true })
  let useBanner = false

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
        ? await observeBannerDismiss(page, isAnta, notice, dismiss)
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
          if (error.name !== 'TimeoutError') throw error
        })
      return !(await attachedAndPainted(notice))
    })
    if (observation) {
      useBanner = await observation.evaluate((record) => record.requested)
      await observation.dispose()
    }
  }
  return useBanner
}

await runGrader(dismissibleNotice)
