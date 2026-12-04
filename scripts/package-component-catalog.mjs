// Public JSX exports, their task descriptions, and their package documentation.
// Keep this list in sync with src/index.ts and the component pages.
export const components = [
  ['Avatar', 'Show a generated or supplied avatar.', 'avatar'],
  ['Banner', 'Show a persistent message or alert.', 'banner'],
  ['Box', 'Arrange content and observe its layout.', 'box'],
  ['Breadcrumbs', 'Show a path through a hierarchy.', 'breadcrumbs'],
  ['Button', 'Trigger an action or navigate to a link.', 'button'],
  ['ButtonCopy', 'Copy a value to the clipboard from a button.', 'button'],
  ['Calendar', 'Choose a date from a visible month grid.', 'input-date#calendar'],
  ['Capture', 'Handle pointer, pan, and wheel input.', 'capture'],
  ['Card', 'Group related content in a surface.', 'card'],
  ['Checkbox', 'Choose an independent option or represent a mixed state.', 'checkbox'],
  ['Dialog', 'Show a modal dialog above the page.', 'dialog'],
  ['Expander', 'Reveal or hide a section of content.', 'expander'],
  ['Icon', 'Show a named icon.', 'icon'],
  ['Input', 'Enter text or other native input values.', 'input'],
  ['InputAutocomplete', 'Enter text and choose from suggestions.', 'input-autocomplete'],
  ['InputDate', 'Enter a date or select one from a calendar.', 'input-date'],
  ['InputTime', 'Enter a time of day.', 'input-time'],
  ['Loader', 'Show that work is in progress.', 'loader'],
  ['Menu', 'Show actions or links in an anchored menu.', 'menu'],
  ['MenuGroup', 'Group related menu items.', 'menu'],
  ['MenuItem', 'Add an action, link, or submenu to a menu.', 'menu'],
  ['MenuItemCopy', 'Copy a value from a menu item.', 'menu'],
  ['MenuSeparator', 'Separate groups of menu items.', 'menu'],
  ['Panel', 'Show content in an overlay panel.', 'panel'],
  ['Progress', 'Show the progress of a task.', 'progress'],
  ['RadioGroup', 'Choose one option from a visible set.', 'radio'],
  ['Select', 'Choose one or more options from a list.', 'select'],
  ['SelectFaceted', 'Filter a collection with multiple facets.', 'select-faceted'],
  ['Slider', 'Choose a numeric value or range.', 'slider'],
  ['Steps', 'Show the steps in a process.', 'steps'],
  ['Switch', 'Turn a setting on or off.', 'switch'],
  ['TabPanel', 'Show the content associated with a tab.', 'tabs'],
  ['Tabs', 'Choose between related views.', 'tabs'],
  ['Tag', 'Label or categorize an item.', 'tag'],
  ['Text', 'Show text with typography and optional expansion.', 'text'],
  ['Title', 'Show a heading with typography.', 'title'],
  ['Toaster', 'Show temporary notifications.', 'toaster'],
  ['Tooltip', 'Show supplemental information for a target.', 'tooltip'],
]

export function renderComponentCatalog() {
  const rows = components.map(([name, purpose, doc]) => {
    const [page, hash] = doc.split('#')
    return `| \`${name}\` | ${purpose} | [${page}](./components/${page}.md${hash ? `#${hash}` : ''}) |`
  })
  return `# Component catalog\n\nSearch this file for a task or component name. Each component is a named JSX export from the full bundle:\n\n\`\`\`tsx\nimport { Button } from '@antadesign/anta/bundle'\nimport '@antadesign/anta/bundle.css'\n\`\`\`\n\nReplace \`Button\` with the component name in the table. Open its local documentation for props, examples, and usage constraints. See [Install and configure](./install-config.md) for setup and other import routes.\n\n| Export | Purpose | Local documentation |\n| --- | --- | --- |\n${rows.join('\n')}\n`
}
