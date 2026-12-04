import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  waitForContent,
  attachedAndPainted,
} from '../../runner/locators.mjs'

async function textBounds(locator, label) {
  return locator.first().evaluate((element, label) => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.textContent.trim() !== label) continue
      const range = new Range()
      range.selectNodeContents(node)
      const { top, bottom } = range.getBoundingClientRect()
      if (bottom > top) return { top, bottom }
    }
    const { top, bottom } = element.getBoundingClientRect()
    return { top, bottom }
  }, label)
}

async function cardRegions({ page, check, isAnta, requireUse, requireAnta }) {
  const labels = ['Request volume', 'Requests per second', '3.56k']
  const visible = labels.map((label) => visibleText(page, label))
  await Promise.all(visible.map(waitForContent))
  for (const [index, label] of labels.entries()) {
    await check(`${label} is visible`, () => attachedAndPainted(visible[index]))
  }
  await check('heading, units, and reading appear in order', async () => {
    if (!(await Promise.all(visible.map(attachedAndPainted))).every(Boolean))
      return false
    const [title, subtitle, body] = await Promise.all(
      visible.map((locator, index) => textBounds(locator, labels[index])),
    )
    return title.bottom <= subtitle.top + 2 && subtitle.bottom <= body.top + 2
  })

  const cards = page
    .locator('a-card')
    .filter({ has: visible[0] })
    .filter({ has: visible[1] })
    .filter({ visible: true })
  const candidates = await cards.all()
  let installed = false
  let separate = false
  for (const card of candidates) {
    if (!(await isAnta(card, 'a-card'))) continue
    installed = true
    const groups = card
      .locator('a-card-header > a-card-title', { has: visible[0] })
      .filter({ has: visible[1] })
    for (const group of await groups.all()) {
      const title = group
        .getByText('Request volume', { exact: true })
        .filter({ visible: true })
        .first()
      const subtitle = group
        .getByText('Requests per second', { exact: true })
        .filter({ visible: true })
        .first()
      if (
        !(await attachedAndPainted(title)) ||
        !(await attachedAndPainted(subtitle))
      )
        continue
      const subtitleElement = await subtitle.elementHandle()
      try {
        const validRegions = await title.evaluate(
          (titleElement, subtitleElement) => {
            const region = titleElement.closest('a-card-title')
            if (region !== subtitleElement.closest('a-card-title')) return false
            const card = region.closest('a-card')
            if (
              region.closest('a-card-body') ||
              region.parentElement.closest('a-card') !== card
            )
              return false
            const branch = (element) => {
              while (element !== region && element.parentElement !== region)
                element = element.parentElement
              return element
            }
            return branch(titleElement) !== branch(subtitleElement)
          },
          subtitleElement,
        )
        if (validRegions) separate = true
      } finally {
        await subtitleElement.dispose()
      }
    }
  }
  const implementation =
    !candidates.length || installed
      ? true
      : candidates.length === 1
        ? await requireAnta(candidates[0], 'a-card', 'Anta request volume card')
        : await requireUse(
            `None of the ${candidates.length} request volume cards uses the installed Anta styles.`,
            () => false,
          )
  const checks = await Promise.all([
    requireUse(
      'Expected a visible Anta card containing Request volume and Requests per second.',
      () => candidates.length > 0,
    ),
    implementation,
    requireUse(
      'The title and subtitle must occupy separate branches of the card header title region.',
      () => !installed || separate,
    ),
  ])
  return checks.every(Boolean)
}

await runGrader(cardRegions)
