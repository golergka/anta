import png from '/opt/benchmark/node_modules/pngjs/lib/png-sync.js'

function scanStroke(image, start, end, center, band) {
  const left = Math.max(0, Math.ceil(start))
  const right = Math.min(image.width, Math.floor(end))
  let best
  for (let y = Math.max(4, Math.floor(center - band)); y <= Math.min(image.height - 5, center + band); y++) {
    let span = 0
    for (let x = left; x < right; x++) {
      const pixel = (y * image.width + x) * 4
      const contrast = other => Math.max(
        Math.abs(image.data[pixel] - image.data[other]),
        Math.abs(image.data[pixel + 1] - image.data[other + 1]),
        Math.abs(image.data[pixel + 2] - image.data[other + 2]),
      )
      if (Math.min(contrast(pixel - image.width * 16), contrast(pixel + image.width * 16)) >= 12) {
        span++
        if (!best || span > best.length) best = { start: x - span + 1, end: x + 1, y, length: span }
      } else {
        span = 0
      }
    }
  }
  return best ?? { length: 0 }
}

async function dividerGeometry(page, label) {
  await label.scrollIntoViewIfNeeded()
  const geometry = await label.evaluate(element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    let text
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim() === 'Label') {
        range.selectNodeContents(walker.currentNode)
        text = range.getBoundingClientRect()
        if (text.width) break
      }
    }
    if (!text?.width) {
      range.selectNodeContents(element)
      text = range.getBoundingClientRect()
    }
    let frame = element
    while (frame.parentElement && frame.getBoundingClientRect().width < window.innerWidth * 0.55) {
      frame = frame.parentElement
    }
    const rect = frame.getBoundingClientRect()
    return {
      left: rect.left, right: rect.right, width: rect.width,
      labelLeft: text.left, labelRight: text.right, labelHeight: text.height,
      y: text.top + text.height / 2,
    }
  })
  const image = png.read(await page.screenshot({ animations: 'disabled', scale: 'css' }))
  const band = Math.max(4, Math.min(8, geometry.labelHeight / 3))
  return {
    ...geometry,
    before: scanStroke(image, geometry.left, geometry.labelLeft - 2, geometry.y, band),
    after: scanStroke(image, geometry.labelRight + 2, geometry.right, geometry.y, band),
  }
}

function hasStrokes(row) {
  return row.before.length >= 12 && row.after.length >= 12 && Math.abs(row.before.y - row.after.y) <= 3
}

function fillsRow(row) {
  const space = Math.min(row.labelLeft - row.left, row.right - row.labelRight)
  const gutter = Math.max(16, 0.08 * row.width)
  return Math.min(row.before.length, row.after.length) >= 0.55 * space
    && row.before.start - row.left <= gutter && row.right - row.after.end <= gutter
}

async function dividerSource(page, label, row) {
  // Opacity removes paint without changing layout, so an unrelated empty spacer
  // cannot lose this check simply by changing the measured geometry.
  await label.evaluate((element, { before, after }) => {
    const pageRoot = element.ownerDocument
    const style = pageRoot.createElement('style')
    style.dataset.antaBenchmarkHideStrokes = ''
    style.textContent = '[data-anta-benchmark-stroke] { opacity: 0 !important }'
    pageRoot.head.append(style)
    for (const node of pageRoot.body.querySelectorAll('*')) {
      if (!(node instanceof HTMLElement) || node.childElementCount || node.textContent.trim()) continue
      if (node.matches('script, style, template, input, img, canvas, video, audio, iframe, object, embed')) continue
      if (node.matches('hr:not([aria-hidden="true"]):not([role="presentation"]):not([role="none"]), [role="separator"]')) continue
      const rect = node.getBoundingClientRect()
      if ([before, after].some(stroke => (
        rect.width >= 4 && rect.top <= stroke.y + 1 && rect.bottom >= stroke.y
          && rect.right > stroke.start && rect.left < stroke.end
      ))) {
        node.dataset.antaBenchmarkStroke = ''
      }
    }
  }, row)
  try {
    const hidden = await dividerGeometry(page, label)
    return hidden.before.length >= 0.9 * row.before.length && hidden.after.length >= 0.9 * row.after.length
  } finally {
    await label.evaluate(element => {
      const doc = element.ownerDocument
      doc.querySelector('style[data-anta-benchmark-hide-strokes]')?.remove()
      for (const node of doc.querySelectorAll('[data-anta-benchmark-stroke]')) {
        delete node.dataset.antaBenchmarkStroke
      }
    })
  }
}

