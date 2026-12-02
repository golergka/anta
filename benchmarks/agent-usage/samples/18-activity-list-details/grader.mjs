import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible } from '../../runner/locators.mjs'

const firstActivity = 'Activity 0001'
const lastActivity = 'Activity 1000'

function activityEntry(page, name) {
  const options = { name, exact: true }
  return page
    .getByRole('button', options)
    .or(page.getByRole('link', options))
    .or(page.getByRole('option', options))
    .or(page.getByRole('radio', options))
    .or(page.getByRole('tab', options))
    .filter({ visible: true })
}

function timestampPattern(day, clock, localClock) {
  const date = `(?:2026-11-${day}|11[/.-]${day}[/.-](?:20)?26|${day}[/.-]11[/.-](?:20)?26|Nov(?:ember)?\\s+${day}(?:,?\\s+2026)?|${day}\\s+Nov(?:ember)?(?:\\s+2026)?)`
  const time = `(?:${localClock}|${clock}(?::00)?(?![\\d:]|\\s*[AP]M))`
  return new RegExp(`${date}[\\s,T]+(?:at\\s+)?${time}`, 'i')
}

const firstTimestamp = timestampPattern(20, '0?9:00', '9:00\\s*AM')
const lastTimestamp = timestampPattern(21, '0?1:39', '1:39\\s*AM')

async function locateScroller(first) {
  if (!(await first.count())) return null
  const candidate = await first.first().evaluateHandle((node) => {
    for (
      let parent = node.parentElement ?? node.getRootNode().host;
      parent;
      parent = parent.parentElement ?? parent.getRootNode().host
    ) {
      if (
        ['auto', 'scroll', 'overlay'].includes(
          getComputedStyle(parent).overflowY,
        ) &&
        parent.scrollHeight > parent.clientHeight + 20
      )
        return parent
    }
    return null
  })
  if (candidate.asElement()) return candidate
  await candidate.dispose()
  return null
}

function besideList(locator, scroller) {
  return locator.evaluateAll((elements, list) => {
    const listRect = list.getBoundingClientRect()
    return elements.some((element) => {
      const details = element.getBoundingClientRect()
      const adjacent =
        details.left >= listRect.right - 2 || details.right <= listRect.left + 2
      return (
        adjacent &&
        details.top >= listRect.top - 2 &&
        details.top <= listRect.bottom + 2
      )
    })
  }, scroller)
}

async function detailsBesideList(page, scroller, id, timestamp) {
  if (!scroller) return false
  const message = visibleText(page, `Sync completed for workspace ${id}.`)
  const time = page.getByText(timestamp).filter({ visible: true })
  await message.first().waitFor()
  return (
    (await besideList(message, scroller)) && (await besideList(time, scroller))
  )
}

await runGrader(async ({ page, check, note }) => {
  const activityLabels = page.getByText(/^Activity \d{4}$/)
  const first = activityEntry(page, firstActivity)
  const last = activityEntry(page, lastActivity)
  await waitForVisible(visibleText(page, firstActivity))
  const scroller = await locateScroller(visibleText(page, firstActivity))
  try {
    const initialCount = await activityLabels.count()
    await check(
      'list mounts at most 100 activities at the start',
      async () => initialCount > 0 && initialCount <= 100,
    )
    await check(
      'selecting the first activity shows its details beside the list',
      async () => {
        await first.click()
        return detailsBesideList(page, scroller, '0001', firstTimestamp)
      },
    )

    let beforeSelection
    await check('scrolling the list reaches the last activity', async () => {
      if (!scroller) return false
      await scroller.evaluate((list) => {
        list.scrollTop = list.scrollHeight
      })
      await last.waitFor()
      beforeSelection = await scroller.evaluate((list) => list.scrollTop)
      return (
        beforeSelection > 20 &&
        (await last.evaluate((row, list) => {
          const { top, bottom } = row.getBoundingClientRect()
          const viewport = list.getBoundingClientRect()
          return top >= viewport.top - 2 && bottom <= viewport.bottom + 2
        }, scroller))
      )
    })
    const endCount = await activityLabels.count()
    await check(
      'list mounts at most 100 activities at the end',
      async () => beforeSelection > 20 && endCount > 0 && endCount <= 100,
    )
    await check(
      'selecting the last activity shows its details beside the list',
      async () => {
        await last.click()
        return detailsBesideList(page, scroller, '1000', lastTimestamp)
      },
    )
    await check(
      'selection keeps the scroll position',
      async () =>
        beforeSelection > 20 &&
        Math.abs(
          (await scroller.evaluate((list) => list.scrollTop)) - beforeSelection,
        ) <= 2,
    )
    note('mountedActivities', { start: initialCount, end: endCount })
  } finally {
    await scroller?.dispose()
  }
  return null
})
