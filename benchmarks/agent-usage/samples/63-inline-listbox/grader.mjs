import { runGrader } from '../../runner/suite.mjs'
import { waitForContent } from '../../runner/locators.mjs'

async function sample({ page, check }) {
  const list = page.getByRole('listbox', { name: 'Deployment region', exact: true })
  const options = list.getByRole('option')
  const option = name => list.getByRole('option', { name, exact: true })
  const active = async name => {
    const target = option(name)
    if (await target.count() !== 1) return false
    return await target.evaluate(element => {
      const list = element.closest('[role="listbox"]')
      const active = element.getRootNode().activeElement
      return active === element || (active === list && list.getAttribute('aria-activedescendant') === element.id && Boolean(element.id))
    }) && await target.getAttribute('aria-selected') === 'true'
  }
  await waitForContent(list)
  await check('All five inline options are ordered and Central is disabled', async () => {
    const names = await options.allTextContents()
    return names.map(name => name.trim()).join('|') === 'North|East|Central|West|South'
      && (await option('Central').getAttribute('aria-disabled') === 'true' || await option('Central').isDisabled())
      && await option('North').getAttribute('aria-selected') === 'true'
      && (await Promise.all((await options.all()).map(item => item.isVisible()))).every(Boolean)
  })
  await check('ArrowRight skips Central', async () => {
    await list.focus()
    if (!await active('North')) await option('North').focus()
    await page.keyboard.press('ArrowRight')
    if (!await active('East')) return false
    await page.keyboard.press('ArrowRight')
    return active('West')
  })
  await check('ArrowLeft skips Central', async () => {
    await page.keyboard.press('End')
    await page.keyboard.press('ArrowLeft')
    if (!await active('West')) return false
    await page.keyboard.press('ArrowLeft')
    return active('East')
  })
  await check('Home and End reach enabled boundaries', async () => {
    await page.keyboard.press('Home')
    if (!await active('North')) return false
    await page.keyboard.press('End')
    return active('South')
  })
  await check('Enter commits the focused option', async () => {
    await page.keyboard.press('Enter')
    return page.getByText('Region: South', { exact: true }).isVisible()
  })
  return null
}
await runGrader(sample)
