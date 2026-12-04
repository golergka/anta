import { readFileSync } from 'node:fs'
import { posix as path } from 'node:path'
import ts from 'typescript'

const extensions = [
  '.tsx',
  '.ts',
  '.jsx',
  '.js',
  '.mjs',
  '.cjs',
  '.mts',
  '.cts',
]
const prefix = '@antadesign/anta/'

function literalTruth(node) {
  if (ts.isParenthesizedExpression(node)) return literalTruth(node.expression)
  if (ts.isStringLiteralLike(node)) return Boolean(node.text)
  if (ts.isNumericLiteral(node)) return Boolean(Number(node.text))
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (
    node.kind === ts.SyntaxKind.FalseKeyword ||
    node.kind === ts.SyntaxKind.NullKeyword
  )
    return false
  if (
    ts.isPrefixUnaryExpression(node) &&
    node.operator === ts.SyntaxKind.ExclamationToken
  ) {
    const truth = literalTruth(node.operand)
    if (truth !== undefined) return !truth
  }
}

function walkLive(node, visit) {
  visit(node)
  if (ts.isIfStatement(node) || ts.isConditionalExpression(node)) {
    const isIf = ts.isIfStatement(node)
    const condition = isIf ? node.expression : node.condition
    const truth = literalTruth(condition)
    const yes = isIf ? node.thenStatement : node.whenTrue
    const no = isIf ? node.elseStatement : node.whenFalse
    walkLive(condition, visit)
    if (truth !== false) walkLive(yes, visit)
    if (truth !== true && no) walkLive(no, visit)
    return
  }
  if (ts.isBinaryExpression(node)) {
    const operator = node.operatorToken.kind
    const truth = literalTruth(node.left)
    if (
      (operator === ts.SyntaxKind.AmpersandAmpersandToken && truth === false) ||
      (operator === ts.SyntaxKind.BarBarToken && truth === true)
    ) {
      walkLive(node.left, visit)
      return
    }
  }
  ts.forEachChild(node, (child) => walkLive(child, visit))
}

function identifier(node) {
  if (node && ts.isIdentifier(node)) return node.text
}

function jsxAttribute(node, name) {
  const attr = node.attributes.properties.find(
    (prop) => ts.isJsxAttribute(prop) && identifier(prop.name) === name,
  )
  const value = attr?.initializer
  return value && ts.isJsxExpression(value) ? value.expression : value
}

function stylesheetBindings(ast) {
  // Asset imports are strings until the app uses them as styles. This scan
  // finds source-level routing evidence; the browser checks applied styles.
  const text = new Set()
  const urls = new Set()
  walkLive(ast, (node) => {
    if (
      ts.isJsxElement(node) &&
      identifier(node.openingElement.tagName) === 'style'
    ) {
      for (const child of node.children) {
        if (ts.isJsxExpression(child)) text.add(identifier(child.expression))
      }
    }
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      identifier(node.tagName) === 'link'
    ) {
      const rel = jsxAttribute(node, 'rel')
      if (rel && ts.isStringLiteral(rel) && rel.text === 'stylesheet')
        urls.add(identifier(jsxAttribute(node, 'href')))
    }
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(node.left) &&
      ['innerHTML', 'textContent'].includes(node.left.name.text)
    )
      text.add(identifier(node.right))
    if (
      !ts.isCallExpression(node) ||
      !ts.isPropertyAccessExpression(node.expression)
    )
      return
    const method = node.expression.name.text
    if (['replace', 'replaceSync'].includes(method))
      text.add(identifier(node.arguments[0]))
    const [, properties] = node.arguments
    if (
      method === 'assign' &&
      identifier(node.expression.expression) === 'Object' &&
      properties &&
      ts.isObjectLiteralExpression(properties)
    ) {
      const property = (name) =>
        properties.properties.find(
          (entry) => ts.isPropertyAssignment(entry) && entry.name.text === name,
        )?.initializer
      text.add(identifier(property('textContent')))
      text.add(identifier(property('innerHTML')))
      const rel = property('rel')
      if (rel && ts.isStringLiteralLike(rel) && rel.text === 'stylesheet')
        urls.add(identifier(property('href')))
    }
  })
  return { text, urls }
}

function importedAsset(specifier) {
  const [entry, query] = specifier.split('?')
  if (!query) return
  const flags = new URLSearchParams(query)
  if (flags.has('url')) return { entry, format: 'urls' }
  if (flags.has('raw') || flags.has('inline')) return { entry, format: 'text' }
}

