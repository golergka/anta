import type { ChildProcess } from 'node:child_process'
import { startRendererSpy, type DebuggerConnection } from './renderer-spy.mts'

type Reply = {
  id?: number
  method?: string
  params?: never
  result?: unknown
  error?: { message: string }
}

async function debuggerUrl(child: ChildProcess) {
  const stderr = child.stderr
  if (!stderr) throw new Error('Server debugger requires stderr')
  return new Promise<string>((resolve, reject) => {
    let output = ''
    const timeout = setTimeout(
      () => finish(new Error('Server debugger did not start')),
      5000,
    )
    function finish(value: string | Error) {
      clearTimeout(timeout)
      stderr!.off('data', read)
      child.off('exit', exit)
      child.off('error', finish)
      stderr!.resume()
      if (typeof value === 'string') resolve(value)
      else reject(value)
    }
    function exit() {
      finish(new Error('Server stopped before its debugger started'))
    }
    function read(data: Buffer) {
      output = (output + data.toString()).slice(-2048)
      const url = output.match(
        /Debugger listening on (ws:\/\/127\.0\.0\.1:\d+\/[^\s]+)/,
      )?.[1]
      if (url) finish(url)
    }
    child.once('exit', exit)
    child.once('error', finish)
    stderr.on('data', read)
  })
}

export async function attachServerRendererSpy(child: ChildProcess) {
  const socket = new WebSocket(await debuggerUrl(child))
  const messages = new Map<string, (event: never) => void>()
  const pending = new Map<
    number,
    {
      resolve(value: unknown): void
      reject(error: Error): void
      timer: ReturnType<typeof setTimeout>
    }
  >()
  let id = 0
  socket.addEventListener('message', (event) => {
    const reply = JSON.parse(event.data as string) as Reply
    if (reply.id) {
      const request = pending.get(reply.id)
      pending.delete(reply.id)
      if (request) clearTimeout(request.timer)
      if (reply.error) request?.reject(new Error(reply.error.message))
      else request?.resolve(reply.result)
    } else if (reply.method && reply.params) {
      messages.get(reply.method)?.(reply.params)
    }
  })
  socket.addEventListener('close', () => {
    for (const request of pending.values()) {
      clearTimeout(request.timer)
      request.reject(new Error('Server debugger disconnected'))
    }
    pending.clear()
  })
  const connection: DebuggerConnection = {
    on: (method, listener) => messages.set(method, listener),
    send: (method, params) =>
      new Promise((resolve, reject) => {
        const request = ++id
        const timer = setTimeout(() => {
          pending.delete(request)
          reject(new Error(`Server debugger timed out on ${method}`))
        }, 5000)
        pending.set(request, { resolve, reject, timer })
        socket.send(JSON.stringify({ id: request, method, params }))
      }),
  }
  try {
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('Server debugger connection timed out')),
        5000,
      )
      socket.addEventListener(
        'open',
        () => {
          clearTimeout(timeout)
          resolve()
        },
        { once: true },
      )
      socket.addEventListener(
        'error',
        () => {
          clearTimeout(timeout)
          reject(new Error('Server debugger connection failed'))
        },
        { once: true },
      )
    })
    const snapshot = await startRendererSpy(connection, { realm: 'server' })
    await connection.send('Runtime.runIfWaitingForDebugger')
    return {
      async snapshot() {
        // Drain binding events that race the server's response or stdout.
        await connection
          .send('Runtime.evaluate', { expression: 'void 0' })
          .catch(() => {})
        return snapshot()
      },
      close: () => socket.close(),
    }
  } catch (error) {
    socket.close()
    throw error
  }
}
