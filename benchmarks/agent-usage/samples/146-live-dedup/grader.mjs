import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const activity = text => page.getByText(text, { exact: true }).filter({ visible: true })
  const selected = locator => locator.evaluate(element => {
    const item = element.closest('[aria-pressed], [aria-selected], [aria-checked]') ?? element
    return ['aria-pressed', 'aria-selected', 'aria-checked'].some(attribute => item.getAttribute(attribute) === 'true')
  })
  await check('B starts selected', async () => selected(activity('Tests passed')))
  await check('The batch keeps one of each activity in order and preserves selected B', async () => {
    await page.getByRole('button', { name: 'Load updates' }).click()
    const a = activity('Build started'), b = activity('Tests passed'), c = activity('Deploy queued')
    if (await a.count() !== 1 || await b.count() !== 1 || await c.count() !== 1 || !await selected(b)) return false
    return a.evaluate((element, [bText, cText]) => {
      const all = [...document.querySelectorAll('*')]
      const find = text => all.find(node => node.textContent?.trim() === text && ![...node.children].some(child => child.textContent?.trim() === text))
      const bNode = find(bText), cNode = find(cText)
      return !!bNode && !!cNode && !!(element.compareDocumentPosition(bNode) & Node.DOCUMENT_POSITION_FOLLOWING)
        && !!(bNode.compareDocumentPosition(cNode) & Node.DOCUMENT_POSITION_FOLLOWING)
    }, ['Tests passed', 'Deploy queued'])
  })
  return null
})
