import { access, mkdir, writeFile } from 'node:fs/promises'

// List the interactive tags rendered by each wrapper, including the tags
// rendered by nested wrappers. Each bridge shares the original JSX component.
const menuItem = 'menu-item checkbox radio switch'
const select = `input button ${menuItem} menu menu-group menu-separator tooltip`
const registrations = {
  Avatar: 'avatar',
  Banner: 'banner button',
  Box: 'box',
  Breadcrumbs: `button copy ${menuItem} menu`,
  Button: 'button',
  ButtonCopy: 'copy button',
  Calendar: `calendar button ${menuItem} menu tooltip`,
  Capture: 'capture',
  Card: 'text',
  Checkbox: 'checkbox',
  Dialog: 'dialog button',
  Expander: 'expander',
  Input: 'input button',
  InputAutocomplete: `input button ${menuItem} menu`,
  InputDate: `input input-time ${menuItem} menu calendar button tooltip`,
  InputTime: 'input-time button',
  Menu: 'menu-item menu',
  MenuGroup: 'menu-group',
  MenuItem: menuItem,
  MenuItemCopy: `${menuItem} copy`,
  MenuSeparator: 'menu-separator',
  Panel: 'panel',
  RadioGroup: 'radio radio-group',
  Select: select,
  SelectFaceted: select,
  Slider: 'slider',
  Steps: 'tab tabs tabpanel tooltip',
  Switch: 'switch',
  Tab: 'tab tooltip',
  TabList: 'tab tabs tabpanel tooltip',
  TabPanel: 'tabpanel',
  Tabs: 'tab tabs tabpanel tooltip',
  Text: 'text tooltip button',
  Title: 'tooltip',
  Toast: 'toast',
  Toaster: 'toast toaster banner button',
  Tooltip: 'tooltip',
}

await mkdir('dist/browser', { recursive: true })
const entries = Object.entries(registrations)
await Promise.all(entries.map(async ([name, tags]) => {
  const elements = tags.split(' ').map(tag => ({
    tag: `a-${tag}`,
    binding: `register_a_${tag.replaceAll('-', '_')}`,
    path: `../elements/a-${tag}.impl.js`,
  }))
  for (const { path } of elements) await access(new URL(`../dist/browser/${path}`, import.meta.url))
  // Application-owned definitions must not acquire Anta's delegated handlers.
  const calls = elements.map(({ tag, binding }) => `    if (!customElements.get('${tag}')) ${binding}()`).join('\n')
  const condition = {
    Button: ' && props.href == null',
    Title: ' && lineClamp(props.truncate) != null',
  }[name] ?? ''
  await writeFile(`dist/browser/${name}.js`, [
    `import { ${name} as component } from '../components/${name}.js'`,
    "import { jsx } from '../jsx-runtime.js'",
    ...(name === 'Tooltip' ? ["import { markTooltipComponent } from '../components/Tooltip.js'"] : []),
    ...(name === 'Toast' ? ["import { markToastComponent } from '../components/Toast.js'"] : []),
    ...(name === 'Title' ? ["import { lineClamp } from '../anta_helpers.js'"] : []),
    ...elements.map(({ binding, path }) => `import { ${binding} } from '${path}'`),
    '',
    'let registered = false',
    `export function ${name}(props) {`,
    // A worker bundler can pick the browser condition without providing a DOM.
    "  if (typeof HTMLElement === 'undefined' || typeof customElements === 'undefined') return component(props)",
    `  if (!registered${condition}) {`,
    calls,
    '    registered = true',
    '  }',
    '  return jsx(component, props)',
    '}',
    ...(name === 'Tooltip' ? ['markTooltipComponent(Tooltip)'] : []),
    ...(name === 'Toast' ? ['markToastComponent(Toast)'] : []),
    ...(name === 'Toaster' ? ["Object.defineProperty(Toaster, 'manager', Object.getOwnPropertyDescriptor(component, 'manager'))"] : []),
    '',
  ].join('\n'))
}))

await writeFile('dist/browser/index.js', [
  "export * from '../index.js'",
  ...entries.map(([name]) => `export { ${name} } from './${name}.js'`),
  '',
].join('\n'))
