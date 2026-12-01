const visibleText = (page, text) => page.getByText(text, { exact: true }).filter({ visible: true })
const buttonNamed = (page, name) => page.getByRole('button', { name, exact: true }).filter({ visible: true })

async function hasOne(locator) {
  return await locator.count() === 1
}

async function waitForVisible(locator) {
  try {
    await locator.first().waitFor({ timeout: 1200 })
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error
  }
}

function sameRow(first, second) {
  return Math.min(first.y + first.height, second.y + second.height) -
    Math.max(first.y, second.y) >= Math.min(first.height, second.height) / 2
}

async function inRegion(locator, region) {
  return await hasOne(locator) && locator.evaluate((element, selector) => Boolean(element.closest(selector)), region)
}

async function isIconOnly(button) {
  return button.evaluate(element => {
    const hasGraphic = element.querySelector('svg, img, a-icon, [role="img"]')
    const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let symbol = false
    for (let text = nodes.nextNode(); text; text = nodes.nextNode()) {
      const parent = text.parentElement
      if (parent.closest('svg, a-icon, [role="img"], script, style')) continue
      const range = document.createRange()
      range.selectNodeContents(text)
      if (![...range.getClientRects()].some(rect => rect.width > 1 && rect.height > 1)) continue
      let visuallyHidden = false
      for (let node = parent; node; node = node.parentElement) {
        const { clip, clipPath, opacity, visibility } = getComputedStyle(node)
        if (clip !== 'auto' || clipPath !== 'none' || opacity === '0' || visibility === 'hidden') {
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
    return [element, ...element.querySelectorAll('*')].some(node =>
      [null, '::before', '::after'].some(pseudo => {
        const style = getComputedStyle(node, pseudo)
        return style.backgroundImage !== 'none' || style.maskImage !== 'none' ||
          !['normal', 'none', '""'].includes(style.content) ||
          Boolean(pseudo && style.content === '""' && parseFloat(style.width) > 0 &&
            parseFloat(style.height) > 0 && style.backgroundColor !== 'rgba(0, 0, 0, 0)')
      })
    )
  })
}

async function cardAction({ page, check, isAnta }) {
  const title = visibleText(page, 'Title')
  const subtitle = visibleText(page, 'Subtitle')
  const toggle = buttonNamed(page, 'Toggle details')
  const details = visibleText(page, 'Details')
  const card = page.locator('a-card').filter({ has: title }).filter({ visible: true })
  const header = card.locator(':scope > a-card-content > a-card-header')
  const titleRegion = header.locator(':scope > a-card-title')
  const body = card.locator(':scope > a-card-content > a-card-body')
  await Promise.all([title, subtitle, toggle].map(waitForVisible))
  const visible = await hasOne(card) && await hasOne(title) && await hasOne(subtitle) && await hasOne(toggle)
  const use = visible && await isAnta(card, 'a-card') &&
    await hasOne(title.and(titleRegion.locator('*'))) &&
    await hasOne(toggle.and(header.locator('*'))) &&
    await hasOne(subtitle.and(titleRegion.locator('*'))) &&
    await titleRegion.evaluate(region => {
      const branch = text => [...region.children].find(child => child.textContent.trim() === text) ??
        [...region.children].find(child => child.textContent.includes(text))
      return branch('Title') !== branch('Subtitle') && Boolean(branch('Subtitle'))
    })

  await check('icon-only action', async () => await hasOne(toggle) && isIconOnly(toggle))
  await check('action right of title on same row', async () => {
    const [start, end] = await Promise.all([title.boundingBox(), toggle.boundingBox()])
    return Boolean(start && end && sameRow(start, end) && end.x >= start.x + start.width - 2)
  })
  await check('subtitle below title row', async () => {
    const [heading, action, subheading] = await Promise.all([title.boundingBox(), toggle.boundingBox(), subtitle.boundingBox()])
    return Boolean(heading && action && subheading &&
      subheading.y >= Math.max(heading.y + heading.height, action.y + action.height) - 2)
  })
  await check('details start hidden', async () => await details.count() === 0)
  await check('first click shows details in card body', async () => {
    await toggle.click()
    await waitForVisible(details)
    return await hasOne(details.and(body.locator('*')).or(details.and(body)))
  })
  await check('second click hides details', async () => {
    await toggle.click()
    return await details.count() === 0
  })
  return use
}

const tabNamed = (page, name) => page.getByRole('tab', { name, exact: true }).filter({ visible: true })

async function selectedTabs(session) {
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  return nodes.filter(node => !node.ignored && node.role?.value === 'tab' &&
    node.properties?.some(property => property.name === 'selected' && property.value?.value === true)
  ).map(node => node.name?.value)
}

async function isSelected(session, expected) {
  const selected = await selectedTabs(session)
  return selected.length === 1 && selected[0] === expected
}

async function hasFocus(locator) {
  return await hasOne(locator) && locator.evaluate(element => {
    const active = element.getRootNode().activeElement
    return Boolean(active && (active === element || element.contains(active) ||
      active.ariaActiveDescendantElement === element ||
      (element.id && active.getAttribute('aria-activedescendant') === element.id)))
  })
}

async function tabTo(page, locator) {
  for (let attempt = 0; attempt < 12; attempt++) {
    if (await hasFocus(locator)) return true
    await page.keyboard.press('Tab')
  }
  return hasFocus(locator)
}

async function showsLabel(page, expected) {
  const other = expected === 'A' ? 'B' : 'A'
  const row = page.getByRole('tablist').filter({ has: tabNamed(page, expected) })
  const rowBox = await row.boundingBox()
  if (!rowBox) return false
  const below = async label => {
    const locators = await visibleText(page, label).all()
    const boxes = await Promise.all(locators.map(locator => locator.boundingBox()))
    return boxes.filter(box => box && box.y >= rowBox.y + rowBox.height - 2).length
  }
  return await below(expected) === 1 && await below(other) === 0
}

async function checkTabState({ check, page, session }, step, expected, focus, applicable = true) {
  await check(`${step}: selected ${expected}`, () => applicable && isSelected(session, expected))
  await check(`${step}: label below the tabs`, () => applicable && showsLabel(page, expected))
  if (focus) {
    await check(`${step}: focus on ${expected}`, () => applicable && hasFocus(tabNamed(page, expected)))
  }
}

async function clickTab(locator) {
  if (!await hasOne(locator)) return false
  try {
    await locator.click({ timeout: 1000 })
    return true
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error
    return false
  }
}

async function closeWithKeyboard(page, control) {
  const reached = await tabTo(page, control)
  if (reached) await page.keyboard.press('Enter')
  return reached
}

async function closableTabs(context) {
  const { page, check, reload, session } = context
  const tabs = { A: tabNamed(page, 'A'), B: tabNamed(page, 'B') }
  const close = { A: buttonNamed(page, 'Close A'), B: buttonNamed(page, 'Close B') }
  const fresh = async () => {
    await reload()
    await waitForVisible(tabs.A)
  }
  await waitForVisible(tabs.A)
  await check('A and B have tab roles in one tablist', async () =>
    await hasOne(tabs.A) && await hasOne(tabs.B) &&
    hasOne(page.getByRole('tablist').filter({ has: tabs.A }).filter({ has: tabs.B })))
  await check('close buttons separate from tabs', async () =>
    await hasOne(close.A) && await hasOne(close.B) &&
    !await inRegion(close.A, '[role="tab"]') && !await inRegion(close.B, '[role="tab"]'))

  await checkTabState(context, 'initial', 'A', false)
  for (const name of ['B', 'A']) {
    const clicked = await clickTab(tabs[name])
    await checkTabState(context, `click ${name}`, name, false, clicked)
  }

  await fresh()
  const reachedA = await check('A reachable by Tab', () => tabTo(page, tabs.A))
  const canTestRight = reachedA && await isSelected(session, 'A')
  if (canTestRight) await page.keyboard.press('ArrowRight')
  await checkTabState(context, 'arrow right', 'B', true, canTestRight)

  let reachedB = await hasFocus(tabs.B)
  if (!reachedB || !await isSelected(session, 'B')) {
    await fresh()
    reachedB = await clickTab(tabs.B) && await tabTo(page, tabs.B)
  }
  const canTestLeft = reachedB && await isSelected(session, 'B')
  if (canTestLeft) await page.keyboard.press('ArrowLeft')
  await checkTabState(context, 'arrow left', 'A', true, canTestLeft)

  for (const removed of ['B', 'A']) {
    await fresh()
    const remaining = removed === 'A' ? 'B' : 'A'
    const step = `close ${removed} first`
    let activated = false
    await check(`${step}: close control reachable by Tab`, async () => {
      activated = await closeWithKeyboard(page, close[removed])
      return activated
    })
    const closed = await check(`${step}: closed tab and close control absent`, async () => activated &&
      await tabs[removed].count() === 0 && await close[removed].count() === 0)
    await checkTabState(context, step, remaining, true, closed)

    let finished = false
    await check(`${step}: final close control reachable by Tab`, async () => {
      finished = closed && await closeWithKeyboard(page, close[remaining])
      return finished
    })
    await check(`${step}: empty state after the last close`, async () => finished &&
      await page.getByRole('tab').count() === 0 &&
      await close.A.count() === 0 && await close.B.count() === 0 &&
      await hasOne(visibleText(page, 'No tabs')))
  }
  return null
}

async function observeRow(page) {
  const start = visibleText(page, 'Start')
  const end = visibleText(page, 'End')
  await Promise.all([start, end].map(waitForVisible))
  if (!await hasOne(start) || !await hasOne(end)) return null
  const endElement = await end.elementHandle()
  try {
    return await start.evaluate((first, second) => {
      let row = first.parentElement
      while (row && (!row.contains(second) || getComputedStyle(row).display === 'contents')) {
        row = row.parentElement
      }
      if (!row) return null

      function textBounds(element) {
        const range = document.createRange()
        range.selectNodeContents(element)
        return range.getBoundingClientRect().toJSON()
      }

      function contentEdges(element) {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return [
          rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
          rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight),
        ]
      }

      const firstBox = textBounds(first)
      const secondBox = textBounds(second)
      const rowBox = row.getBoundingClientRect()
      let parent = row.parentElement
      while (parent && getComputedStyle(parent).display === 'contents') parent = parent.parentElement
      const width = document.documentElement.clientWidth
      const limits = parent ? contentEdges(parent) : [0, width]
      const rowStyle = getComputedStyle(row)
      const fills = Math.abs(Math.max(limits[0], 0) - (rowBox.left - parseFloat(rowStyle.marginLeft))) <= 3 &&
        Math.abs(Math.min(limits[1], width) - (rowBox.right + parseFloat(rowStyle.marginRight))) <= 3
      const [left, right] = contentEdges(row)
      const gap = secondBox.left - firstBox.right
      const media = 'svg, canvas, img, picture, video, audio, input, a-icon, [role="img"]'
      const spacers = []

      for (const node of row.querySelectorAll('*')) {
        if (node.contains(first) || node.contains(second) || first.contains(node) || second.contains(node) ||
          node.textContent.trim() || node.matches(media) || node.querySelector(media)) continue
        const box = node.getBoundingClientRect()
        if (!box.width || box.left < firstBox.right - 2 || box.right > secondBox.left + 2) continue
        const style = getComputedStyle(node)
        const painted = style.backgroundImage !== 'none' || style.maskImage !== 'none' ||
          !['rgba(0, 0, 0, 0)', 'transparent'].includes(style.backgroundColor) ||
          ['Top', 'Right', 'Bottom', 'Left'].some(side => parseFloat(style[`border${side}Width`]) > 0 &&
            !['rgba(0, 0, 0, 0)', 'transparent'].includes(style[`border${side}Color`])) ||
          ['::before', '::after'].some(pseudo => {
            const decoration = getComputedStyle(node, pseudo)
            return !['none', 'normal'].includes(decoration.content)
          })
        if (painted) continue
        const original = node.getAttribute('style')
        node.style.setProperty('display', 'none', 'important')
        const changedGap = textBounds(second).left - textBounds(first).right
        if (original === null) node.removeAttribute('style')
        else node.setAttribute('style', original)
        if (Math.abs(changedGap - gap) > 1) spacers.push(node.localName)
      }
      return {
        first: firstBox, second: secondBox, fills, spans: rowBox.width,
        aligned: Math.abs(firstBox.left - left) <= 3 && Math.abs(secondBox.right - right) <= 3,
        spacers,
      }
    }, endElement)
  } finally {
    await endElement?.dispose()
  }
}

async function rowAlignment({ page, check, note }) {
  const sizes = [320, 800]
  const widths = []
  const spacers = {}
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 600 })
    const row = await observeRow(page)
    await check(`labels share a row at ${width}px`, async () => Boolean(row &&
      sameRow(row.first, row.second) && row.first.x + row.first.width <= row.second.x + 2))
    await check(`row fills available width at ${width}px`, async () => row?.fills === true)
    await check(`labels align to content edges at ${width}px`, async () => row?.aligned === true)
    widths.push(row?.spans)
    spacers[width] = row?.spacers ?? null
  }
  await check('row expands at the larger width', async () => widths[1] - widths[0] > 3)
  note('emptySpacerElements', spacers)
  const tested = sizes.filter(size => spacers[size] !== null)
  if (tested.some(size => spacers[size].length)) note('sourceScore', 0)
  else if (tested.length === sizes.length) note('sourceScore', 1)
  return null
}

export const graders = {
  '05-card-action': cardAction,
  '06-closable-tabs': closableTabs,
  '07-row-alignment': rowAlignment,
}
