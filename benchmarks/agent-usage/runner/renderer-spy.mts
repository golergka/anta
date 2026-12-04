import { randomUUID } from 'node:crypto'
import { rendererProbes } from './renderer-probes.mts'

type Family = 'react' | 'preact' | 'custom-dom' | 'unknown'
type Factory = Exclude<Family, 'custom-dom'> | 'invalid'
type Realm = 'browser' | 'server'
type Fragment = 'react' | 'function' | 'other' | 'omitted'
type Location = { scriptId: string; lineNumber: number; columnNumber: number }
type Frame = { url: string; lineNumber: number; columnNumber: number }
type Script = { scriptId: string; url: string; length?: number }
type WireEvent =
  | {
      kind: 'configure'
      instance: string
      factory: Factory
      fragment: Fragment
      defaultHooks: boolean
    }
  | {
      kind: 'project'
      instance: string
      factory: Factory
      fragment: Fragment
      usesFragment: boolean
      owner: Family
      stack: string
    }
  | {
      kind: 'hook'
      instance: string
      hook: string
      missing: boolean
      defaultReact: boolean
      owner: Family
      stack: string
    }

type Observation = WireEvent & {
  url: string
  context: number
  realm: Realm
}

export interface DebuggerConnection {
  send(method: string, params?: Record<string, unknown>): Promise<unknown>
  on(method: string, listener: (event: never) => void): void
}

