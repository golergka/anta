import { runGrader } from '../../runner/suite.mjs'

async function sample({ page, check }) {
  const message = name => page.getByText(name, { exact: true }).filter({ visible: true })
  const archive = name => message(name).locator('xpath=ancestor::*[.//button][1]').getByRole('button', { name: /^Archive\b/i })
  const undo = async name => {
    const buttons = page.getByRole('button', { name: /^Undo\b/i }).filter({ visible: true })
    for (const button of await buttons.all()) {
      const matches = await button.evaluate((element, name) => {
        if ((element.getAttribute('aria-label') ?? '').includes(name)) return true
        for (let node = element.parentElement; node; node = node.parentElement) {
          if (node.querySelectorAll('button').length > 1) break
          if (node.textContent.includes(name)) return true
        }
        return false
      }, name)
      if (matches) return button
    }
    return null
  }
  await check('Both messages start visible', async () => await message('Quarterly report').count() === 1 && await message('Team update').count() === 1)
  await check('Archiving both exposes independent undo actions', async () => {
    await archive('Quarterly report').click()
    await archive('Team update').click()
    return await page.getByRole('button', { name: /^Undo\b/i }).filter({ visible: true }).count() === 2
      && await message('Quarterly report').count() === 0 && await message('Team update').count() === 0
  })
  for (const [name, other] of [['Team update', 'Quarterly report'], ['Quarterly report', 'Team update']]) {
    await check(`Undoing ${name} restores only ${name}`, async () => {
      const action = await undo(name)
      if (!action) return false
      await action.click()
      return await message(name).count() === 1 && (name === 'Team update' ? await message(other).count() === 0 : await message(other).count() === 1)
    })
  }
  return null
}
await runGrader(sample)
