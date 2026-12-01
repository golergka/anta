import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForContent, attachedAndPainted } from '../../runner/locators.mjs'

async function bannerUse(page, isAnta, notice, dismiss) {
  const banner = page.locator('a-banner').filter({ has: notice }).filter({ has: dismiss }).first()
  if (!await banner.count()) return false
  const button = banner.getByRole('button', { name: 'Dismiss', exact: true }).filter({ visible: true }).first()
  if (!await attachedAndPainted(button)
    || !await attachedAndPainted(banner.getByText('Example notice', { exact: true }))) return false
  const wired = await button.evaluate(element => {
    const close = element.closest('a-banner-close')
    return close?.closest('a-banner') === element.closest('a-banner')
      && (element.getAttribute('data-custom-event') === 'dismissrequest'
        || element.hasAttribute('data-banner-dismiss'))
  })
  return wired && await isAnta(banner, 'a-banner') && await isAnta(button, 'a-button')
}

async function dismissibleNotice({ page, reload, check, isAnta, note }) {
  const notice = visibleText(page, 'Example notice')
  const dismiss = page.getByRole('button', { name: 'Dismiss', exact: true }).filter({ visible: true })
  let useBanner = false

  for (const action of ['pointer', 'Enter']) {
    if (action === 'Enter') await reload()
    await waitForContent(notice)
    await check(`${action}: starts with notice and Dismiss visible`, async () => (
      await attachedAndPainted(notice) && await attachedAndPainted(dismiss)
    ))
    if (action === 'pointer') {
      useBanner = await bannerUse(page, isAnta, notice, dismiss).catch(error => {
        note('use', String(error))
        return false
      })
    }
    await check(`${action}: dismisses notice`, async () => {
      if (!await attachedAndPainted(notice) || !await attachedAndPainted(dismiss)) return false
      const button = dismiss.first()
      if (action === 'pointer') {
        await button.click()
      } else {
        if (!await button.evaluate(element => element.tabIndex >= 0)) return false
        await button.focus()
        if (!await button.evaluate(element => element.getRootNode().activeElement === element)) return false
        await page.keyboard.press('Enter')
      }
      await notice.first().waitFor({ state: 'hidden', timeout: 1500 }).catch(error => {
        if (error.name !== 'TimeoutError') throw error
      })
      return !await attachedAndPainted(notice)
    })
  }
  return useBanner
}

await runGrader(dismissibleNotice)
