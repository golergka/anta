#!/usr/bin/env node
import { readdirSync, statSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageName = '@antadesign/anta'
const usage = `Usage:
  anta-doctor <Anta import> [<Anta import> ...]
    Check paths and common import conflicts in the installed package.
  anta-doctor --browser
    Print a check to paste into DevTools on a rendered page.`

function checkPage(tags, interactiveTags) {
  const elements = document.querySelectorAll(tags.join(','))
  if (!elements.length) return ['No Anta elements found in this page. Open the affected view and run the check again.']

  const missing = new Set()
  const interactive = new Set(interactiveTags)
  for (const element of elements) {
    if (interactive.has(element.localName) && !element.matches(':defined')) {
      missing.add(element.localName)
    }
  }
  const findings = [...missing].sort().map(tag =>
    `<${tag}> is unregistered. Import "@antadesign/anta/elements/${tag}" in the browser entry.`
  )
  if (!getComputedStyle(elements[0]).getPropertyValue('--anta-seed-brand').trim()) {
    findings.push('The first Anta element has no --anta-seed-brand token. For default styles, load "@antadesign/anta/bundle.css" or "@antadesign/anta/tokens.css".')
  }
  return findings.length ? findings : ['Mounted Anta elements passed the registration and shared token checks.']
}

function browserCheck() {
  const files = readdirSync(new URL('../dist/elements/', import.meta.url))
  const tags = files.filter(file => /^a-[a-z-]+\.js$/.test(file)).map(file => file.slice(0, -3))
  const interactive = files.filter(file => file.endsWith('.impl.js')).map(file => file.slice(0, -8))
  console.log(`(${checkPage})(${JSON.stringify(tags)}, ${JSON.stringify(interactive)})`)
}

function hasImportTarget(specifier) {
  try {
    const path = fileURLToPath(import.meta.resolve(specifier))
    // Node can resolve wildcard exports even when their targets are missing.
    // Check the filename case too, for projects that build on Linux.
    return statSync(path).isFile() && readdirSync(dirname(path)).includes(basename(path))
  } catch (error) {
    if (!['ERR_PACKAGE_PATH_NOT_EXPORTED', 'ERR_INVALID_MODULE_SPECIFIER', 'ENOENT', 'ENOTDIR'].includes(error.code)) {
      throw error
    }
    return false
  }
}

function checkImports(specifiers) {
  const imports = new Set()
  for (const specifier of specifiers) {
    const path = specifier.split('?')[0]
    if (path !== packageName && !path.startsWith(`${packageName}/`)) {
      console.error(`${JSON.stringify(specifier)} is not an Anta import. Pass an import from "${packageName}".`)
      process.exitCode = 1
    } else if (!hasImportTarget(path)) {
      console.error(`${JSON.stringify(specifier)} has no matching file in this Anta version. Check the path and letter case in Anta's installed docs.`)
      process.exitCode = 1
    } else if (specifier === path) {
      imports.add(path.slice(packageName.length))
    }
  }
  if (imports.has('/bundle.css')) {
    const duplicates = [...imports].filter(path =>
      /^\/(?:tokens\.css$|reset\.css$|elements(?:\/|$)|components\/.*\.css$)/.test(path)
    )
    if (duplicates.length) {
      console.warn(`bundle.css overlaps with ${duplicates.map(path => packageName + path).join(', ')}. Use one set of styles in the browser entry.`)
    }
  }
  if (imports.has('/bundle') && ['', '/components', '/jsx-runtime'].some(path => imports.has(path))) {
    console.warn('The bundle and granular JSX entries have separate renderer state. If you call configure(), import it from the same entry as your components.')
  }
  if (!process.exitCode) console.log('All supplied Anta import paths resolved.')
}

const args = process.argv.slice(2)
if (!args.length || (args.length === 1 && ['--help', '-h'].includes(args[0]))) {
  console.log(usage)
} else if (args.length === 1 && args[0] === '--browser') {
  browserCheck()
} else if (args.some(arg => arg.startsWith('-'))) {
  console.error(usage)
  process.exitCode = 1
} else {
  checkImports(new Set(args))
}
