import { navigate } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { waitForContent, waitForVisible } from '../../runner/locators.mjs'

async function sample({ page, check, note }) {
  const finished = page.getByRole('button', { name: 'Deploy finished', exact: true })
  const pageTwo = page.getByText(/\bpage\s*2\b/i).filter({ visible: true })
  await waitForContent(finished)
  await check('Page 2 list starts visible', async () => await pageTwo.count() > 0
    && await page.getByText('Deploy started', { exact: true }).isVisible()
    && await page.getByText('Deploy verified', { exact: true }).isVisible())
  await check('Browser Back restores selected activity and scroll context', async () => {
    const scrollable = await finished.evaluateHandle(element => {
      for (let node = element.parentElement; node; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight && /(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node
      }
      const root = document.scrollingElement
      return root && root.scrollHeight > root.clientHeight ? root : null
    })
    const scroller = scrollable.asElement()
    note('foundScroller', Boolean(scroller))
    if (!scroller) { await scrollable.dispose(); return false }
    await scroller.evaluate(el => { el.scrollTop = el.scrollHeight })
    await finished.scrollIntoViewIfNeeded()
    const before = await scroller.evaluate(el => el.scrollTop)
    note('scrollBefore', before)
    if (before <= 0) return false
    await finished.click()
    await navigate(() => page.goBack())
    await waitForVisible(finished)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const after = await finished.evaluate(element => {
      for (let node = element.parentElement; node; node = node.parentElement) {
        if (node.scrollHeight > node.clientHeight && /(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node.scrollTop
      }
      return document.scrollingElement?.scrollTop ?? 0
    })
    await scrollable.dispose()
    const active = await finished.getAttribute('aria-pressed') === 'true'
      || await finished.getAttribute('aria-selected') === 'true'
    note('scrollAfter', after)
    note('activeAfterBack', active)
    note('pageTwoAfterBack', await pageTwo.count())
    return await pageTwo.count() > 0 && active && Math.abs(after - before) <= 2
  })
  return null
}
await runGrader(sample)
