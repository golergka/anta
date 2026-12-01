import { runGrader } from '../../runner/suite.mjs'

function echoLocator(page, value) {
  return page.getByText(new RegExp('^(?:[\\w -]+(?:\\s*[:=]\\s*|\\s+[–—-]\\s+))?' + value + '$'))
    .filter({ visible: true })
}

async function echoPositions(page, value, controlBottom) {
  return (await echoLocator(page, value).evaluateAll(nodes => nodes
    .filter(node => !node.closest('a-input, a-menu, select, [role="menu"], [role="listbox"]'))
    .map(node => {
      const rect = node.getBoundingClientRect()
      return { top: rect.top, bottom: rect.bottom }
    }))).filter(box => box.top >= controlBottom - 1 && box.bottom > controlBottom)
}

async function distinctEchoes(page, text, choice, controlBottom) {
  const choicePositions = await echoPositions(page, choice, controlBottom)
  if (!text) return choicePositions.length > 0
  const textPositions = await echoPositions(page, text, controlBottom)
  return textPositions.some(echo => choicePositions.some(other => (
    echo.bottom <= other.top + 1 || other.bottom <= echo.top + 1
  )))
}

function optionLocator(page, name) {
  const roles = ['menuitemradio', 'menuitemcheckbox', 'option', 'menuitem', 'radio']
  return roles.map(role => page.getByRole(role, { name, exact: true }))
    .reduce((union, locator) => union.or(locator))
    .filter({ visible: true })
}

async function waitForEcho(test) {
  const deadline = Date.now() + 1000
  do {
    if (await test()) return true
    await new Promise(resolve => setTimeout(resolve, 25))
  } while (Date.now() < deadline)
  return false
}

function labeledInputHost(page, name, mode) {
  const label = page.locator('[slot="label"]').and(page.getByText(name, { exact: true }))
  return page.locator('a-input' + mode).filter({ has: label })
}

async function triggerDisplays(trigger, expected) {
  const value = await trigger.evaluate(node => {
    if (node instanceof HTMLSelectElement) return node.selectedOptions[0]?.label ?? ''
    if (typeof node.value === 'string' && node.value) return node.value
    return node.innerText ?? ''
  })
  const plain = value.trim()
  return plain === expected || new RegExp('(?:^|\\W)' + expected + '$').test(plain)
}

async function selectUsesAnta(page, trigger, optionA, optionB, isAnta) {
  const options = page.locator('a-menu-item')
  const menu = page.locator('a-menu').filter({ has: optionA }).filter({ has: optionB })
  if (!(await isAnta(menu, 'a-menu') && await isAnta(optionA.and(options), 'a-menu-item')
    && await isAnta(optionB.and(options), 'a-menu-item'))) return false
  const menuHandle = await menu.elementHandle()
  try {
    return await trigger.evaluate((element, menu) => {
      const id = menu.id
      for (let node = element; node && node !== document.body;) {
        if (node.nextElementSibling === menu || node.ariaControlsElements?.includes(menu)
          || (id && node.getAttribute('aria-controls')?.split(' ').includes(id))) {
          return true
        }
        node = node.parentElement ?? node.getRootNode().host
      }
      return false
    }, menuHandle)
  } finally {
    await menuHandle.dispose()
  }
}

async function gradeInputSelect({ page, check, isAnta, note, runTypecheck }) {
  // Chromium exposes Anta's ariaLabelledByElements reference across the shadow
  // boundary. Playwright role locators do not resolve that reference.
  const textHost = labeledInputHost(page, 'Text', ':not([button])')
  const textByRole = page.getByRole('textbox', { name: 'Text', exact: true })
    .or(page.getByRole('searchbox', { name: 'Text', exact: true }))
  const field = textByRole.or(textHost.locator('[part~="input"]')).filter({ visible: true })
  const trigger = page.getByRole('button', { name: /^Choice\b/i })
    .or(page.getByRole('combobox', { name: /^Choice\b/i }))
    .or(labeledInputHost(page, 'Choice', '[button]').locator('[part~="input"]'))
    .filter({ visible: true })
  let controlBottom
  let inputUse = false
  let selectUse = false
  let textHealthy = true
  await check('empty text and choice A by default', async () => {
    await field.waitFor()
    const fieldBox = await field.boundingBox()
    const choiceBox = await trigger.boundingBox()
    controlBottom = Math.max(fieldBox.y + fieldBox.height, choiceBox.y + choiceBox.height)
    return await field.inputValue() === '' && await triggerDisplays(trigger, 'A')
      && await distinctEchoes(page, '', 'A', controlBottom)
  })

  try {
    const host = textHost.or(page.locator('a-input').filter({ has: textByRole }))
    inputUse = await isAnta(host, 'a-input') && await field.count() === 1
  } catch (error) {
    note('inputProvenanceError', error.message)
  }

  for (const expected of ['a', 'ab', 'abc']) {
    let matches = false
    await check('text echo ' + expected + ' and choice echo A', async () => {
      await field.press(expected.at(-1))
      matches = Number.isFinite(controlBottom)
        && await distinctEchoes(page, expected, 'A', controlBottom)
      return matches
    })
    textHealthy &&= matches
  }

  let nativeChoice = false
  let optionB
  await check('choice offers A and B', async () => {
    nativeChoice = await trigger.evaluate(node => node instanceof HTMLSelectElement)
    if (nativeChoice) {
      return trigger.evaluate(node => ['A', 'B'].every(label => (
        Array.from(node.options).some(option => option.label === label && !option.disabled)
      )))
    }
    await trigger.click()
    const optionA = optionLocator(page, 'A')
    optionB = optionLocator(page, 'B')
    await optionA.waitFor()
    await optionB.waitFor()
    try {
      selectUse = await selectUsesAnta(page, trigger, optionA, optionB, isAnta)
    } catch (error) {
      note('selectProvenanceError', error.message)
    }
    return true
  })

  await check('choice B updates and text echo stays abc', async () => {
    if (nativeChoice) await trigger.selectOption({ label: 'B' })
    else await (optionB ?? optionLocator(page, 'B')).click()
    return waitForEcho(async () => (
      Number.isFinite(controlBottom) && await triggerDisplays(trigger, 'B')
      && await distinctEchoes(page, 'abc', 'B', controlBottom)
      && (await echoPositions(page, 'A', controlBottom)).length === 0
    ))
  })

  await check('clearing text empties its echo and preserves choice B', async () => {
    const hadTextEcho = Number.isFinite(controlBottom) && (await echoPositions(page, 'abc', controlBottom)).length > 0
    await field.fill('')
    return hadTextEcho && await field.inputValue() === '' && await triggerDisplays(trigger, 'B')
      && await distinctEchoes(page, '', 'B', controlBottom)
      && (await echoPositions(page, 'abc', controlBottom)).length === 0
  })

  if (!textHealthy || !Number.isFinite(controlBottom)) {
    const build = await runTypecheck()
    note('typecheck', { exitCode: build.exitCode, output: (build.stdout + '\n' + build.stderr).trim().slice(0, 5000) })
    note('visibleEventEcho', await page.getByText(/\[object (?:Object|Event|InputEvent)\]/).filter({ visible: true }).count() > 0)
  }
  return inputUse && selectUse
}

await runGrader(gradeInputSelect)
