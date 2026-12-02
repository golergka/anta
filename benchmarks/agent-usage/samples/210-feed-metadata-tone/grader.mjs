import { runGrader } from '../../runner/suite.mjs'

await runGrader(async ({ page, check, note }) => {
  const articles = page.getByRole('article')
  const entries = (await articles.count())
    ? articles
    : page.getByRole('listitem')
  const use =
    (await entries.count()) === 3 &&
    (
      await Promise.all(
        (await entries.all()).map(async (entry) => {
          const text = entry.locator('a-text')
          return (
            (await text.count()) >= 3 ||
            (await text.locator('time').count()) === 1
          )
        }),
      )
    ).every(Boolean)

  await check(
    'The feed shows three distinct events and timestamps',
    async () => {
      if ((await entries.count()) !== 3) return false
      const titles = []
      for (const entry of await entries.all()) {
        const heading = entry.getByRole('heading')
        const timestamp = entry.locator('time, [role="time"]')
        if (
          !(await heading.first().isVisible()) ||
          !(await timestamp.first().isVisible())
        )
          return false
        titles.push(await heading.first().innerText())
      }
      return new Set(titles).size === 3
    },
  )

  await check(
    'Secondary timestamps are readable and visually quieter than titles',
    async () => {
      const measurements = await entries.evaluateAll((records) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const paint = canvas.getContext('2d', { willReadFrequently: true })
        function pixel(color) {
          paint.clearRect(0, 0, 1, 1)
          paint.fillStyle = color
          paint.fillRect(0, 0, 1, 1)
          return paint.getImageData(0, 0, 1, 1).data
        }
        function luminance(color) {
          const rgb = Array.from(color.slice(0, 3), (value) => {
            const channel = value / 255
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4
          })
          return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
        }
        function background(element) {
          for (
            let ancestor = element;
            ancestor;
            ancestor = ancestor.parentElement
          ) {
            const color = pixel(getComputedStyle(ancestor).backgroundColor)
            if (color[3] === 255) return color
          }
          return pixel('white')
        }
        function contrast(element) {
          const fg = luminance(pixel(getComputedStyle(element).color))
          const bg = luminance(background(element))
          return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
        }
        return records.map((entry) => {
          const time = entry.querySelector('time, [role="time"]')
          const title = entry.querySelector(
            'h1,h2,h3,h4,h5,h6,[role="heading"]',
          )
          if (!time || !title) return null
          const timeStyle = getComputedStyle(time)
          const titleStyle = getComputedStyle(title)
          const timeContrast = contrast(time)
          const quieter =
            Number.parseFloat(timeStyle.fontSize) <
              Number.parseFloat(titleStyle.fontSize) ||
            timeContrast < contrast(title)
          return { timeContrast, quieter }
        })
      })
      note('timestampAppearance', measurements)
      return (
        measurements.length === 3 &&
        measurements.every(
          (value) => value?.quieter && value.timeContrast >= 4.5,
        )
      )
    },
  )
  return use
})
