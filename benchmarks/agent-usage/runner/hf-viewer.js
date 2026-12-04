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

const scoreLabels = {
  behavior: 'Behavior',
  result: 'Full pass',
  use: 'Anta use',
  source: 'Source',
}
const percent = new Intl.NumberFormat('en', {
  style: 'percent',
  maximumFractionDigits: 1,
})

function scoreText(key, value, aggregate = false) {
  if (value === 'NaN') return 'N/A'
  if (key === 'result' && !aggregate)
    return { C: 'Passed', I: 'Failed' }[value] ?? value
  if (!/^\d+(?:\.\d+)?$/.test(value)) return value
  if (key === 'use' && !aggregate) return { 0: 'No', 1: 'Yes' }[value] ?? value
  return percent.format(Number(value))
}

function setText(element, text) {
  if (!element || element.textContent === text) return
  const first = element.firstChild
  if (first?.nodeType === Node.TEXT_NODE && !first.nextSibling)
    first.data = text
  else element.textContent = text
}

function runFile(href) {
  return href?.match(
    /\/(?:tasks|logs|samples)\/([^/]+\.(?:eval|json))(?:\/|$)/,
  )?.[1]
}

let runNames
let requestedRunNames = false

function showRunNames() {
  if (!requestedRunNames) {
    requestedRunNames = true
    fetch(new URL('./run-names.json', location.href))
      .then((response) => (response.ok ? response.json() : {}))
      .then((names) => {
        runNames = names
        showRunNames()
      })
      .catch(() => {})
  }
  if (!runNames) return
  for (const cell of document.querySelectorAll('[data-col-id="task"]')) {
    const href = cell.closest('[role="row"][href]')?.getAttribute('href')
    const file = runFile(href)
    if (!Object.hasOwn(runNames, file)) continue
    const name = runNames[file]
    setText(cell.querySelector('span'), name)
    cell.title = name
  }
  const file = runFile(location.hash)
  if (!Object.hasOwn(runNames, file)) return
  for (const id of ['task-title', 'task-title-collapsed']) {
    setText(document.getElementById(id), runNames[file])
  }
}

let headlines
let requestedHeadlines = false

function formatTaskList() {
  const cells = document.querySelectorAll('[data-col-id="score"]')
  if (!cells.length) return
  if (!requestedHeadlines) {
    requestedHeadlines = true
    fetch(new URL('./score-headlines.json', location.href))
      .then((response) => (response.ok ? response.json() : {}))
      .then((scores) => {
        headlines = scores
        formatTaskList()
      })
      .catch(() => {})
  }
  if (!headlines) return
  for (const cell of cells) {
    const href = cell.closest('[role="row"][href]')?.getAttribute('href')
    const file = runFile(href)
    const score = Object.hasOwn(headlines, file) && headlines[file]
    const value = cell.firstElementChild
    if (!score || !value) continue
    const text = percent.format(score.value)
    cell.title = `${score.label}: ${text}`
    if (value.dataset.antaHeadline === cell.title && value.childElementCount)
      continue
    setText(value, text)
    const label = document.createElement('small')
    label.className = 'd-block text-body-secondary lh-1'
    label.textContent = score.label
    value.append(label)
    value.dataset.antaHeadline = cell.title
  }
}

let sampleFailureClasses
let requestedFailureClasses = false

