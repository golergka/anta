import { createRequire } from 'node:module'
import type { AnyNode, CallExpression, Function as AstFunction } from 'acorn'

const { parse } = createRequire('/opt/benchmark/package.json')(
  'acorn',
) as typeof import('acorn')

type ProbeKind = 'defaults' | 'configure' | 'project' | 'hook'
type Site = {
  offset: number
  instance: number
  kind: ProbeKind
  fields: string
}
type Range = { start: number; end: number; family: 'preact' | 'react' }
type DomSink = {
  start: number
  end: number
  argumentStart: number
  argumentEnd: number
}
type Ast = AnyNode

function isNode(value: unknown): value is Ast {
  return (
    value !== null &&
    typeof value === 'object' &&
    'type' in value &&
    'start' in value &&
    'end' in value
  )
}

function identifier(value: Ast | null | undefined): string | undefined {
  return value?.type === 'Identifier' ? value.name : undefined
}

function functionNode(value: Ast): value is Ast & AstFunction {
  return (
    value.type === 'FunctionDeclaration' ||
    value.type === 'FunctionExpression' ||
    value.type === 'ArrowFunctionExpression'
  )
}

function children(entry: Ast): Ast[] {
  return Object.values(entry).flatMap((value) => {
    if (Array.isArray(value)) return value.filter(isNode)
    return isNode(value) ? [value] : []
  })
}

function inScope(root: Ast): Ast[] {
  const entries: Ast[] = []
  const pending = [root]
  while (pending.length) {
    const entry = pending.pop()!
    entries.push(entry)
    if (entry === root || !functionNode(entry)) pending.push(...children(entry))
  }
  return entries
}

function member(entry: Ast | null | undefined, property: string) {
  if (
    entry?.type === 'MemberExpression' &&
    !entry.computed &&
    identifier(entry.property) === property
  )
    return entry.object
}

// Identify the frame that actually consumes an Anta projection. The minified
// Preact diff and React hook-render functions retain these property names.
function frameFamily(
  fn: AstFunction,
  body: string,
): Range['family'] | undefined {
  if (
    fn.params.length >= 5 &&
    body.includes('getDerivedStateFromProps') &&
    body.includes('componentDidMount') &&
    /(?:\.constructor\s*(?:!==?|===?)|(?:!==?|===?)\s*[$\w]+\.constructor)/.test(
      body,
    )
  )
    return 'preact'
  if (
    fn.params.length >= 5 &&
    /\.memoizedState\s*=\s*null/.test(body) &&
    /\.updateQueue\s*=\s*null/.test(body) &&
    /\.lanes\s*=\s*0/.test(body)
  )
    return 'react'
}

function domSink(entry: Ast): DomSink | undefined {
  if (entry.type !== 'CallExpression') return
  const receiver = member(entry.callee, 'appendChild')
  const [argument] = entry.arguments
  if (!receiver || argument?.type !== 'CallExpression') return
  const documentBody = identifier(member(receiver, 'body')) === 'document'
  const documentQuery =
    receiver.type === 'CallExpression' &&
    ['querySelector', 'getElementById'].some(
      (method) => identifier(member(receiver.callee, method)) === 'document',
    )
  if (documentBody || documentQuery)
    return {
      start: entry.start,
      end: entry.end,
      argumentStart: argument.start,
      argumentEnd: argument.end,
    }
}

