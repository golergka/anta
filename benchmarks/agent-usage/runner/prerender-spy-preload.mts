import { renameSync, writeFileSync } from 'node:fs'
import { Session } from 'node:inspector'
import { join } from 'node:path'
import { threadId } from 'node:worker_threads'
import { startRendererSpy, type RendererReport } from './renderer-spy.mts'

const directory = process.env.ANTA_PRERENDER_REPORTS
if (directory) {
  const session = new Session()
  try {
    session.connect()
    function send(method: string, params: Record<string, unknown> = {}) {
      let reply: { error: Error | null; result: unknown } | undefined
      session.post(method, params, (error, result) => {
        reply = { error, result }
      })
      if (!reply)
        throw new Error(`Inspector did not reply synchronously to ${method}`)
      if (reply.error) throw reply.error
      return reply.result
    }

    // Each process and worker thread runs this preload before its entry point.
    // Save observations as they arrive because the build can terminate workers.
    const report = join(directory, `${process.pid}-${threadId}.json`)
    let snapshot: (() => RendererReport) | undefined
    function persist() {
      if (!snapshot) return
      try {
        const temporary = `${report}.tmp`
        writeFileSync(temporary, JSON.stringify(snapshot()))
        renameSync(temporary, report)
      } catch {
        // Telemetry failures must not change the submitted build's result.
      }
    }

    snapshot = await startRendererSpy(
      {
        send: async (method, params) => send(method, params),
        sendSync: send,
        on: (method, listener) =>
          session.on(method, (notification) =>
            listener(notification.params as never),
          ),
      },
      { realm: 'prerender', onObservation: persist },
    )
    persist()
    process.once('exit', persist)
  } catch {
    session.disconnect()
  }
}
