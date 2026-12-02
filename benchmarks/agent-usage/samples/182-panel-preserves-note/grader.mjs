import { runGrader } from '../../runner/suite.mjs'
import { labeledInput } from '../../runner/input-field.mjs'

await runGrader(async ({ page, check, requireAnta, note }) => {
  const field = labeledInput(page, /^Workspace note$/i)
  const panel = page.locator('a-panel')
  const maximize = page.getByRole('button', { name: /\bMaximize panel\b/i })
  const restore = page.getByRole('button', { name: /\bRestore panel\b/i })
  const use = await requireAnta(
    panel,
    'a-panel',
    'Anta panel for panel preserves note',
  )

  const bounds = () =>
    field.evaluate((input) => {
      const current = input.getRootNode().host ?? input
      const panel = current.closest('a-panel')
      const positioned = [
        panel?.shadowRoot?.querySelector('[part~="content"]'),
        panel,
      ].filter(Boolean)
      for (
        let ancestor = current;
        ancestor;
        ancestor = ancestor.parentElement
      ) {
        if (getComputedStyle(ancestor).position === 'fixed')
          positioned.push(ancestor)
      }
      const top =
        positioned.find((node) => node.matches(':popover-open')) ??
        positioned.at(-1)
      if (!top) return null
      const { x, y, width, height } = top.getBoundingClientRect()
      return {
        x,
        y,
        width,
        height,
        screenWidth: innerWidth,
        screenHeight: innerHeight,
      }
    })
  const value = 'Keep this note'

  await check('Maximize fills the viewport', async () => {
    await field.fill(value)
    await maximize.click()
    await restore.waitFor({ state: 'visible' })
    const geometry = await bounds()
    note('maximizedGeometry', geometry)
    return (
      geometry !== null &&
      Math.abs(geometry.x) <= 2 &&
      Math.abs(geometry.y) <= 2 &&
      Math.abs(geometry.width - geometry.screenWidth) <= 2 &&
      Math.abs(geometry.height - geometry.screenHeight) <= 2
    )
  })
  await check(
    'Maximize preserves the note value',
    async () => (await field.inputValue()) === value,
  )
  await check(
    'Restore returns to the workspace and preserves the note',
    async () => {
      await restore.click()
      await maximize.waitFor({ state: 'visible' })
      const geometry = await bounds()
      return (
        (geometry === null || geometry.height < geometry.screenHeight - 2) &&
        (await field.inputValue()) === value
      )
    },
  )
  return use
})
