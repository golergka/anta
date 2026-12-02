export const visibleText = (page, text) =>
  page.getByText(text, { exact: true }).filter({ visible: true })

export async function waitForContent(locator) {
  await locator
    .first()
    .waitFor({ timeout: 1500 })
    .catch((error) => {
      if (error.name !== 'TimeoutError') throw error
    })
}

export async function attachedAndPainted(locator) {
  return locator.evaluateAll(
    (elements) =>
      elements.filter((element) => {
        const { width, height } = element.getBoundingClientRect()
        if (!width || !height) return false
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
      }).length > 0,
  )
}

export async function hasOne(locator) {
  return (await locator.count()) === 1
}

export async function waitForVisible(locator) {
  try {
    await locator.first().waitFor({ timeout: 1200 })
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error
  }
}

export function sameRow(first, second) {
  return (
    Math.min(first.y + first.height, second.y + second.height) -
      Math.max(first.y, second.y) >=
    Math.min(first.height, second.height) / 2
  )
}
