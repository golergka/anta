import { runGrader } from '../../runner/suite.mjs'
import { waitForContent } from '../../runner/locators.mjs'

const fileContents = { 'main.sql': 'SELECT 1;', 'schema.yml': 'version: 1' }
const outsideSidebar = ':not(:is(aside, [role="complementary"]) *)'

function fileControl(page, file) {
  // Match filenames even when an icon or a nested close control contributes to the name.
  const name = new RegExp('^' + file.replace('.', '\\.'), 'i')
  return page
    .getByRole('tab', { name })
    .or(page.getByRole('button', { name }))
    .or(
      page
        .getByText(file, { exact: true })
        .locator(
          'xpath=ancestor-or-self::*[self::button or @role="tab" or @role="button"][1]',
        ),
    )
    .and(page.locator(outsideSidebar))
    .filter({ visible: true })
    .first()
}

function closeControl(page, file) {
  const name = new RegExp(
    '(?:close|dismiss|remove).*' +
      file.replace('.', '\\.') +
      '|' +
      file.replace('.', '\\.') +
      '.*(?:close|dismiss|remove)',
    'i',
  )
  const named = page.getByRole('button', { name })
  // Some editors label the button simply “Close”, next to its filename.
  const adjacent = fileControl(page, file)
    .locator('xpath=..')
    .getByRole('button', { name: /^(?:close|dismiss|remove|×|✕|x)$/i })
  return named
    .or(adjacent)
    .and(page.locator(outsideSidebar))
    .filter({ visible: true })
    .first()
}

async function showsFile(page, file) {
  const other = Object.keys(fileContents).find((key) => key !== file)
  try {
    await page.waitForFunction(
      ({ expected, unexpected }) => {
        const normalize = (raw) => raw.replace(/\s+/g, ' ').trim()
        const values = [
          normalize(document.body.innerText),
          ...[...document.querySelectorAll('textarea, input')]
            .filter((node) => node.checkVisibility())
            .map((node) => normalize(node.value)),
        ]
        return (
          values.some((value) => value.includes(expected)) &&
          !values.some((value) => value.includes(unexpected))
        )
      },
      { expected: fileContents[file], unexpected: fileContents[other] },
      { timeout: 1500 },
    )
    return true
  } catch (error) {
    if (error.name !== 'TimeoutError') throw error
    return false
  }
}

async function closableTabs({ page, check, reload, note }) {
  const [first, second] = Object.keys(fileContents)
  await waitForContent(fileControl(page, first))
  await check('initial file content', () => showsFile(page, first))
  await check('pointer selects second file', async () => {
    await fileControl(page, second).click()
    return showsFile(page, second)
  })
  for (const [key, from, to] of [
    ['ArrowRight', first, second],
    ['ArrowLeft', second, first],
  ]) {
    await reload()
    const start = fileControl(page, from)
    const target = fileControl(page, to)
    await check(key + ' navigates to neighboring file', async () => {
      await start.focus()
      if (!(await showsFile(page, from))) await page.keyboard.press('Enter')
      await page.keyboard.press(key)
      const focused = await target.evaluate((node) => {
        const active = node.getRootNode().activeElement
        return (
          active === node ||
          node.contains(active) ||
          active?.ariaActiveDescendantElement === node
        )
      })
      if (!focused) return false
      // Both automatic activation and the standard manual-activation tab pattern work.
      if (!(await showsFile(page, to))) await page.keyboard.press('Enter')
      return showsFile(page, to)
    })
  }
  for (const file of [first, second]) {
    await reload()
    const other = file === first ? second : first
    await check('close ' + file + ' keeps the other file open', async () => {
      const close = closeControl(page, file)
      if (!(await close.isVisible())) await fileControl(page, file).hover()
      await close.click()
      return (
        !(await fileControl(page, file).count()) &&
        (await showsFile(page, other))
      )
    })
  }
  note('tabRolesAfterClose', await page.getByRole('tab').count())
  return null
}

await runGrader({
  behavior: closableTabs,
  use: async ({ page, requireAnta }) =>
    requireAnta(page.locator('a-tabs'), 'a-tabs', 'Anta document tabs'),
})
