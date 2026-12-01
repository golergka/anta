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
      if (walker.currentNode.textContent.trim() === 'Today') {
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
  const label = page.getByText('Today', { exact: true }).filter({ visible: true })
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

async function gradeSearch({ page, check, isAnta, note }) {
  const name = { name: /^search$/i }
  const namedField = page.getByRole('searchbox', name).or(page.getByRole('textbox', name))
  // Playwright does not resolve Anta's cross-shadow label reference in all versions.
  const label = page.locator('[slot="label"]').and(page.getByText(/^search$/i))
  const labeledHost = page.locator('a-input').filter({ has: label })
  const field = namedField.or(labeledHost.locator('[part~="input"]'))
    .or(page.getByPlaceholder(/^search$/i).and(page.locator('input, textarea'))).filter({ visible: true })
  const values = {}
  async function matches(step, expected) {
    // Allow the controlled value to settle after React handles the input event.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    values[step] = await field.inputValue()
    return values[step] === expected
  }
  await check('empty search field', async () => matches('initial', ''))
  await check('typing keeps the query', async () => {
    await field.pressSequentially('hello')
    return matches('typed', 'hello')
  })
  await check('replacing the query keeps the replacement', async () => {
    await field.fill('design')
    return matches('replaced', 'design')
  })
  await check('clearing empties the field', async () => {
    await field.fill('')
    return matches('cleared', '')
  })
  note('fieldValues', values)
  note('eventInField', Object.values(values).some(value => /\[object (?:InputEvent|Event)\]/.test(value)))
  if (await field.count() !== 1) return false
  const editable = await field.elementHandle()
  try {
    for (const host of await page.locator('a-input').all()) {
      const ownsField = await host.evaluate((node, control) => control.getRootNode().host === node, editable)
      if (ownsField) return await isAnta(host, 'a-input')
    }
    return false
  } finally {
    await editable.dispose()
  }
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
  const usesSuccess = appearance.tone === 'success'
  if (!usesSuccess) note('renderedTone', appearance)
  return usesSuccess
}

export const graders = {
  '08-labeled-divider': gradeDivider,
  '09-input-and-select': gradeSearch,
  '10-success-tag': gradeSuccessTag,
}