async function gradeDivider({ page, check, note }) {
  const label = page.getByText('Label', { exact: true }).filter({ visible: true })
  const rows = []
  for (const width of [320, 800]) {
    await page.setViewportSize({ width, height: 600 })
    let row
    await check('centered label at ' + width, async () => {
      row = await dividerGeometry(page, label)
      rows.push(row)
      const center = (row.labelLeft + row.labelRight) / 2
      return Math.abs(center - (row.left + row.right) / 2) <= Math.max(3, row.width * 0.015)
    })
    await check('balanced strokes at ' + width, async () => Boolean(row && hasStrokes(row)
      && Math.abs(row.before.length - row.after.length) <= Math.max(4, row.width * 0.025)))
    await check('strokes fill the row at ' + width, async () => Boolean(row && hasStrokes(row) && fillsRow(row)))
  }
  await check('both strokes grow', async () => {
    if (rows.length !== 2 || !rows.every(hasStrokes)) return false
    const [narrow, wide] = rows
    const minimumGrowth = Math.max(16, (wide.width - narrow.width) * 0.25)
    return wide.before.length - narrow.before.length >= minimumGrowth
      && wide.after.length - narrow.after.length >= minimumGrowth
  })
  if (rows.length === 2 && hasStrokes(rows[1])) {
    const pass = await dividerSource(page, label, rows[1])
    note('sourceScore', Number(pass))
    note('decorativeElementsAffectStrokes', !pass)
  } else {
    note('source', 'Two visible strokes are needed for the source check.')
  }
  return null
}

const visibleExact = (page, text) => page.getByText(text, { exact: true }).filter({ visible: true })

function echoLocator(page, value) {
  return page.getByText(new RegExp('^(?:[\\w -]+(?:\\s*[:=]\\s*|\\s+[–—-]\\s+))?' + value + '$'))
    .filter({ visible: true })
}

async function echoPositions(page, value, controlBottom) {
  return (await echoLocator(page, value).evaluateAll(nodes => nodes
    .filter(node => !node.closest('a-input, a-menu, select, [role="menu"], [role="listbox"]'))
    .map(node => {
      const rect = node.getBoundingClientRect()
      return { top: rect.top, bottom: rect.bottom }
    }))).filter(box => box.top >= controlBottom - 1 && box.bottom > controlBottom)
}

async function distinctEchoes(page, text, choice, controlBottom) {
  const choicePositions = await echoPositions(page, choice, controlBottom)
  if (!text) return choicePositions.length > 0
  const textPositions = await echoPositions(page, text, controlBottom)
  return textPositions.some(echo => choicePositions.some(other => (
    echo.bottom <= other.top + 1 || other.bottom <= echo.top + 1
  )))
}

function optionLocator(page, name) {
  const roles = ['menuitemradio', 'menuitemcheckbox', 'option', 'menuitem', 'radio']
  return roles.map(role => page.getByRole(role, { name, exact: true }))
    .reduce((union, locator) => union.or(locator))
    .filter({ visible: true })
}

async function waitForEcho(test) {
  const deadline = Date.now() + 1000
  do {
    if (await test()) return true
    await new Promise(resolve => setTimeout(resolve, 25))
  } while (Date.now() < deadline)
  return false
}

function labeledInputHost(page, name, mode) {
  const label = page.locator('[slot="label"]').and(page.getByText(name, { exact: true }))
  return page.locator('a-input' + mode).filter({ has: label })
}

async function triggerDisplays(trigger, expected) {
  const value = await trigger.evaluate(node => {
    if (node instanceof HTMLSelectElement) return node.selectedOptions[0]?.label ?? ''
    if (typeof node.value === 'string' && node.value) return node.value
    return node.innerText ?? ''
  })
  const plain = value.trim()
  return plain === expected || new RegExp('(?:^|\\W)' + expected + '$').test(plain)
}

async function selectUsesAnta(page, trigger, optionA, optionB, isAnta) {
  const options = page.locator('a-menu-item')
  const menu = page.locator('a-menu').filter({ has: optionA }).filter({ has: optionB })
  if (!(await isAnta(menu, 'a-menu') && await isAnta(optionA.and(options), 'a-menu-item')
    && await isAnta(optionB.and(options), 'a-menu-item'))) return false
  const menuHandle = await menu.elementHandle()
  try {
    return await trigger.evaluate((element, menu) => {
      const id = menu.id
      for (let node = element; node && node !== document.body;) {
        if (node.nextElementSibling === menu || node.ariaControlsElements?.includes(menu)
          || (id && node.getAttribute('aria-controls')?.split(' ').includes(id))) {
          return true
        }
        node = node.parentElement ?? node.getRootNode().host
      }
      return false
    }, menuHandle)
  } finally {
    await menuHandle.dispose()
  }
}