// Serialized into the inspected realm. Read renderer state without invoking
// the factory, fragment, hooks, or the submitted app's callbacks.
function installCapture(capture: string, binding: string) {
  const global = globalThis as typeof globalThis & Record<string, unknown>
  const stringify = JSON.stringify
  const functionSource = Function.prototype.toString
  const seen = new Set<string>()
  const factories = new WeakMap<Function, boolean>()
  const defaultsByInstance = new Map<string, Record<string, unknown>>()
  const fragments = new Map<string, unknown>()
  function nativePreact(factory: unknown) {
    if (typeof factory !== 'function') return false
    if (!factories.has(factory)) {
      const source = functionSource.call(factory)
      factories.set(
        factory,
        /\.call\(arguments,\s*2\)/.test(source) &&
          /\barguments\.length\b/.test(source) &&
          /["'`]key["'`]/.test(source) &&
          /["'`]ref["'`]/.test(source) &&
          !/\$\$typeof|ReactElement/.test(source),
      )
    }
    return factories.get(factory)
  }
  function fragmentKind(fragment: unknown): Fragment {
    if (fragment === undefined) return 'omitted'
    if (fragment === Symbol.for('react.fragment')) return 'react'
    return typeof fragment === 'function' ? 'function' : 'other'
  }
  function owner(stack: string): Family {
    if (
      /[/\\]preact-render-to-string[/\\]|[/\\]node_modules[/\\](?:.*?[/\\])?preact(?:[/\\]|\.js)/.test(
        stack,
      )
    )
      return 'preact'
    if (
      /[/\\]react-dom[/\\].*?(?:server|client)|[/\\](?:react-dom_client|react-dom_server)\.js/.test(
        stack,
      )
    )
      return 'react'
    return 'unknown'
  }
  Object.defineProperty(global, capture, {
    value(
      kind: WireEvent['kind'] | 'defaults',
      instance: string,
      args: unknown[],
    ) {
      const [factoryValue, fragmentValue, third] = args
      if (kind === 'defaults') {
        if (
          factoryValue &&
          (typeof factoryValue === 'object' ||
            typeof factoryValue === 'function')
        ) {
          const defaults = factoryValue as Record<string, unknown>
          defaultsByInstance.set(instance, defaults)
          fragments.set(instance, defaults.Fragment)
        }
        return
      }
      const defaults = defaultsByInstance.get(instance)
      if (kind === 'configure' && fragmentValue !== undefined)
        fragments.set(instance, fragmentValue)
      const stack = kind === 'configure' ? '' : (new Error().stack ?? '')
      let event: WireEvent
      if (kind === 'hook') {
        if (typeof factoryValue !== 'string') return
        event = {
          kind,
          instance,
          hook: factoryValue,
          missing: third === true,
          defaultReact:
            fragmentValue !== undefined &&
            fragmentKind(defaults?.Fragment) === 'react' &&
            fragmentValue === defaults?.[factoryValue],
          owner: owner(stack),
          stack,
        }
      } else {
        const usesReactFragment = third === Symbol.for('react.fragment')
        const activeFragment = usesReactFragment
          ? third
          : fragments.get(instance)
        // For projection probes, require a custom element or fragment. This
        // excludes framework-independent helpers and mere module imports.
        if (
          kind === 'project' &&
          !(typeof third === 'string' && third.startsWith('a-')) &&
          (third === undefined || third !== activeFragment)
        )
          return
        const factory =
          typeof factoryValue !== 'function'
            ? 'invalid'
            : factoryValue === defaults?.createElement &&
                fragmentKind(defaults?.Fragment) === 'react'
              ? 'react'
              : nativePreact(factoryValue)
                ? 'preact'
                : 'unknown'
        const fragment = fragmentKind(
          kind === 'configure' ? fragmentValue : activeFragment,
        )
        event =
          kind === 'configure'
            ? {
                kind,
                instance,
                factory,
                fragment,
                defaultHooks:
                  defaults !== undefined &&
                  (third === defaults ||
                    (third !== undefined && third === defaults.default)),
              }
            : {
                kind,
                instance,
                factory,
                fragment,
                usesFragment: third === activeFragment,
                owner: owner(stack),
                stack,
              }
      }
      const data = stringify(event)
      if (seen.size >= 128 || (kind !== 'configure' && seen.has(data))) return
      if (kind === 'configure') {
        // Allow a projection to be observed again after configuration changed.
        seen.clear()
      } else {
        seen.add(data)
      }
      const report = global[binding] as ((data: string) => void) | undefined
      report?.(data)
    },
  })
}

function locationAt(
  source: string,
  offset: number,
  scriptId: string,
): Location {
  const before = source.slice(0, offset)
  const lineNumber = before.split('\n').length - 1
  return {
    scriptId,
    lineNumber,
    columnNumber: offset - before.lastIndexOf('\n') - 1,
  }
}

function entryName(url: string) {
  if (/\/jsx-runtime\.js(?:[?#]|$)/.test(url)) return 'granular entry'
  if (/\/bundle\.js(?:[?#]|$)/.test(url)) return 'bundle entry'
  return 'bundled instance'
}

function observationUrl(url: string) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'file:' || /^https?:$/.test(parsed.protocol)
      ? parsed.pathname
      : url
  } catch {
    return url
  }
}

export async function startRendererSpy(
  connection: DebuggerConnection,
  realm: Realm = 'browser',
  addInitScript?: (source: string) => Promise<unknown>,
) {
  const id = randomUUID().replaceAll('-', '')
  const capture = `__antaRendererProbe_${id}`
  const binding = `__antaRendererReport_${id}`
  const setup = `(${installCapture.toString()})(${JSON.stringify(capture)},${JSON.stringify(binding)})`
  const scripts = new Map<string, Script>()
  const sources = new Map<
    string,
    {
      lines: number[]
      owners: ReturnType<typeof rendererProbes>['owners']
      sinks: ReturnType<typeof rendererProbes>['sinks']
    }
  >()
  function offset({ url, lineNumber, columnNumber }: Frame) {
    const start = sources.get(url)?.lines[lineNumber]
    if (start !== undefined) return start + columnNumber
  }
  function frames(stack: string): Frame[] {
    return stack.split('\n').flatMap((line) => {
      const match = line.match(/((?:https?:|file:)[^()\s]+):(\d+):(\d+)\)?$/)
      if (!match) return []
      const [, url, lineNumber, columnNumber] = match
      return [
        {
          url,
          lineNumber: Number(lineNumber) - 1,
          columnNumber: Number(columnNumber) - 1,
        },
      ]
    })
  }
  function stackOwner(stack: string): Family | undefined {
    for (const call of frames(stack)) {
      const position = offset(call)
      if (position === undefined) continue
      const frame = sources
        .get(call.url)
        ?.owners.find(({ start, end }) => start <= position && position < end)
      if (frame) return frame.family
    }
  }
  const observations: Observation[] = []
  let unavailable = false
  const inspect = async ({
    reason,
    callFrames,
  }: {
    reason: string
    callFrames: { location: Location }[]
  }) => {
    try {
      if (reason !== 'instrumentation') return
      const scriptId = callFrames[0]?.location.scriptId
      const script = scripts.get(scriptId)
      if (
        !script ||
        !/^(?:https?:|file:|\/)/.test(script.url) ||
        (script.length ?? 0) > 8_000_000 ||
        (/\/node_modules\//.test(script.url) &&
          !/\/@antadesign\/anta\/dist\/(?:bundle|jsx-runtime)\.js(?:[?#]|$)/.test(
            script.url,
          ))
      )
        return
      const { scriptSource } = (await connection.send(
        'Debugger.getScriptSource',
        {
          scriptId,
        },
      )) as { scriptSource: string }
      const { probes, owners, sinks } = rendererProbes(
        scriptSource,
        capture,
        scriptId,
      )
      if (owners.length || sinks.length)
        sources.set(script.url, {
          lines: [
            0,
            ...Array.from(
              scriptSource.matchAll(/\n/g),
              ({ index }) => index + 1,
            ),
          ],
          owners,
          sinks,
        })
      for (const probe of probes) {
        await connection.send('Debugger.setBreakpoint', {
          location: locationAt(scriptSource, probe.offset, scriptId),
          condition: probe.expression,
        })
      }
    } catch {
      // Unsupported script formats or debugger transport errors reduce coverage.
      unavailable = true
    } finally {
      await connection.send('Debugger.resume').catch(() => {})
    }
  }
  connection.on('Debugger.scriptParsed', (script: Script) =>
    scripts.set(script.scriptId, script),
  )
  connection.on(
    'Runtime.bindingCalled',
    (event: { name: string; payload: string; executionContextId: number }) => {
      if (event.name !== binding || observations.length >= 512) return
      let data: WireEvent
      try {
        data = JSON.parse(event.payload) as WireEvent
      } catch {
        return
      }
      if (!data || typeof data.instance !== 'string') return
      const script = scripts.get(data.instance.split(':', 1)[0])
      if (script)
        observations.push({
          ...data,
          ...(data.kind !== 'configure' && {
            owner: stackOwner(data.stack) ?? data.owner,
          }),
          url: observationUrl(script.url),
          context: event.executionContextId,
          realm,
        })
    },
  )
  connection.on(
    'Runtime.exceptionThrown',
    ({
      exceptionDetails,
    }: {
      exceptionDetails: {
        exception?: { description?: string }
        executionContextId?: number
        stackTrace?: { callFrames: Frame[] }
      }
    }) => {
      // A direct DOM insertion demands a Node. Correlate its actual native
      // TypeError with a React projection inside that call's first argument.
      const description = exceptionDetails.exception?.description
      const call = exceptionDetails.stackTrace?.callFrames[0]
      if (
        !call ||
        !description?.startsWith(
          "TypeError: Failed to execute 'appendChild' on 'Node':",
        )
      )
        return
      const position = offset(call)
      if (position === undefined) return
      const sink = sources
        .get(call.url)
        ?.sinks.find(({ start, end }) => start <= position && position < end)
      if (!sink) return
      for (const observation of observations) {
        if (
          observation.kind !== 'project' ||
          observation.context !== exceptionDetails.executionContextId ||
          observation.owner !== 'unknown' ||
          observation.factory !== 'react'
        )
          continue
        if (
          frames(observation.stack).some((frame) => {
            if (frame.url !== call.url) return false
            const argument = offset(frame)
            return (
              argument !== undefined &&
              sink.argumentStart <= argument &&
              argument < sink.argumentEnd
            )
          })
        )
          observation.owner = 'custom-dom'
      }
    },
  )
  connection.on('Debugger.paused', (event: Parameters<typeof inspect>[0]) => {
    void inspect(event)
  })
  try {
    await connection.send('Runtime.enable')
    if (realm === 'server') await connection.send('Debugger.enable')
    await connection.send('Runtime.addBinding', { name: binding })
    if (addInitScript) await addInitScript(setup)
    await connection.send('Runtime.evaluate', { expression: setup })
    await connection.send('Debugger.setInstrumentationBreakpoint', {
      instrumentation: 'beforeScriptExecution',
    })
  } catch {
    unavailable = true
  }
  return () => summarizeRenderer(observations, unavailable)
}

function summarizeRenderer(observations: Observation[], unavailable: boolean) {
  const issues = new Map<
    string,
    { code: string; instance: string; realm: Realm; message: string }
  >()
  const verified = new Set<string>()
  const key = (event: Observation) => `${event.context}:${event.instance}`
  const projects = observations.filter((event) => event.kind === 'project')
  const configs = observations.filter((event) => event.kind === 'configure')
  function issue(event: Observation, code: string, message: string) {
    const instance = entryName(event.url)
    issues.set(`${code}:${instance}:${message}`, {
      code,
      instance,
      realm: event.realm,
      message,
    })
  }
  for (const event of observations) {
    if (event.kind === 'hook') {
      if (event.missing)
        issue(
          event,
          'missing-hook',
          `Anta's ${entryName(event.url)} used a renderer missing ${event.hook}.`,
        )
      else if (event.owner === 'preact' && event.defaultReact)
        issue(
          event,
          'incompatible-hook',
          `Anta used React's ${event.hook} during a Preact render. Pass the Preact hooks used by the wrappers to configure().`,
        )
      continue
    }
    if (event.kind !== 'project') continue
    if (event.factory === 'invalid') {
      issue(
        event,
        'invalid-factory',
        'Anta invoked a renderer factory that is not a function.',
      )
      continue
    }
    const same = (candidate: Observation) => key(event) === key(candidate)
    const context = configs.filter(
      (candidate) => candidate.context === event.context,
    )
    const own = context.filter(same)
    const compatible = (candidate: typeof event) =>
      candidate.owner !== 'unknown' &&
      candidate.owner === candidate.factory &&
      (candidate.owner !== 'preact' ||
        !candidate.usesFragment ||
        candidate.fragment === 'function')
    if (compatible(event)) {
      verified.add(key(event))
      continue
    }
    if (
      event.owner === 'preact' &&
      event.factory === 'preact' &&
      event.usesFragment &&
      event.fragment === 'react'
    ) {
      issue(
        event,
        'incompatible-fragment',
        "Anta's Preact factory retained React's Fragment. Pass Preact's Fragment to configure().",
      )
      continue
    }
    if (
      event.owner === 'unknown' ||
      event.factory === 'unknown' ||
      event.owner === event.factory
    )
      continue
    const compatibleConfig = (candidate: (typeof configs)[number]) =>
      event.owner === candidate.factory &&
      (event.owner !== 'preact' || candidate.fragment === 'function')
    const earlier = (candidate: Observation) =>
      observations.indexOf(candidate) < observations.indexOf(event)
    const correctedLate =
      own.some(
        (candidate) => !earlier(candidate) && compatibleConfig(candidate),
      ) ||
      (own.length > 0 &&
        projects.some(
          (candidate) =>
            same(candidate) && !earlier(candidate) && compatible(candidate),
        ))
    if (correctedLate) {
      issue(
        event,
        'configured-late',
        'Anta rendered with an incompatible factory before configure() took effect.',
      )
    } else if (
      !own.length &&
      context.some(
        (candidate) => earlier(candidate) && compatibleConfig(candidate),
      )
    ) {
      issue(
        event,
        'wrong-instance',
        `Anta rendered with an incompatible factory from the ${entryName(event.url)}. Call configure() on the same Anta instance as the wrappers.`,
      )
    } else if (
      !own.length &&
      event.factory === 'react' &&
      (event.owner === 'preact' || event.owner === 'custom-dom')
    ) {
      issue(
        event,
        'missing-configure',
        event.owner === 'custom-dom'
          ? 'Anta returned a React element where the app needed a DOM node. Configure the Anta instance with the DOM renderer.'
          : 'Anta wrappers rendered under Preact with the default React factory. Configure the Anta instance used by the wrappers.',
      )
    } else {
      issue(
        event,
        'incompatible-factory',
        `Anta used a ${event.factory} factory in a ${event.owner} render.`,
      )
    }
  }
  const instances = [...new Set(observations.map(key))].map((instance) => {
    const events = observations.filter((event) => key(event) === instance)
    const [{ url, realm }] = events
    const projections = events.filter((event) => event.kind === 'project')
    const configurations = events.filter((event) => event.kind === 'configure')
    return {
      realm,
      entry: entryName(url),
      script: url,
      offset: Number(events[0].instance.split(':')[1]),
      configurations: configurations.map(
        ({ factory, fragment, defaultHooks }) => ({
          factory,
          fragment,
          defaultHooks,
        }),
      ),
      hooks: [
        ...new Set(
          events.flatMap((event) =>
            event.kind === 'hook' ? [event.hook] : [],
          ),
        ),
      ],
      renderers: [...new Set(projections.map(({ owner }) => owner))],
      factories: [...new Set(projections.map(({ factory }) => factory))],
      fragments: [...new Set(projections.map(({ fragment }) => fragment))],
    }
  })
  return {
    status: issues.size
      ? 'failed'
      : verified.size
        ? 'passed'
        : observations.length || unavailable
          ? 'indeterminate'
          : 'unobserved',
    instances,
    issues: [...issues.values()],
    ...(unavailable && { incomplete: true }),
  }
}

export function unavailableRenderer() {
  return summarizeRenderer([], true)
}
