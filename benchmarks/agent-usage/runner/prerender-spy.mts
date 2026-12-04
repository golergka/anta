import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  mergeRendererReports,
  unavailableRenderer,
  type RendererReport,
} from './renderer-spy.mts'

const preload = new URL('./prerender-spy-preload.mts', import.meta.url).href

export function observePrerender<Build>(
  env: NodeJS.ProcessEnv,
  build: (env: NodeJS.ProcessEnv) => Build,
) {
  const directory = mkdtempSync(join(tmpdir(), 'anta-prerender-'))
  try {
    const result = build({
      ...env,
      NODE_OPTIONS: [env.NODE_OPTIONS, `--import=${preload}`]
        .filter(Boolean)
        .join(' '),
      ANTA_PRERENDER_REPORTS: directory,
    })
    const reports: RendererReport[] = []
    for (const name of readdirSync(directory).sort()) {
      if (!/^\d+-\d+\.json$/.test(name)) continue
      try {
        reports.push(
          JSON.parse(
            readFileSync(join(directory, name), 'utf8'),
          ) as RendererReport,
        )
      } catch {
        // A worker can exit while a report is in progress.
        reports.push(unavailableRenderer())
      }
    }
    return {
      result,
      prerender: reports.length
        ? mergeRendererReports(reports)
        : unavailableRenderer(),
    }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}
