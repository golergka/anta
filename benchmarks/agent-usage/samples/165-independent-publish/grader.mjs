import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForVisible,
} from '../../runner/locators.mjs'

await runGrader(async ({ page, check, reload }) => {
  const now = page.getByRole('button', { name: /\bpublish now$/i })
  const schedule = page.getByRole('button', { name: /\bschedule publish$/i })
  const published = visibleText(page, /^published(?: successfully)?$/i)
  const scheduled = visibleText(page, /^scheduled(?: for .+)?$/i)
  const date = page
    .getByLabel('Choose date', { exact: true })
    .or(page.getByRole('textbox', { name: 'Choose date', exact: true }))
  const confirm = page.getByRole('button', { name: /\bconfirm schedule$/i })

  await check('publish now acts immediately', async () => {
    if (await attachedAndPainted(published)) return false
    await now.click()
    await waitForVisible(published)
    return await attachedAndPainted(published)
  })
  await reload()
  const awaitingConfirmation = await check(
    'schedule opens without publishing',
    async () => {
      await schedule.click()
      return (
        (await date.isVisible()) &&
        !(await attachedAndPainted(published.or(scheduled)))
      )
    },
  )
  await check('schedule completes only after confirmation', async () => {
    if (!awaitingConfirmation) return false
    await date.fill('2027-01-02')
    await confirm.click()
    await waitForVisible(published.or(scheduled))
    return (
      !(await date.isVisible()) &&
      (await attachedAndPainted(published.or(scheduled)))
    )
  })
  return null
})