function moduleImports(filename, source, options) {
  if (/\.[cm]?tsx?$/.test(filename)) {
    source = ts.transpileModule(source, {
      fileName: filename,
      compilerOptions: {
        target: ts.ScriptTarget.Latest,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.Preserve,
        verbatimModuleSyntax: options.verbatimModuleSyntax,
      },
    }).outputText
  }
  const ast = ts.createSourceFile(
    filename,
    source,
    ts.ScriptTarget.Latest,
    true,
  )
  const imports = []
  let stylesheetUses
  const add = (node, binding) => {
    if (!node || !ts.isStringLiteralLike(node)) return
    const asset = importedAsset(node.text)
    if (!asset) {
      imports.push(node.text)
    } else if (binding && asset.entry.endsWith('.css')) {
      stylesheetUses ??= stylesheetBindings(ast)
      if (stylesheetUses[asset.format].has(binding)) imports.push(asset.entry)
    }
  }
  walkLive(ast, (node) => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause
      const bindings = clause?.namedBindings
      if (
        !clause?.isTypeOnly &&
        (clause?.name ||
          !bindings ||
          !ts.isNamedImports(bindings) ||
          bindings.elements.some((binding) => !binding.isTypeOnly))
      )
        add(node.moduleSpecifier, identifier(clause?.name))
    } else if (ts.isExportDeclaration(node)) {
      const clause = node.exportClause
      if (
        !node.isTypeOnly &&
        (!clause ||
          !ts.isNamedExports(clause) ||
          clause.elements.some((binding) => !binding.isTypeOnly))
      )
        add(node.moduleSpecifier)
    } else if (
      ts.isImportEqualsDeclaration(node) &&
      !node.isTypeOnly &&
      ts.isExternalModuleReference(node.moduleReference)
    ) {
      add(node.moduleReference.expression)
    } else if (ts.isCallExpression(node)) {
      const fn = node.expression
      if (
        fn.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(fn) && fn.text === 'require')
      )
        add(node.arguments[0])
    }
  })
  return imports
}

function cssImports(source) {
  // Skip comments and whole quoted strings so a string containing @import is
  // inert. Each stylesheet import consumes its own quoted or url() operand.
  const tokens =
    /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@import\s+(?:url\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)|"([^"]+)"|'([^']+)')/gi
  return [...source.matchAll(tokens)].flatMap((match) => {
    const specifier = match.slice(1).find(Boolean)
    return specifier ? [specifier] : []
  })
}

function resolveSource(specifier, from, files) {
  const reference = specifier.split(/[?#]/, 1)[0]
  let candidate
  if (reference.startsWith('/')) candidate = reference.slice(1)
  else if (reference.startsWith('.'))
    candidate = path.join(path.dirname(from), reference)
  else return
  const stem = candidate.replace(/\.(?:m?js|cjs)$/, '')
  return [
    candidate,
    ...extensions.map((extension) => stem + extension),
    ...extensions.map((extension) => path.join(candidate, 'index' + extension)),
  ].find((file) => Object.hasOwn(files, file))
}

function appImports({ files, htmlEntries }) {
  const config = ts.parseConfigFileTextToJson(
    'tsconfig.json',
    files['tsconfig.json'] ?? '{}',
  ).config
  const options = ts.convertCompilerOptionsFromJson(
    config?.compilerOptions ?? {},
    '/',
  ).options
  const host = {
    getCurrentDirectory: () => '/',
    fileExists: (filename) => Object.hasOwn(files, filename.slice(1)),
    readFile: (filename) => files[filename.slice(1)],
  }
  const imported = new Set()
  const visited = new Set()
  function read(specifier, from) {
    if (importedAsset(specifier)) return
    if (specifier.startsWith(prefix)) {
      imported.add(specifier.slice(prefix.length))
      return
    }
    const file =
      resolveSource(specifier, from, files) ??
      ts
        .resolveModuleName(specifier, '/' + from, options, host)
        .resolvedModule?.resolvedFileName.slice(1)
    if (!file || visited.has(file)) return
    visited.add(file)
    if (file.endsWith('.css')) {
      for (const target of cssImports(files[file])) read(target, file)
    } else if (extensions.includes(path.extname(file))) {
      for (const target of moduleImports(file, files[file], options))
        read(target, file)
    }
  }
  for (const specifier of htmlEntries) read(specifier, 'index.html')
  if (!htmlEntries.length) {
    const pkg = ts.parseConfigFileTextToJson(
      'package.json',
      files['package.json'] ?? '{}',
    ).config
    // Next's layout and home-page modules are implicit entry points.
    if (pkg?.dependencies?.next || pkg?.devDependencies?.next) {
      for (const root of ['', 'src/']) {
        for (const slug of [
          'app/layout',
          'app/page',
          'pages/_app',
          'pages/index',
        ]) {
          read('/' + root + slug, '')
        }
      }
    }
  }
  return [...imported].sort()
}

console.log(JSON.stringify(appImports(JSON.parse(readFileSync(0, 'utf8')))))
