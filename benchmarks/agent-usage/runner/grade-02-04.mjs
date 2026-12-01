function text(page, label) {
  return page.getByText(label, { exact: true }).filter({ visible: true })
}

async function waitForContent(locator) {
  await locator.first().waitFor({ timeout: 1500 }).catch(error => {
    if (error.name !== 'TimeoutError') throw error
  })
}

async function attachedAndPainted(locator) {
  return locator.evaluateAll(elements => elements.filter(element => {
    const { width, height } = element.getBoundingClientRect()
    if (!width || !height) return false
    for (let node = element; node; node = node.parentElement ?? node.getRootNode().host) {
      const style = getComputedStyle(node)
      if (style.visibility !== 'visible' || Number(style.opacity) === 0) return false
    }
    return true
  }).length > 0)
}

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
  const notice = text(page, 'Example notice')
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

function findInitials(waitForInitials) {
  const normalize = value => (value ?? '').trim().replace(/\s+/g, '')
  const textContent = node => normalize(node instanceof HTMLElement ? node.innerText : node.textContent)
  const painted = element => {
    const candidate = element.getBoundingClientRect()
    if (!candidate.width || !candidate.height) return false
    for (let node = element; node; node = node.parentElement ?? node.getRootNode().host) {
      const style = getComputedStyle(node)
      if (style.visibility !== 'visible' || Number(style.opacity) === 0) return false
    }
    return true
  }

  const roots = [document]
  const initials = []
  for (const root of roots) {
    for (const node of root.querySelectorAll('*')) {
      if (node.shadowRoot) roots.push(node.shadowRoot)
      if (node.matches('title, desc, script, style, template') || !painted(node)) continue
      if (node.matches('svg text, svg tspan')) {
        const style = getComputedStyle(node)
        const fill = style.fill !== 'none' && Number(style.fillOpacity) !== 0
        const stroke = style.stroke !== 'none' && Number(style.strokeOpacity) !== 0
        if (!fill && !stroke) continue
      }
      const exactText = textContent(node) === 'JD'
        && !Array.from(node.children).some(child => textContent(child) === 'JD' && painted(child))
      if (exactText) {
        const range = new Range()
        range.selectNodeContents(node)
        const rect = range.getBoundingClientRect()
        if (rect.width && rect.height) initials.push({ node, rect })
      }
      if (['::before', '::after'].some(pseudo => {
        const style = getComputedStyle(node, pseudo)
        return /^["']JD["']$/.test(style.content) && style.display !== 'none'
          && style.visibility === 'visible' && Number(style.opacity) > 0
      })) initials.push({ node, rect: node.getBoundingClientRect() })
    }
  }

  const maxSize = 48
  const frames = new Set()
  for (const { node, rect } of initials) {
    for (let current = node; current; current = current.parentElement ?? current.getRootNode().host) {
      const frame = current.getBoundingClientRect()
      if (Math.max(frame.width, frame.height) > maxSize + 1) continue
      if (!frame.width || Math.abs(frame.width - frame.height) > 2) continue
      if (rect.left < frame.left - 2 || rect.right > frame.right + 2
        || rect.top < frame.top - 2 || rect.bottom > frame.bottom + 2) continue
      const style = getComputedStyle(current)
      const diameter = Math.min(frame.width, frame.height)
      const roundCorners = [style.borderTopLeftRadius, style.borderTopRightRadius,
        style.borderBottomLeftRadius, style.borderBottomRightRadius].every(radius => (
        radius.split(/\s+/).every(part => parseFloat(part) >= (part.endsWith('%') ? 49 : diameter / 2 - 1))
      ))
      const svgCircle = current.matches('svg') && Array.from(current.querySelectorAll('circle')).some(circle => {
        const background = circle.getBoundingClientRect()
        return painted(circle) && getComputedStyle(circle).fill !== 'none'
          && Math.abs(background.width - frame.width) <= 2
          && Math.abs(background.height - frame.height) <= 2
      })
      if (roundCorners || /^circle\(/.test(style.clipPath) || svgCircle) {
        frames.add(current)
        break
      }
    }
  }
  if (waitForInitials && !initials.length) return null
  return { initials: initials.length > 0, circularFrame: frames.size === 1 }
}

async function initialsAvatar({ page, check, isAnta }) {
  const appearance = await page.waitForFunction(findInitials, true, { timeout: 1500 })
    .then(handle => handle.jsonValue())
    .catch(error => {
      if (error.name !== 'TimeoutError') throw error
      return { initials: false, circularFrame: false }
    })
  await check('JD is visible', async () => appearance.initials)
  await check('JD is inside one small circle', async () => appearance.circularFrame)

  const avatars = page.locator('a-avatar[name="Jamie Doe"]').filter({ visible: true })
  for (const avatar of await avatars.all()) {
    if (!await isAnta(avatar, 'a-avatar')) continue
    const generated = avatar.locator('svg[part~="frame"] text').filter({ hasText: /^JD$/ })
    const inOwnFrame = await avatar.evaluate(element => (
      element.shadowRoot?.querySelector('svg[part~="frame"] text')?.textContent === 'JD'
    ))
    if (inOwnFrame && await attachedAndPainted(generated)) return true
  }
  return false
}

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

async function cardRegions({ page, check, isAnta }) {
  const labels = ['Title', 'Subtitle', 'Body']
  const visible = labels.map(label => text(page, label))
  await Promise.all(visible.map(waitForContent))
  for (const [index, label] of labels.entries()) {
    await check(`${label} is visible`, () => attachedAndPainted(visible[index]))
  }
  await check('Title, Subtitle, and Body appear in order', async () => {
    if (!(await Promise.all(visible.map(attachedAndPainted))).every(Boolean)) return false
    const [title, subtitle, body] = await Promise.all(visible.map((locator, index) => textBounds(locator, labels[index])))
    return title.bottom <= subtitle.top + 2 && subtitle.bottom <= body.top + 2
  })

  const cards = page.locator('a-card').filter({ has: visible[0] }).filter({ has: visible[1] }).filter({ visible: true })
  for (const card of await cards.all()) {
    if (!await isAnta(card, 'a-card')) continue
    const groups = card.locator('a-card-header > a-card-title', { has: visible[0] }).filter({ has: visible[1] })
    for (const group of await groups.all()) {
      const title = group.getByText('Title', { exact: true }).filter({ visible: true }).first()
      const subtitle = group.getByText('Subtitle', { exact: true }).filter({ visible: true }).first()
      if (!await attachedAndPainted(title) || !await attachedAndPainted(subtitle)) continue
      const subtitleElement = await subtitle.elementHandle()
      try {
        const separate = await title.evaluate((titleElement, subtitleElement) => {
          const region = titleElement.closest('a-card-title')
          if (region !== subtitleElement.closest('a-card-title')) return false
          const card = region.closest('a-card')
          if (region.closest('a-card-body') || region.parentElement.closest('a-card') !== card) return false
          const branch = element => {
            while (element !== region && element.parentElement !== region) element = element.parentElement
            return element
          }
          return branch(titleElement) !== branch(subtitleElement)
        }, subtitleElement)
        if (separate) return true
      } finally {
        await subtitleElement.dispose()
      }
    }
  }
  return false
}

export const graders = {
  '02-dismissible-notice': dismissibleNotice,
  '03-initials-avatar': initialsAvatar,
  '04-card-regions': cardRegions,
}
