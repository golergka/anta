import { runGrader } from '../../runner/suite.mjs'
import { visibleText, waitForVisible } from '../../runner/locators.mjs'

const avatar = {
  name: 'avatar.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNYFHAIAANMAbV5Qu4UAAAAAElFTkSuQmCC',
    'base64',
  ),
}

await runGrader(async ({ page, check }) => {
  const input = page.locator('input[type="file"]')
  const filename = visibleText(page, avatar.name)
  const preview = page.locator('img').filter({ visible: true })
  const previewAppears = async () => {
    await waitForVisible(filename)
    const image = preview.first()
    await waitForVisible(image)
    return (
      (await filename.isVisible()) &&
      (await image.evaluate(
        (element) => element.complete && element.naturalWidth > 0,
        undefined,
        { timeout: 1500 },
      ))
    )
  }
  await check('file shows preview', async () => {
    await input.setInputFiles(avatar)
    return await previewAppears()
  })
  await check(
    'reset clears the input and restores a fresh preview on reselection',
    async () => {
      await page.getByRole('button', { name: 'Reset', exact: true }).click()
      const cleared =
        (await input.inputValue()) === '' && !(await filename.isVisible())
      await input.setInputFiles(avatar)
      return cleared && (await previewAppears())
    },
  )
  return null
})
