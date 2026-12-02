import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

async function grade({ page, check }) {
  const button = (name) =>
    page.getByRole('button', { name, exact: true }).filter({ visible: true })
  const load = button('Load activity')
  const retry = button('Retry')
  const failed = visibleText(page, 'Activity failed')
  const loaded = visibleText(page, 'Activity loaded')
  await waitForVisible(load)

  await check('loading is accessible', async () => {
    // Arm the observer before clicking. A valid loading state can be brief.
    await page.evaluate(() => {
      window.activityLoadingSeen = false
      const observer = new MutationObserver(() => {
        const elements = document.querySelectorAll('body *')
        for (const element of elements) {
          if (
            element.textContent.trim() === 'Loading activity' &&
            !element.closest('[aria-hidden="true"], [inert]') &&
            element.checkVisibility({
              visibilityProperty: true,
              opacityProperty: true,
            })
          ) {
            window.activityLoadingSeen = true
            observer.disconnect()
            break
          }
        }
      })
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
      })
    })
    await load.click()
    await waitForVisible(failed)
    return await page.evaluate(() => window.activityLoadingSeen)
  })
  await check(
    'first request fails deterministically',
    async () =>
      (await attachedAndPainted(failed)) && (await retry.count()) === 1,
  )
  await check('retry succeeds and re-enables load', async () => {
    await retry.click()
    await waitForVisible(loaded)
    return (await attachedAndPainted(loaded)) && (await load.isEnabled())
  })
  return true
}

await runGrader(grade)