function showSampleFailureClasses() {
  const file = location.hash.match(/^#\/tasks\/([^/]+)(?:\/samples)?\/?$/)?.[1]
  const grid = document
    .querySelector('[data-col-id="sampleId"]')
    ?.closest('[role="grid"]')
  const current = document.getElementById('anta-sample-failure-classes')
  if (file && grid && current?.dataset.file === file) return
  current?.remove()
  if (!file || !grid) return

  if (!requestedFailureClasses) {
    requestedFailureClasses = true
    fetch(new URL('./sample-topics.json', location.href))
      .then((response) => (response.ok ? response.json() : {}))
      .then((failureClasses) => {
        sampleFailureClasses = failureClasses
        showSampleFailureClasses()
      })
      .catch(() => {})
  }
  if (!sampleFailureClasses || !Object.hasOwn(sampleFailureClasses, file))
    return

  const panel = document.createElement('details')
  panel.id = 'anta-sample-failure-classes'
  panel.dataset.file = file
  panel.className = 'mb-2 px-2 py-1 border rounded'
  panel.style.maxHeight = 'min(18rem, 35vh)'
  panel.style.overflow = 'auto'
  const summary = document.createElement('summary')
  summary.className = 'fw-semibold'
  summary.textContent = 'Browse by failure class'
  panel.append(summary)
  for (const [failureClass, samples] of Object.entries(
    sampleFailureClasses[file],
  )) {
    const group = document.createElement('details')
    group.className = 'ms-3 my-1'
    const label = document.createElement('summary')
    const name =
      failureClass[0].toUpperCase() + failureClass.slice(1).replaceAll('-', ' ')
    label.textContent = `${name} (${samples.length})`
    group.append(label)
    const list = document.createElement('ul')
    list.className = 'mb-1'
    const multipleEpochs = samples.some(([, epoch]) => epoch > 1)
    for (const [id, epoch] of samples) {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = `#/tasks/${file}/samples/sample/${encodeURIComponent(id)}/${epoch}/`
      link.textContent = multipleEpochs ? `${id} (epoch ${epoch})` : id
      item.append(link)
      list.append(item)
    }
    group.append(list)
    panel.append(group)
  }
  grid.before(panel)
}

function formatBenchmarkScores() {
  showRunNames()
  formatTaskList()
  showSampleFailureClasses()
  if (
    !document.querySelector('#task-title[title="anta_benchmark"]') &&
    !document.title.endsWith(' - anta_benchmark')
  )
    return

  for (const code of document.querySelectorAll(
    '[class*="_paramsWithChanges_"] code',
  )) {
    setText(
      code,
      code.textContent.replace(/, (?:cohort|agent_effort): null/g, ''),
    )
  }
  for (const row of document.querySelectorAll(
    '[data-testid="score-grid"] tr',
  )) {
    const [key, ...values] = row.cells
    const name = key?.title
    if (!Object.hasOwn(scoreLabels, name)) continue
    const label = key.querySelector('span')?.firstChild
    if (
      label?.nodeType === Node.TEXT_NODE &&
      label.data !== scoreLabels[name] + ' '
    )
      label.data = scoreLabels[name] + ' '
    for (const value of values) {
      setText(value, scoreText(name, value.textContent.trim(), true))
      if (value.textContent === 'N/A')
        value.title = 'No samples had an applicable score.'
    }
  }
  for (const cell of document.querySelectorAll(
    '[data-col-id="sampleStatus"][title="ok"]',
  )) {
    cell.title = 'Sample completed. See Full pass for its grade.'
  }
  for (const cell of document.querySelectorAll(
    '[data-col-id="score_benchmark_result"]',
  )) {
    const value = cell.firstElementChild
    if (!value?.textContent.trim().startsWith('{')) continue
    try {
      const score = JSON.parse(value.textContent)
      if (score.result === 'C' || score.result === 'I')
        setText(value, scoreText('result', score.result))
    } catch {
      // Leave other score formats to Inspect.
    }
  }
  for (const [key, label] of Object.entries(scoreLabels)) {
    for (const cell of document.querySelectorAll(
      `[data-col-id="score__benchmark_result__${key}"]`,
    )) {
      const value = cell.firstElementChild
      if (value) setText(value, scoreText(key, value.textContent.trim()))
    }
    for (const item of document.querySelectorAll(
      `#scoring-contents [title="${key}"]`,
    )) {
      const value = item.nextElementSibling
      setText(item, label)
      if (value) setText(value, scoreText(key, value.textContent.trim()))
    }
    for (const chip of document.querySelectorAll(
      `span[title="${key}"]:not(#scoring-contents *)`,
    )) {
      const [value, name] = chip.children
      if (!name) continue
      if (key === 'result') {
        const verdict = { C: 'Passed', I: 'Failed' }[value.textContent]
        if (verdict) {
          setText(value, verdict === 'Passed' ? '✓' : '×')
          setText(name, `${label}: ${verdict}`)
        }
      } else {
        setText(value, scoreText(key, value.textContent.trim()))
        value.title = value.textContent
        setText(name, label)
      }
    }
  }
}

new MutationObserver(formatBenchmarkScores).observe(document.documentElement, {
  childList: true,
  characterData: true,
  subtree: true,
})
document.addEventListener('DOMContentLoaded', formatBenchmarkScores)
