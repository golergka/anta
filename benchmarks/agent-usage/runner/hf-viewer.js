// The public log can redirect to the Space's CDN. Keep Inspect's redirect
// restriction for other log URLs. The page's CSP limits the allowed CDN.
const publicLogs = new URL('./logs/', location.href)
const fetchLog = globalThis.fetch.bind(globalThis)

globalThis.fetch = (input, options) => {
  const request = input instanceof Request ? input : null
  const url = new URL(request?.url ?? input, location.href)
  const method = options?.method ?? request?.method ?? 'GET'
  const redirect = options?.redirect ?? request?.redirect
  if (
    redirect === 'error' &&
    ['GET', 'HEAD'].includes(method) &&
    url.origin === publicLogs.origin &&
    url.pathname.startsWith(publicLogs.pathname) &&
    /^(?:run|[0-9a-f]{64})\.(?:eval|json)$/.test(
      url.pathname.slice(publicLogs.pathname.length),
    )
  ) {
    return fetchLog(input, {
      ...options,
      redirect: 'follow',
      credentials: 'omit',
    })
  }
  return fetchLog(input, options)
}

// Inspect renders dictionary scores as JSON in its samples table. Keep the
// numeric scores in the log, but present the benchmark verdict as a word.
function formatBenchmarkScores() {
  if (document.querySelector('#task-title[title="anta_benchmark"]')) {
    for (const code of document.querySelectorAll(
      '[class*="_paramsWithChanges_"] code',
    )) {
      const text = code.textContent.replace(
        /, (?:cohort|agent_effort): null/g,
        '',
      )
      if (text !== code.textContent) code.textContent = text
    }
    for (const row of document.querySelectorAll(
      '[data-testid="score-grid"] tr',
    )) {
      const cells = row.querySelectorAll('td')
      if (
        cells.length === 2 &&
        cells[0].textContent.trim().startsWith('source') &&
        cells[1].textContent === 'NaN'
      ) {
        cells[1].textContent = 'N/A'
        cells[1].title = 'No samples had an applicable source check.'
      }
    }
  }
  if (document.querySelector('[data-col-id="score_benchmark_result"]')) {
    for (const cell of document.querySelectorAll(
      '[role="gridcell"][data-col-id="status"]',
    )) {
      const value = cell.firstElementChild
      if (value?.textContent === 'success') value.textContent = 'Completed'
      if (value?.textContent === 'Completed')
        cell.title =
          'The evaluation completed. See the benchmark result for pass or fail.'
    }
    for (const cell of document.querySelectorAll(
      '[role="gridcell"][data-col-id="sampleStatus"][title="ok"]',
    )) {
      cell.title =
        'The sample completed. See the benchmark result for pass or fail.'
    }
  }
  for (const cell of document.querySelectorAll(
    '[role="gridcell"][data-col-id="score_benchmark_result"]',
  )) {
    const value = cell.firstElementChild
    if (!value || !value.textContent.trim().startsWith('{')) continue
    try {
      const score = JSON.parse(value.textContent)
      if (score.result !== 'C' && score.result !== 'I') continue
      value.textContent = score.result === 'C' ? 'Passed' : 'Failed'
      value.title = ['behavior', 'use', 'source']
        .filter((key) => score[key] != null)
        .map((key) => `${key}: ${score[key]}`)
        .join(', ')
    } catch {
      /* Leave scores from other formats unchanged. */
    }
  }

  const scoring = document.querySelector('#scoring-contents')
  if (scoring && scoring.textContent.includes('benchmark_result')) {
    for (const key of scoring.querySelectorAll(
      '[title="result"], [title="source"]',
    )) {
      const value = key.nextElementSibling
      if (!value) continue
      const replacements =
        key.title === 'result'
          ? { C: 'Passed', I: 'Failed' }
          : { NaN: 'Not applicable' }
      if (replacements[value.textContent])
        value.textContent = replacements[value.textContent]
    }
  }
  // The sample header uses a compact circle for the result.
  if (document.body.textContent.includes('anta_benchmark')) {
    for (const chip of document.querySelectorAll('span[title="result"]')) {
      const [circle, label] = chip.children
      if (!circle || !label) continue
      if (circle.textContent === 'C') {
        circle.textContent = '✓'
        label.textContent = 'Passed'
        chip.title = 'Passed'
      }
      if (circle.textContent === 'I') {
        circle.textContent = '×'
        label.textContent = 'Failed'
        chip.title = 'Failed'
      }
    }
  }
}

new MutationObserver(formatBenchmarkScores).observe(document.documentElement, {
  childList: true,
  subtree: true,
})
document.addEventListener('DOMContentLoaded', formatBenchmarkScores)
