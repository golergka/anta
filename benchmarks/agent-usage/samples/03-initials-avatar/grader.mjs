import { TimeoutError } from '../../runner/browser.mjs'
import { runGrader } from '../../runner/suite.mjs'
import { visibleText, attachedAndPainted } from '../../runner/locators.mjs'

function findInitials(waitForInitials) {
  const normalize = (value) => (value ?? '').trim().replace(/\s+/g, '')
  const textContent = (node) =>
    normalize(node instanceof HTMLElement ? node.innerText : node.textContent)
  const painted = (element) => {
    const candidate = element.getBoundingClientRect()
    if (!candidate.width || !candidate.height) return false
    for (
      let node = element;
      node;
      node = node.parentElement ?? node.getRootNode().host
    ) {
      const style = getComputedStyle(node)
      if (style.visibility !== 'visible' || Number(style.opacity) === 0)
        return false
    }
    return true
  }

  const roots = [document]
  const initials = []
  for (const root of roots) {
    for (const node of root.querySelectorAll('*')) {
      if (node.shadowRoot) roots.push(node.shadowRoot)
      if (
        node.matches('title, desc, script, style, template') ||
        !painted(node)
      )
        continue
      if (node.matches('svg text, svg tspan')) {
        const style = getComputedStyle(node)
        const fill = style.fill !== 'none' && Number(style.fillOpacity) !== 0
        const stroke =
          style.stroke !== 'none' && Number(style.strokeOpacity) !== 0
        if (!fill && !stroke) continue
      }
      const exactText =
        textContent(node) === 'JD' &&
        !Array.from(node.children).some(
          (child) => textContent(child) === 'JD' && painted(child),
        )
      if (exactText) {
        const range = new Range()
        range.selectNodeContents(node)
        const rect = range.getBoundingClientRect()
        if (rect.width && rect.height) initials.push({ node, rect })
      }
      if (
        ['::before', '::after'].some((pseudo) => {
          const style = getComputedStyle(node, pseudo)
          return (
            /^["']JD["']$/.test(style.content) &&
            style.display !== 'none' &&
            style.visibility === 'visible' &&
            Number(style.opacity) > 0
          )
        })
      )
        initials.push({ node, rect: node.getBoundingClientRect() })
    }
  }

  const maxSize = 48
  const frames = new Set()
  for (const { node, rect } of initials) {
    for (
      let current = node;
      current;
      current = current.parentElement ?? current.getRootNode().host
    ) {
      const frame = current.getBoundingClientRect()
      if (Math.max(frame.width, frame.height) > maxSize + 1) continue
      if (!frame.width || Math.abs(frame.width - frame.height) > 2) continue
      if (
        rect.left < frame.left - 2 ||
        rect.right > frame.right + 2 ||
        rect.top < frame.top - 2 ||
        rect.bottom > frame.bottom + 2
      )
        continue
      const style = getComputedStyle(current)
      const diameter = Math.min(frame.width, frame.height)
      const roundCorners = [
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomLeftRadius,
        style.borderBottomRightRadius,
      ].every((radius) =>
        radius
          .split(/\s+/)
          .every(
            (part) =>
              parseFloat(part) >= (part.endsWith('%') ? 49 : diameter / 2 - 1),
          ),
      )
      const svgCircle =
        current.matches('svg') &&
        Array.from(current.querySelectorAll('circle')).some((circle) => {
          const background = circle.getBoundingClientRect()
          return (
            painted(circle) &&
            getComputedStyle(circle).fill !== 'none' &&
            Math.abs(background.width - frame.width) <= 2 &&
            Math.abs(background.height - frame.height) <= 2
          )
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

async function initialsAvatar({
  page,
  check,
  isAnta,
  requireUse,
  requireAnta,
}) {
  const appearance = await page
    .waitForFunction(findInitials, true, { timeout: 1500 })
    .then((handle) => handle.jsonValue())
    .catch((error) => {
      if (!(error instanceof TimeoutError)) throw error
      return { initials: false, circularFrame: false }
    })
  await check('JD is visible', async () => appearance.initials)
  await check(
    'JD is inside one small circle',
    async () => appearance.circularFrame,
  )

  const avatars = page
    .locator('a-avatar[name="Jamie Doe"]')
    .filter({ visible: true })
  let installed = false
  let generatedInitials = false
  const candidates = await avatars.all()
  for (const avatar of candidates) {
    if (!(await isAnta(avatar, 'a-avatar'))) continue
    installed = true
    const generated = avatar
      .locator('svg[part~="frame"] text')
      .filter({ hasText: /^JD$/ })
    const inOwnFrame = await avatar.evaluate(
      (element) =>
        element.shadowRoot?.querySelector('svg[part~="frame"] text')
          ?.textContent === 'JD',
    )
    if (inOwnFrame && (await attachedAndPainted(generated)))
      generatedInitials = true
  }
  const implementation =
    !candidates.length || installed
      ? true
      : candidates.length === 1
        ? await requireAnta(candidates[0], 'a-avatar', 'Anta Jamie Doe avatar')
        : await requireUse(
            `None of the ${candidates.length} Jamie Doe avatars uses the installed Anta implementation.`,
            () => false,
          )
  const checks = await Promise.all([
    requireUse(
      'Expected a visible Anta Avatar with name="Jamie Doe".',
      () => candidates.length > 0,
    ),
    implementation,
    requireUse(
      'The Anta avatar must generate visible JD initials inside its own frame.',
      () => !installed || generatedInitials,
    ),
  ])
  return checks.every(Boolean)
}

await runGrader(initialsAvatar)
