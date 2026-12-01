import { runGrader } from '../../runner/suite.mjs'
import { visibleText } from '../../runner/locators.mjs'

async function gradeSuccessTag({ page, check, isAnta, note }) {
  const label = visibleText(page, 'Passed')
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

await runGrader(gradeSuccessTag)
