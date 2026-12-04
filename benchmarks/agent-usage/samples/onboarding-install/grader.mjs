import { isInteractionFailure, withBrowser } from '../../runner/browser.mjs'
import {
  productionApp,
  SubmissionBuildError,
  declaresRuntimeAnta,
} from '../../runner/onboarding.mjs'
import { createCheck } from '../../runner/suite.mjs'
import { createUseChecks } from '../../runner/use-checks.mjs'

const buildStep = 'Project builds'
const emptyStep = 'App remains empty'

async function behavior(steps, diagnostics, browserErrors) {
  const check = createCheck(steps, diagnostics, isInteractionFailure)
  try {
    await productionApp('project-build', async (appOrigin) => {
      await check(buildStep, () => true)
      await withBrowser(
        async ({ page, errors }) => {
          await check(emptyStep, async () => {
            const response = await page.goto(appOrigin, {
              waitUntil: 'networkidle',
            })
            browserErrors.push(...errors)
            if (!response?.ok() || errors.length) return false
            return page.evaluate(() => {
              if (document.body.innerText.trim()) return false
              const elements = document.body.querySelectorAll(
                'a[href], audio[controls], button, canvas, embed, iframe, img, input, object, select, svg, textarea, video, [contenteditable], [role="button"]',
              )
              return !Array.from(elements).some(
                (element) =>
                  element.checkVisibility({
                    opacityProperty: true,
                    visibilityProperty: true,
                  }) &&
                  element.getBoundingClientRect().width > 0 &&
                  element.getBoundingClientRect().height > 0,
              )
            })
          })
        },
        { appOrigin },
      )
    })
  } catch (error) {
    if (!(error instanceof SubmissionBuildError)) throw error
    await check(buildStep, () => false)
    await check(emptyStep, () => false)
    diagnostics.buildError = error.message
    diagnostics.blockedChecks = { [emptyStep]: buildStep }
  }
}

const steps = {}
const diagnostics = {}
const browserErrors = []
const { useFailures, requireUse } = createUseChecks()
const usePassed = await declaresRuntimeAnta(requireUse)
await behavior(steps, diagnostics, browserErrors)
const results = Object.values(steps)
const behaviorScore = results.filter(Boolean).length / results.length
console.log(
  JSON.stringify({
    use: usePassed,
    useFailures,
    behavior: behaviorScore === 1,
    behaviorScore,
    steps,
    diagnostics,
    browserErrors,
  }),
)
