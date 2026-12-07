/** Add Node-compatible paths to the relative imports emitted by the package build. */

import { glob, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import ts from 'typescript'

const declarations = process.argv[2] === 'declarations'
const suffix = declarations ? '.d.ts' : '.js'
const files = await Array.fromAsync(glob(`dist/**/*${suffix}`), file => resolve(file))
const emittedModules = new Set(files)

await Promise.all(files.map(async file => {
  const original = await readFile(file, 'utf8')
  const source = ts.createSourceFile(file, original, ts.ScriptTarget.Latest)
  const directory = dirname(file)
  const edits = []

  function link(specifier) {
    if (!specifier || !ts.isStringLiteralLike(specifier) || !/^\.{1,2}\//.test(specifier.text)) return

    const path = [specifier.text, `${specifier.text}/index`]
      .find(candidate => emittedModules.has(resolve(directory, candidate + suffix)))
    if (!path) return

    edits.push({
      start: specifier.getStart(source) + 1,
      end: specifier.getEnd() - 1,
      replacement: `${path}.js`,
    })
  }

  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      link(node.moduleSpecifier)
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      link(node.argument.literal)
    } else if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
      link(node.arguments[0])
    }
    ts.forEachChild(node, visit)
  }

  visit(source)
  if (!edits.length) return

  let linked = original
  for (const { start, end, replacement } of edits.reverse()) {
    linked = linked.slice(0, start) + replacement + linked.slice(end)
  }
  await writeFile(file, linked)
}))