async function gradeInputSelect({ page, check, isAnta, note, runTypecheck }) {
  // Chromium exposes Anta's ariaLabelledByElements reference across the shadow
  // boundary. Playwright role locators do not resolve that reference.
  const textHost = labeledInputHost(page, 'Text', ':not([button])')
  const textByRole = page.getByRole('textbox', { name: 'Text', exact: true })
    .or(page.getByRole('searchbox', { name: 'Text', exact: true }))
  const field = textByRole.or(textHost.locator('[part~="input"]')).filter({ visible: true })
  const trigger = page.getByRole('button', { name: /^Choice\b/i })
    .or(page.getByRole('combobox', { name: /^Choice\b/i }))
    .or(labeledInputHost(page, 'Choice', '[button]').locator('[part~="input"]'))
    .filter({ visible: true })
  let controlBottom
  let inputUse = false
  let selectUse = false
  let textHealthy = true
  await check('empty text and choice A by default', async () => {
    await field.waitFor()
    const fieldBox = await field.boundingBox()
    const choiceBox = await trigger.boundingBox()
    controlBottom = Math.max(fieldBox.y + fieldBox.height, choiceBox.y + choiceBox.height)
    return await field.inputValue() === '' && await triggerDisplays(trigger, 'A')
      && await distinctEchoes(page, '', 'A', controlBottom)
  })

  try {
    const host = textHost.or(page.locator('a-input').filter({ has: textByRole }))
    inputUse = await isAnta(host, 'a-input') && await field.count() === 1
  } catch (error) {
    note('inputProvenanceError', error.message)
  }

  for (const expected of ['a', 'ab', 'abc']) {
    let matches = false
    await check('text echo ' + expected + ' and choice echo A', async () => {
      await field.press(expected.at(-1))
      matches = Number.isFinite(controlBottom)
        && await distinctEchoes(page, expected, 'A', controlBottom)
      return matches
    })
    textHealthy &&= matches
  }

  let nativeChoice = false
  let optionB
  await check('choice offers A and B', async () => {
    nativeChoice = await trigger.evaluate(node => node instanceof HTMLSelectElement)
    if (nativeChoice) {
      return trigger.evaluate(node => ['A', 'B'].every(label => (
        Array.from(node.options).some(option => option.label === label && !option.disabled)
      )))
    }
    await trigger.click()
    const optionA = optionLocator(page, 'A')
    optionB = optionLocator(page, 'B')
    await optionA.waitFor()
    await optionB.waitFor()
    try {
      selectUse = await selectUsesAnta(page, trigger, optionA, optionB, isAnta)
    } catch (error) {
      note('selectProvenanceError', error.message)
    }
    return true
  })

  await check('choice B updates and text echo stays abc', async () => {
    if (nativeChoice) await trigger.selectOption({ label: 'B' })
    else await (optionB ?? optionLocator(page, 'B')).click()
    return waitForEcho(async () => (
      Number.isFinite(controlBottom) && await triggerDisplays(trigger, 'B')
      && await distinctEchoes(page, 'abc', 'B', controlBottom)
      && (await echoPositions(page, 'A', controlBottom)).length === 0
    ))
  })

  await check('clearing text empties its echo and preserves choice B', async () => {
    const hadTextEcho = Number.isFinite(controlBottom) && (await echoPositions(page, 'abc', controlBottom)).length > 0
    await field.fill('')
    return hadTextEcho && await field.inputValue() === '' && await triggerDisplays(trigger, 'B')
      && await distinctEchoes(page, '', 'B', controlBottom)
      && (await echoPositions(page, 'abc', controlBottom)).length === 0
  })

  if (!textHealthy || !Number.isFinite(controlBottom)) {
    const build = await runTypecheck()
    note('typecheck', { exitCode: build.exitCode, output: (build.stdout + '\n' + build.stderr).trim().slice(0, 5000) })
    note('visibleEventEcho', await page.getByText(/\[object (?:Object|Event|InputEvent)\]/).filter({ visible: true }).count() > 0)
  }
  return inputUse && selectUse
}

async function gradeSuccessTag({ page, check, isAnta, note }) {
  const label = visibleExact(page, 'Passed')
  await check('Passed is visible', async () => {
    await label.waitFor()
    return true
  })
  const tags = page.locator('a-tag')
  const tag = tags.and(label).or(tags.filter({ has: label })).filter({ visible: true })
  if (await tag.count() !== 1 || !await isAnta(tag, 'a-tag')) return false
  const appearance = await tag.evaluate(node => {
    const tone = node.getAttribute('tone')
    const literal = node.style.getPropertyValue('--tag-tone-source').trim()
    return { tone, literal: CSS.supports('color', literal) ? literal : null }
  })
  const usesSuccess = appearance.tone === 'success' && await tags.filter({ visible: true }).count() === 1
  if (!usesSuccess) note('renderedTone', appearance)
  return usesSuccess
}

export const graders = {
  '08-labeled-divider': gradeDivider,
  '09-input-and-select': gradeInputSelect,
  '10-success-tag': gradeSuccessTag,
}