function probeSites(ast: Ast, source: string) {
  const sites: Site[] = []
  const owners: Range[] = []
  const sinks: DomSink[] = []
  const text = (entry: { start: number; end: number }) =>
    source.slice(entry.start, entry.end)
  const scopes = [ast]

  while (scopes.length) {
    const entries = inScope(scopes.pop()!)
    for (const entry of entries) {
      const sink = domSink(entry)
      if (sink) sinks.push(sink)
    }
    const functions = entries.filter(functionNode)
    for (const fn of functions) {
      scopes.push(fn.body)
      const family = frameFamily(fn, text(fn.body))
      if (family) owners.push({ start: fn.start, end: fn.end, family })
    }

    const declarations = entries.filter(
      (entry) => entry.type === 'VariableDeclarator',
    )
    for (const factory of declarations) {
      const provider = member(factory.init, 'createElement')
      const factoryName = identifier(factory.id)
      if (!provider || !factoryName) continue
      const react = text(provider)
      if (!/^[\w$]+(?:\.[\w$]+)*$/.test(react)) continue
      const fragment = declarations.find((entry) => {
        const base = member(entry.init, 'Fragment')
        return base && text(base) === react
      })
      const fragmentName = identifier(fragment?.id)
      if (!fragmentName) continue

      const instance = factory.start
      const kernel: Site[] = [
        {
          offset: provider.start,
          instance,
          kind: 'defaults',
          fields: `[${react}]`,
        },
      ]

      for (const fn of functions) {
        if (!fn.params.length) continue
        const start =
          fn.body.type === 'BlockStatement' && fn.body.body[0]
            ? fn.body.body[0].start
            : fn.body.start
        const first = identifier(fn.params[0])
        if (!first) continue
        const second = identifier(fn.params[1])
        const body = inScope(fn.body)
        const assigns = (state: string, parameter: string | undefined) =>
          parameter !== undefined &&
          body.some(
            (entry) =>
              entry.type === 'AssignmentExpression' &&
              entry.operator === '=' &&
              identifier(entry.left) === state &&
              identifier(entry.right) === parameter,
          )
        if (assigns(factoryName, first) && assigns(fragmentName, second)) {
          const third = fn.params[2]
          const hooks = identifier(
            third?.type === 'AssignmentPattern' ? third.left : third,
          )
          kernel.push({
            offset: start,
            instance,
            kind: 'configure',
            fields: `[${first},${second},${hooks ?? 'void 0'}]`,
          })
        }

        // Anta's jsx/jsxs projections unpack children and call the factory
        // with the requested type, with and without a children argument.
        const projectCalls = body.filter(
          (entry): entry is CallExpression =>
            entry.type === 'CallExpression' &&
            identifier(entry.callee) === factoryName &&
            identifier(entry.arguments[0]) === first,
        )
        if (
          fn.params.length === 3 &&
          projectCalls.some(({ arguments: args }) => args.length === 2) &&
          projectCalls.some(({ arguments: args }) => args.length === 3) &&
          body.some(
            (entry) =>
              entry.type === 'ObjectPattern' &&
              entry.properties.some(
                (prop) =>
                  prop.type === 'Property' &&
                  identifier(prop.key) === 'children',
              ),
          )
        ) {
          kernel.push({
            offset: start,
            instance,
            kind: 'project',
            fields: `[${factoryName},void 0,${first}]`,
          })
        }

        const missingHook = body.find(
          (entry) =>
            entry.type === 'ThrowStatement' &&
            text(entry).includes('Anta: the configured renderer is missing'),
        )
        if (missingHook) {
          kernel.push({
            offset: missingHook.start,
            instance,
            kind: 'hook',
            fields: `[${first},void 0,true]`,
          })
          for (const entry of body) {
            if (entry.type !== 'ReturnStatement') continue
            const hook = identifier(entry.argument)
            if (hook)
              kernel.push({
                offset: entry.start,
                instance,
                kind: 'hook',
                fields: `[${first},${hook},false]`,
              })
          }
        }
      }
      if (kernel.some(({ kind }) => kind === 'project')) sites.push(...kernel)
    }
  }
  return { sites, owners, sinks }
}

export function rendererProbes(
  source: string,
  capture: string,
  script: string,
) {
  if (
    !(source.includes('createElement') && source.includes('Fragment')) &&
    !source.includes('getDerivedStateFromProps') &&
    !source.includes('memoizedState') &&
    !source.includes('appendChild')
  )
    return { probes: [], owners: [], sinks: [] }
  let ast: Ast
  try {
    ast = parse(source, {
      ecmaVersion: 'latest',
      sourceType: 'module',
      allowReturnOutsideFunction: true,
      allowHashBang: true,
    })
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
    return { probes: [], owners: [], sinks: [] }
  }
  const { sites, owners, sinks } = probeSites(ast, source)
  return {
    owners,
    sinks,
    probes: sites.map(({ offset, instance, kind, fields }) => ({
      offset,
      expression: `(()=>{try{globalThis[${JSON.stringify(capture)}]?.(${JSON.stringify(
        kind,
      )},${JSON.stringify(`${script}:${instance}`)},${fields})}catch{}return false})()`,
    })),
  }
}
