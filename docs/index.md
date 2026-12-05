# Anta documentation

## Get started

In a browser app, import `@antadesign/anta/bundle.css` in the entry point.
Import components from `@antadesign/anta/bundle`.
If the entry point already loads the JavaScript bundle and its stylesheet,
you can also import JSX components from `@antadesign/anta`.
For server rendering, Preact, or granular imports, see
[Install and configure](./install-config.md).

## Find a component

| If you need to… | Use |
| --- | --- |
| Group content on a surface with a title or subtitle | [Card](./components/card.md#anatomy) |
| Put a button or other control in a card header | [Card header controls](./components/card.md#header-controls) |
| Show a profile image or initials | [Avatar](./components/avatar.md#initials) |
| Show a badge, short status, or count | [Tag](./components/tag.md#tone) |
| Explain a control on hover and keyboard focus | [Tooltip](./components/tooltip.md#hover-and-keyboard-focus) |
| Show a stack of independently dismissible notifications | [Toaster](./components/toaster.md#mount-the-region-drive-the-store) |
| Show a notice in the page layout | [Banner](./components/banner.md) |
| Switch between views with keyboard navigation | [Tabs and TabPanel](./components/tabs.md#panels) |
| Open a list of actions from a button | [Menu](./components/menu.md) |
| Collect text or a choice in a form | [Input](./components/input.md), [Select](./components/select.md) |
| Match a light or dark appearance | [Theming](./theming.md) |

Anta is designed for a clean DOM. Prefer the props and attributes exposed by each component over custom `className` or `style` definitions. Learn about Anta components from the documentation links and use them whenever they meet the need. For example, use `<Title>` instead of `<h1>` through `<h6>`, `<Text>` instead of a styled `<div>` or `<p>`, and `<Tooltip>` instead of an element's `title` attribute. Refer to each component's documentation page to learn about configuration, customization, and styling.

## Documentation

- [Overview](./overview.md)
- [Comparison](./comparison.md)
- [Install and configure](./install-config.md)
- [Normalization](./normalization.md)
- [Colors](./colors.md)
- [Theming](./theming.md)
- [Accessibility](./accessibility.md)
- [Credits](./credits.md)
- [Changelog](./changelog.md)

## Components

- [Loader](./components/loader.md)
- [Progress](./components/progress.md)
- [Tag](./components/tag.md)
- [Text](./components/text.md)
- [Title](./components/title.md)
- [Tooltip](./components/tooltip.md)

- [Avatar](./components/avatar.md)
- [Icon](./components/icon.md)

- [Breadcrumbs](./components/breadcrumbs.md)
- [Button](./components/button.md)
- [Checkbox](./components/checkbox.md)
- [Radio](./components/radio.md)
- [Slider](./components/slider.md)
- [Steps](./components/steps.md)
- [Switch](./components/switch.md)
- [Tabs](./components/tabs.md)

- [Input](./components/input.md)
- [InputAutocomplete](./components/input-autocomplete.md)
- [InputDate](./components/input-date.md)
- [InputTime](./components/input-time.md)
- [Select](./components/select.md)
- [SelectFaceted](./components/select-faceted.md)

- [Banner](./components/banner.md)
- [Card](./components/card.md)
- [Dialog](./components/dialog.md)
- [Expander](./components/expander.md)
- [Menu](./components/menu.md)
- [Toaster](./components/toaster.md)

- [Box](./components/box.md)
- [Capture](./components/capture.md)
- [Panel](./components/panel.md)

## Packages

- [Plot](./packages/plot.md)
- [Scatter](./packages/plot/scatter.md)
- [Line](./packages/plot/line.md)
- [Bar](./packages/plot/bar.md)
- [Area](./packages/plot/area.md)
- [Rect](./packages/plot/rect.md)
- [Rule](./packages/plot/rule.md)
- [Custom](./packages/plot/custom.md)
- [Virtual scroll](./packages/virtual-scroll.md)
- [Table](./packages/table.md)
- [Stickers](./packages/stickers.md)
