import { runGrader } from '../../runner/suite.mjs'
import {
  attachedAndPainted,
  visibleText,
  waitForContent,
  waitForVisible,
} from '../../runner/locators.mjs'

const folderName =
  /^(?:(?:expand|collapse|open|close) )?Queries(?: folder)?(?: (?:\(\d+(?: files?)?\)|\d+(?: files?)?))?$/i
const files = [
  ['README.md', 'Analytics workspace'],
  ['revenue.sql', 'Monthly revenue query'],
  ['customers.sql', 'Active customers query'],
]

async function expanded(folder) {
  if ((await folder.count()) !== 1) return null
  return folder.evaluate((element) => {
    if (element.matches('details > summary:first-of-type'))
      return element.parentElement.open
    const state = element.getAttribute('aria-expanded')
    return state === null ? null : state === 'true'
  })
}

async function fileAvailable(file) {
  return file.evaluateAll((elements) =>
    elements.some((element) => {
      if (
        !element.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        })
      )
        return false
      for (
        let node = element;
        node;
        node =
          node.assignedSlot ?? node.parentElement ?? node.getRootNode().host
      ) {
        if (node.inert || node.matches('details:not([open])')) return false
      }
      return true
    }),
  )
}

async function folderDisclosure({ page, check, requireUse, requireAnta }) {
  const folder = page
    .getByRole('button', { name: folderName })
    .or(page.getByRole('treeitem', { name: folderName }))
    .or(
      page
        .locator('details > summary:first-of-type')
        .filter({ hasText: folderName }),
    )
    .filter({ visible: true })
  const fileControls = files.map(([name]) =>
    page
      .getByRole('button', { name, exact: true })
      .or(page.getByRole('link', { name, exact: true }))
      .or(page.getByRole('treeitem', { name, exact: true }))
      .filter({ visible: true }),
  )
  const [readme, revenue, customers] = fileControls
  const folderFilesShown = async () =>
    (await fileAvailable(revenue)) && (await fileAvailable(customers))
  const folderFilesHidden = async () =>
    !(await fileAvailable(revenue)) && !(await fileAvailable(customers))

  await waitForContent(folder)
  const nativeAnta = await folder.evaluateAll((elements) =>
    elements.some(
      (element) =>
        element.matches('details[data-anta] > summary:first-of-type') &&
        getComputedStyle(element.parentElement)
          .getPropertyValue('--native-expander-gutter')
          .trim() !== '',
    ),
  )
  const componentTrigger = await folder.evaluateAll((elements) =>
    elements.some((element) =>
      element.getRootNode().host?.matches('a-expander'),
    ),
  )
  const expander = page
    .locator('a-expander')
    .filter({
      has: page
        .locator('a-expander-summary, a-expander-title')
        .filter({ hasText: 'Queries' }),
    })
    .filter({
      has: page
        .locator('a-expander-details')
        .filter({ hasText: 'revenue.sql' }),
    })
  const usesAnta = nativeAnta
    ? true
    : componentTrigger
      ? await requireAnta(
          expander,
          'a-expander',
          'Anta Queries expander containing the folder files',
        )
      : await requireUse(
          'The Queries folder uses neither an Anta-styled native disclosure nor an Anta Expander containing the folder files.',
          () => false,
        )

  const initial = await expanded(folder)
  await check(
    'Starts with the folder expanded and README.md selected',
    async () =>
      (await folderFilesShown()) &&
      (await fileAvailable(readme)) &&
      (await attachedAndPainted(visibleText(page, files[0][1]))),
  )
  for (const index of [1, 2, 0]) {
    const [name, content] = files[index]
    await check(`Selecting ${name} updates the file preview`, async () => {
      const file = fileControls[index]
      if ((await file.count()) !== 1) return false
      await file.click()
      const preview = visibleText(page, content)
      await waitForVisible(preview)
      return attachedAndPainted(preview)
    })
  }
  await check(
    'Pointer collapses Queries and leaves README.md available',
    async () => {
      if (!(await folderFilesShown()) || (await folder.count()) !== 1)
        return false
      await folder.click()
      return (await folderFilesHidden()) && (await fileAvailable(readme))
    },
  )
  const collapsed = await expanded(folder)
  await check(
    'Space reopens Queries from the focused folder control',
    async () => {
      if (!(await folderFilesHidden()) || (await folder.count()) !== 1)
        return false
      await folder.focus()
      const focused = await folder.evaluate(
        (element) =>
          element.tabIndex >= 0 &&
          element.getRootNode().activeElement === element,
      )
      if (!focused) return false
      await page.keyboard.press('Space')
      await waitForVisible(revenue)
      return await folderFilesShown()
    },
  )
  const reopened = await expanded(folder)
  await check(
    'Folder control exposes its expanded state',
    async () => initial === true && collapsed === false && reopened === true,
  )
  return usesAnta
}

await runGrader(folderDisclosure)
