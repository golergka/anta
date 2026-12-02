import { runGrader } from '../../runner/suite.mjs'
import { selectionField } from '../../runner/select-field.mjs'
import { visibleText, waitForVisible } from '../../runner/locators.mjs'

await runGrader(async ({ page, check }) => {
  const country = selectionField(page, 'Country')
  const state = selectionField(page, 'State')
  await check('switching to Canada clears California', async () => {
    const initialState = await country.shows('US') && await state.shows('California')
    await country.choose('Canada')
    return initialState && await country.shows('Canada') && !await state.shows('California')
      && !await state.offers('California')
  })
  await check('Ontario updates the summary', async () => {
    await state.choose('Ontario')
    const summary = visibleText(page, 'Canada / Ontario')
    await waitForVisible(summary)
    return await summary.isVisible()
  })
  return null
})
