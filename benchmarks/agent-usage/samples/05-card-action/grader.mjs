import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  hasOne,
  waitForVisible,
  sameRow,
} from '../../runner/locators.mjs'

const buttonNamed = (page, name) =>
  page.getByRole('button', { name, exact: true }).filter({ visible: true })

async function isIconOnly(button) {
  return button.evaluate((element) => {
    const hasGraphic = element.querySelector('svg, img, a-icon, [role="img"]')
    const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let symbol = false
    for (let text = nodes.nextNode(); text; text = nodes.nextNode()) {
      const parent = text.parentElement
      if (parent.closest('svg, a-icon, [role="img"], script, style')) continue
      const range = document.createRange()
      range.selectNodeContents(text)
      if (
        ![...range.getClientRects()].some(
          (rect) => rect.width > 1 && rect.height > 1,
        )
      )
        continue
      let visuallyHidden = false
      for (let node = parent; node; node = node.parentElement) {
        const { clip, clipPath, opacity, visibility } = getComputedStyle(node)
        if (
          clip !== 'auto' ||
          clipPath !== 'none' ||
          opacity === '0' ||
          visibility === 'hidden'
        ) {
          visuallyHidden = true
          break
        }
        if (node === element) break
      }
      if (visuallyHidden) continue
      if (/[\p{L}\p{N}]{2}/u.test(text.textContent)) return false
      if (text.textContent.trim()) symbol = true
    }
    if (hasGraphic || symbol) return true
    return [element, ...element.querySelectorAll('*')].some((node) =>
      [null, '::before', '::after'].some((pseudo) => {
        const style = getComputedStyle(node, pseudo)
        return (
          style.backgroundImage !== 'none' ||
          style.maskImage !== 'none' ||
          !['normal', 'none', '""'].includes(style.content) ||
          Boolean(
            pseudo &&
            style.content === '""' &&
            parseFloat(style.width) > 0 &&
            parseFloat(style.height) > 0 &&
            style.backgroundColor !== 'rgba(0, 0, 0, 0)',
          )
        )
      }),
    )
  })
}

async function cardAction({ page, check, isAnta }) {
  const title = visibleText(page, 'Request volume')
  const subtitle = visibleText(page, 'Requests per second')
  const toggle = buttonNamed(page, 'Toggle details')
  const details = visibleText(page, 'Peak: 4.18k')
  const card = page
    .locator('a-card')
    .filter({ has: title })
    .filter({ visible: true })
  const header = card.locator(':scope > a-card-content > a-card-header')
  const titleRegion = header.locator(':scope > a-card-title')
  await Promise.all([title, subtitle, toggle].map(waitForVisible))
  const visible =
    (await hasOne(card)) &&
    (await hasOne(title)) &&
    (await hasOne(subtitle)) &&
    (await hasOne(toggle))
  const use =
    visible &&
    (await isAnta(card, 'a-card')) &&
    (await hasOne(title.and(titleRegion.locator('*')))) &&
    (await hasOne(toggle.and(header.locator('*')))) &&
    (await hasOne(subtitle.and(titleRegion.locator('*')))) &&
    (await titleRegion.evaluate((region) => {
      const branch = (text) =>
        [...region.children].find(
          (child) => child.textContent.trim() === text,
        ) ??
        [...region.children].find((child) => child.textContent.includes(text))
      return (
        branch('Request volume') !== branch('Requests per second') &&
        Boolean(branch('Requests per second'))
      )
    }))

  await check(
    'icon-only action',
    async () => (await hasOne(toggle)) && isIconOnly(toggle),
  )
  await check('action right of title on same row', async () => {
    const [start, end] = await Promise.all([
      title.boundingBox(),
      toggle.boundingBox(),
    ])
    return Boolean(
      start && end && sameRow(start, end) && end.x >= start.x + start.width - 2,
    )
  })
  await check('subtitle below title row', async () => {
    const [heading, action, subheading] = await Promise.all([
      title.boundingBox(),
      toggle.boundingBox(),
      subtitle.boundingBox(),
    ])
    return Boolean(
      heading &&
      action &&
      subheading &&
      subheading.y >=
        Math.max(heading.y + heading.height, action.y + action.height) - 2,
    )
  })
  await check('details start hidden', async () => (await details.count()) === 0)
  await check('first click shows details', async () => {
    await toggle.click()
    await waitForVisible(details)
    return await hasOne(details)
  })
  await check('second click hides details', async () => {
    await toggle.click()
    await details.waitFor({ state: 'hidden' })
    return true
  })
  return use
}

await runGrader(cardAction)
