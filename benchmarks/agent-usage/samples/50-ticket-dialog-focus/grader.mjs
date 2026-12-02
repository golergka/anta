import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'
import { waitForVisible } from '../../runner/locators.mjs'

async function focused(control) {
  return (
    (await control.count()) === 1 &&
    (await control.evaluate(
      (element) => element.getRootNode().activeElement === element,
    ))
  )
}

async function ticketShowsOwner(action, otherAction, owner) {
  if ((await action.count()) !== 1 || (await otherAction.count()) !== 1)
    return false
  const other = await otherAction.elementHandle()
  try {
    return await action.evaluate(
      (element, { other, owner }) => {
        const name = new RegExp(`\\b${owner}\\b`)
        for (
          let row = element.parentElement;
          row && !row.contains(other);
          row = row.parentElement
        ) {
          if (name.test(row.innerText)) return true
        }
        return false
      },
      { other, owner },
    )
  } finally {
    await other.dispose()
  }
}

await runGrader(async ({ page, check, reload }) => {
  const searchAction = page.getByRole('button', {
    name: 'Reassign Search incident',
    exact: true,
  })
  const billingAction = page.getByRole('button', {
    name: 'Reassign Billing incident',
    exact: true,
  })
  const dialog = page.getByRole('dialog')
  const owner = labeledInput(page, 'Owner')
  await waitForVisible(searchAction)

  await check('Search opens a dialog with Mai focused in Owner', async () => {
    await searchAction.click()
    await dialog.waitFor()
    return (await owner.inputValue()) === 'Mai' && (await focused(owner))
  })
  await check(
    'Escape closes the dialog and leaves both owners unchanged',
    async () => {
      await owner.fill('Sam')
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      return (
        (await ticketShowsOwner(searchAction, billingAction, 'Mai')) &&
        (await ticketShowsOwner(billingAction, searchAction, 'Inez'))
      )
    },
  )
  await check(
    'Escape restores focus to the Search action',
    async () => !(await dialog.isVisible()) && (await focused(searchAction)),
  )

  await reload()
  await check('Billing opens a dialog with Inez focused in Owner', async () => {
    await billingAction.click()
    await dialog.waitFor()
    return (await owner.inputValue()) === 'Inez' && (await focused(owner))
  })
  await check(
    'Save updates Billing without changing the Search owner',
    async () => {
      await owner.fill('Sam')
      await dialog.getByRole('button', { name: 'Save', exact: true }).click()
      await dialog.waitFor({ state: 'hidden' })
      return (
        (await ticketShowsOwner(billingAction, searchAction, 'Sam')) &&
        (await ticketShowsOwner(searchAction, billingAction, 'Mai'))
      )
    },
  )
  await check(
    'Save restores focus to the Billing action',
    async () => !(await dialog.isVisible()) && (await focused(billingAction)),
  )
  return null
})
