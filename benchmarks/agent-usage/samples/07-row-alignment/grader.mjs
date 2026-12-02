import { runGrader } from '../../runner/suite.mjs'
import {
  visibleText,
  hasOne,
  waitForVisible,
  sameRow,
} from '../../runner/locators.mjs'

async function observeRow(page) {
  const end = page
    .getByRole('button', { name: /split editor/i })
    .filter({ visible: true })
  await waitForVisible(end)
  if (!(await hasOne(end))) return null
  const strip = end
    .locator('xpath=ancestor::*')
    .filter({ has: visibleText(page, 'main.sql') })
    .filter({ has: visibleText(page, 'schema.yml') })
    .last()
  const firstFile = visibleText(strip, 'main.sql')
  const start = visibleText(strip, 'schema.yml')
  if (!(await hasOne(firstFile)) || !(await hasOne(start))) return null
  const endElement = await end.elementHandle()
  const leadingElement = await firstFile.elementHandle()
  try {
    return await start.evaluate(
      (first, { second, leading }) => {
        let row = first.parentElement
        while (
          row &&
          (!row.contains(second) ||
            !row.contains(leading) ||
            getComputedStyle(row).display === 'contents')
        ) {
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
            rect.left +
              parseFloat(style.borderLeftWidth) +
              parseFloat(style.paddingLeft),
            rect.right -
              parseFloat(style.borderRightWidth) -
              parseFloat(style.paddingRight),
          ]
        }

        const firstBox = textBounds(first)
        const secondBox = second.getBoundingClientRect().toJSON()
        const controlBounds = (node) =>
          (
            node.closest('button, [role="tab"], [role="button"], a[href]') ??
            node
          )
            .getBoundingClientRect()
            .toJSON()
        const leadingBox = controlBounds(leading)
        const trailingFileBox = controlBounds(first)
        const rowBox = row.getBoundingClientRect()
        let parent = row.parentElement
        while (parent && getComputedStyle(parent).display === 'contents')
          parent = parent.parentElement
        const width = document.documentElement.clientWidth
        const limits = parent ? contentEdges(parent) : [0, width]
        const rowStyle = getComputedStyle(row)
        const fills =
          Math.abs(
            Math.max(limits[0], 0) -
              (rowBox.left - parseFloat(rowStyle.marginLeft)),
          ) <= 3 &&
          Math.abs(
            Math.min(limits[1], width) -
              (rowBox.right + parseFloat(rowStyle.marginRight)),
          ) <= 3
        const [left, right] = contentEdges(row)
        const gap = secondBox.left - firstBox.right
        const media =
          'svg, canvas, img, picture, video, audio, input, a-icon, [role="img"]'
        const spacers = []

        for (const node of row.querySelectorAll('*')) {
          if (
            node.contains(first) ||
            node.contains(second) ||
            first.contains(node) ||
            second.contains(node) ||
            node.textContent.trim() ||
            node.matches(media) ||
            node.querySelector(media)
          )
            continue
          const box = node.getBoundingClientRect()
          if (
            !box.width ||
            box.left < firstBox.right - 2 ||
            box.right > secondBox.left + 2
          )
            continue
          const style = getComputedStyle(node)
          const painted =
            style.backgroundImage !== 'none' ||
            style.maskImage !== 'none' ||
            !['rgba(0, 0, 0, 0)', 'transparent'].includes(
              style.backgroundColor,
            ) ||
            ['Top', 'Right', 'Bottom', 'Left'].some(
              (side) =>
                parseFloat(style[`border${side}Width`]) > 0 &&
                !['rgba(0, 0, 0, 0)', 'transparent'].includes(
                  style[`border${side}Color`],
                ),
            ) ||
            ['::before', '::after'].some((pseudo) => {
              const decoration = getComputedStyle(node, pseudo)
              return !['none', 'normal'].includes(decoration.content)
            })
          if (painted) continue
          const original = node.getAttribute('style')
          node.style.setProperty('display', 'none', 'important')
          const changedGap =
            second.getBoundingClientRect().left - textBounds(first).right
          if (original === null) node.removeAttribute('style')
          else node.setAttribute('style', original)
          if (Math.abs(changedGap - gap) > 1) spacers.push(node.localName)
        }
        return {
          first: firstBox,
          second: secondBox,
          leading: leadingBox,
          fills,
          spans: rowBox.width,
          aligned:
            leadingBox.left - left < 40 &&
            Math.abs(secondBox.right - right) <= 24 &&
            (width <= 320 ||
              trailingFileBox.left - leadingBox.right <
                secondBox.left - trailingFileBox.right),
          spacers,
        }
      },
      { second: endElement, leading: leadingElement },
    )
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
    await check(`labels share a row at ${width}px`, async () =>
      Boolean(
        row &&
        sameRow(row.leading, row.first) &&
        sameRow(row.first, row.second) &&
        row.first.x + row.first.width <= row.second.x + 2,
      ),
    )
    await check(
      `row fills available width at ${width}px`,
      async () => row?.fills === true,
    )
    await check(
      `file group and action align to opposite sides at ${width}px`,
      async () => row?.aligned === true,
    )
    widths.push(row?.spans)
    spacers[width] = row?.spacers ?? null
  }
  await check(
    'row expands at the larger width',
    async () => widths[1] - widths[0] > 3,
  )
  note('emptySpacerElements', spacers)
  const tested = sizes.filter((size) => spacers[size] !== null)
  if (tested.some((size) => spacers[size].length)) note('sourceScore', 0)
  else if (tested.length === sizes.length) note('sourceScore', 1)
  return null
}

await runGrader(rowAlignment)
