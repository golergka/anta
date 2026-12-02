import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check }) => {
  const command = name => page.getByText(name, { exact: true }).filter({ visible: true }).first()
  const list = page.getByRole('listbox').or(page.getByRole('list')).filter({ has: command('Deploy') }).first()
  const focused = async name => command(name).evaluate(element => {
    const active = document.activeElement
    return active === element || element.contains(active) ||
      (active?.getAttribute('aria-activedescendant') &&
        document.getElementById(active.getAttribute('aria-activedescendant')) === element)
  })
  await check('Repeated d cycles Deploy then Delete then Deploy', async () => {
    await list.focus()
    for (const name of ['Deploy', 'Delete', 'Deploy']) {
      await page.keyboard.press('d')
      if (!await focused(name)) return false
    }
    return true
  })
  await check('Repeated b cycles Build then Browse', async () => {
    for (const name of ['Build', 'Browse']) {
      await page.keyboard.press('b')
      if (!await focused(name)) return false
    }
    return true
  })
  return null
})
