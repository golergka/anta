/** Generate source documentation links that survive TypeScript declaration emission. */

import { readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const guides = (await readdir(resolve(root, 'docs/components')))
  .filter(name => name.endsWith('.md'))
  .map(name => ({ key: name.slice(0, -3).replaceAll('-', ''), path: `docs/components/${name}` }))
  .sort((a, b) => b.key.length - a.key.length)

// These public names share a guide with their containing component family.
const families = { link: 'button', copy: 'button', calendar: 'inputdate', tab: 'tabs', tablist: 'tabs', tabpanel: 'tabs', toast: 'toaster' }

function guideFor(name) {
  const component = name.replace(/^a-/, '').replace(/\.impl$/, '').toLowerCase().replaceAll('-', '')
  const key = families[component] ?? component
  return guides.find(guide => key.startsWith(guide.key))?.path
}

const paths = [resolve(root, 'src/index.ts'), resolve(root, 'src/elements/index.ts'), resolve(root, 'src/toaster.ts')]
for (const directory of ['src/components', 'src/elements']) {
  for (const name of await readdir(resolve(root, directory))) {
    if (directory === 'src/components' ? /^[A-Z].*\.tsx$/.test(name) : /^a-.*\.impl\.ts$/.test(name)) {
      paths.push(resolve(root, directory, name))
    }
  }
}

let count = 0
for (const path of paths) {
  const original = await readFile(path, 'utf8')
  const source = ts.createSourceFile(path, original, ts.ScriptTarget.Latest, true)
  const ownGuide = guideFor(basename(path).replace(/\.tsx?$/, ''))
  const edits = []
  for (const node of source.statements) {
    const exported = ts.isExportDeclaration(node) || (ts.canHaveModifiers(node) &&
      ts.getModifiers(node)?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword))
    if (!exported) continue
    const module = ts.isExportDeclaration(node) && node.moduleSpecifier
    const guide = module && ts.isStringLiteral(module)
      ? guideFor(basename(module.text))
      : ownGuide
    if (!guide) continue
    const target = relative(dirname(path), resolve(root, guide)).replaceAll('\\', '/')
    const link = `@see [Component documentation](${target})`
    const doc = node.jsDoc?.at(-1)
    if (doc && !doc.getText(source).includes('@packageDocumentation')) {
      const text = doc.getText(source)
      const updated = text.includes('@see [Component documentation](')
        ? text.replace(/@see \[Component documentation\]\([^)]+\)/g, link)
        : text.replace(/\s*\*\/$/, `\n * ${link}\n */`)
      if (updated !== text) {
        edits.push({ start: doc.getStart(source), end: doc.end, text: updated.replace(/^\s*\*\s*@author[^\n]*\n/gm, '') })
      }
    } else {
      edits.push({ start: node.getStart(source), end: node.getStart(source), text: `/** ${link} */\n` })
    }
  }
  if (!edits.length) continue
  let updated = original
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    updated = updated.slice(0, edit.start) + edit.text + updated.slice(edit.end)
  }
  if (!/^\s*(?:\/\*|\/\/)/.test(original)) {
    updated = `/** ${basename(path)} defines Anta components and their public types. */\n\n${updated}`
  }
  await writeFile(path, updated)
  count++
}
console.log(`Updated component documentation links in ${count} source files`)
