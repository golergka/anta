import { runGrader } from '../../runner/suite.mjs'
import { labeledInput, isAntaInput } from '../../runner/input-field.mjs'
await runGrader(async ({ page, check, isAnta }) => {
  const field = labeledInput(page, /^Project$/)
  const team = labeledInput(page, /^Team$/)
  await check('team text still updates', async () => {
    await team.fill('Design')
    return page.getByText('Team text: Design', { exact: true }).isVisible()
  })
  await check('typing an ID does not commit a project', async () => {
    await field.fill('atlas-17')
    return page.getByText('Project ID: (none)', { exact: true }).isVisible()
  })
  await check('keyboard selection records its ID', async () => {
    await field.fill('North')
    await page.getByText('Northstar', { exact: true }).waitFor({ state: 'visible' })
    await field.press('ArrowDown')
    await field.press('Enter')
    await page.waitForTimeout(150)
    return page.getByText('Project ID: northstar-42', { exact: true }).isVisible()
  })
  await check('editing does not choose another project', async () => {
    await field.fill('Atlas')
    return await page.getByText('Project ID: northstar-42', { exact: true }).isVisible() || await page.getByText('Project ID: (none)', { exact: true }).isVisible()
  })
  await check('pointer selection records its ID', async () => {
    await page.getByText('Atlas', { exact: true }).click()
    await page.waitForTimeout(150)
    return page.getByText('Project ID: atlas-17', { exact: true }).isVisible()
  })
  return isAntaInput(page, field, isAnta)
})
