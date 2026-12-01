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
  const title = visibleText(page, 'Request volume')
  const subtitle = visibleText(page, 'Requests per second')
  const toggle = buttonNamed(page, 'Toggle details')
  const details = visibleText(page, 'Peak: 4.18k')
  const card = page.locator('a-card').filter({ has: title }).filter({ visible: true })
  const header = card.locator(':scope > a-card-content > a-card-header')
  const titleRegion = header.locator(':scope > a-card-title')
  await Promise.all([title, subtitle, toggle].map(waitForVisible))
  const visible = await hasOne(card) && await hasOne(title) && await hasOne(subtitle) && await hasOne(toggle)
  const use = visible && await isAnta(card, 'a-card') &&
    await hasOne(title.and(titleRegion.locator('*'))) &&
    await hasOne(toggle.and(header.locator('*'))) &&
    await hasOne(subtitle.and(titleRegion.locator('*'))) &&
    await titleRegion.evaluate(region => {
      const branch = text => [...region.children].find(child => child.textContent.trim() === text) ??
        [...region.children].find(child => child.textContent.includes(text))
      return branch('Request volume') !== branch('Requests per second') && Boolean(branch('Requests per second'))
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
  await check('first click shows details', async () => {
    await toggle.click()
    await waitForVisible(details)
    return await hasOne(details)
  })
  await check('second click hides details', async () => {
    await toggle.click()
    return await details.count() === 0
  })
  return use
}

const fileContents = { 'main.sql': 'SELECT 1;', 'schema.yml': 'version: 1' }

function fileControl(page, file) {
  // Match filenames even when an icon or a nested close control contributes to the name.
  const name = new RegExp('^' + file.replace('.', '\\.'), 'i')
  return page.getByRole('tab', { name }).or(page.getByRole('button', { name }))
    .or(page.getByText(file, { exact: true }).locator('xpath=ancestor-or-self::*[self::button or @role="tab" or @role="button"][1]'))
    .filter({ visible: true }).first()
}

function closeControl(page, file) {
  const name = new RegExp('(?:close|dismiss|remove).*' + file.replace('.', '\\.') + '|' +
    file.replace('.', '\\.') + '.*(?:close|dismiss|remove)', 'i')
  const named = page.getByRole('button', { name })
  // Some editors label the button simply “Close”, next to its filename.
  const adjacent = fileControl(page, file).locator('xpath=..').getByRole('button', { name: /^(?:close|dismiss|remove|×|✕|x)$/i })
  return named.or(adjacent).filter({ visible: true }).first()
}

async function showsFile(page, file) {
  const other = Object.keys(fileContents).find(key => key !== file)
  const shows = text => page.evaluate(value => {
    const normalize = raw => raw.replace(/\s+/g, ' ').trim()
    if (normalize(document.body.innerText).includes(value)) return true
    return [...document.querySelectorAll('textarea, input')].some(node =>
      node.checkVisibility() && normalize(node.value).includes(value))
  }, text)
  return await shows(fileContents[file]) && !await shows(fileContents[other])
}

async function closableTabs({ page, check, reload, note }) {
  const [first, second] = Object.keys(fileContents)
  const initial = fileControl(page, first)
  await waitForVisible(initial)
  await check('initial file content', () => showsFile(page, first))
  await check('pointer selects second file', async () => {
    await fileControl(page, second).click()
    return showsFile(page, second)
  })
  for (const [key, from, to] of [['ArrowRight', first, second], ['ArrowLeft', second, first]]) {
    await reload()
    const start = fileControl(page, from)
    const target = fileControl(page, to)
    await check(key + ' navigates to neighboring file', async () => {
      await start.click()
      await start.focus()
      await page.keyboard.press(key)
      const focused = await target.evaluate(node => {
        const active = node.getRootNode().activeElement
        return active === node || node.contains(active) || active?.ariaActiveDescendantElement === node
      })
      if (!focused) return false
      // Both automatic activation and the standard manual-activation tab pattern work.
      if (!await showsFile(page, to)) await page.keyboard.press('Enter')
      return showsFile(page, to)
    })
  }
  for (const file of [first, second]) {
    await reload()
    const other = file === first ? second : first
    await check('close ' + file + ' keeps the other file open', async () => {
      await fileControl(page, file).hover()
      await closeControl(page, file).click()
      return !await fileControl(page, file).count() && await showsFile(page, other)
    })
  }
  note('tabRolesAfterClose', await page.getByRole('tab').count())
  return null
}

async function observeRow(page) {
  const end = page.getByRole('button', { name: /split editor/i }).filter({ visible: true })
  await waitForVisible(end)
  if (!await hasOne(end)) return null
  const strip = end.locator('xpath=ancestor::*')
    .filter({ has: visibleText(page, 'main.sql') })
    .filter({ has: visibleText(page, 'schema.yml') }).last()
  const firstFile = visibleText(strip, 'main.sql')
  const start = visibleText(strip, 'schema.yml')
  if (!await hasOne(firstFile) || !await hasOne(start)) return null
  const endElement = await end.elementHandle()
  const leadingElement = await firstFile.elementHandle()
  try {
    return await start.evaluate((first, { second, leading }) => {
      let row = first.parentElement
      while (row && (!row.contains(second) || !row.contains(leading) || getComputedStyle(row).display === 'contents')) {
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
      const secondBox = second.getBoundingClientRect().toJSON()
      const controlBounds = node => (node.closest('button, [role="tab"], [role="button"], a[href]') ?? node)
        .getBoundingClientRect().toJSON()
      const leadingBox = controlBounds(leading)
      const trailingFileBox = controlBounds(first)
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
        const changedGap = second.getBoundingClientRect().left - textBounds(first).right
        if (original === null) node.removeAttribute('style')
        else node.setAttribute('style', original)
        if (Math.abs(changedGap - gap) > 1) spacers.push(node.localName)
      }
      return {
        first: firstBox, second: secondBox, leading: leadingBox, fills, spans: rowBox.width,
        aligned: leadingBox.left - left < 40 && Math.abs(secondBox.right - right) <= 24 &&
          (width <= 320 || trailingFileBox.left - leadingBox.right < secondBox.left - trailingFileBox.right),
        spacers,
      }
    }, { second: endElement, leading: leadingElement })
  } finally {
    await endElement?.dispose()
    await leadingElement?.dispose()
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
      sameRow(row.leading, row.first) && sameRow(row.first, row.second) && row.first.x + row.first.width <= row.second.x + 2))
    await check(`row fills available width at ${width}px`, async () => row?.fills === true)
    await check(`file group and action align to opposite sides at ${width}px`, async () => row?.aligned === true)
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
