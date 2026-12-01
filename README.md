# @antadesign/anta

**Anta** is an opinionated design system. It provides
design tokens, declarative web components, and typed JSX wrappers. Use the same
components in React, Preact via compat, plain HTML, and custom JSX runtimes via
`configure()`.

## Find a component

The package includes Markdown guides for the installed version. Find components
by task in [the documentation index](./docs/index.md).

Use Anta components for common interface patterns:

```tsx
import { Avatar, Card, Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const initials = {
  headRadiusTop: { mode: 'off' },
  headRadiusBottom: { mode: 'off' },
  bodyBorderRadius: { mode: 'off' },
} as const

<Avatar name="Jamie Doe" generator={initials} />
<Card header="Storage" subtitle="This month">24 GB used</Card>
<Tag tone="success">Passed</Tag>
```

The [Avatar](./docs/components/avatar.md), [Card](./docs/components/card.md),
and [Tag](./docs/components/tag.md) guides show their options and behavior.

## License

Anta is [MIT licensed](./LICENSE.md), with one exception: the Antithesis theme
(`@antadesign/anta/theme-antithesis.css`) is copyright Antithesis Operations LLC
and has a [separate license](./theme-antithesis-license.md). Noncommercial use is
free. Commercial use of the theme requires prior written permission through
the [Antithesis contact page](https://antithesis.com/company/contact/).
Antune and the default styles remain available under MIT.

## Optional agent setup

Append this section to your application's agent instruction file, such as
`AGENTS.md`, `CLAUDE.md`, or your tool's equivalent. Keep existing project rules:

```md
## Anta

Before Anta UI work, read
`node_modules/@antadesign/anta/docs/index.md`
and the pages relevant to the task.
Verify component names, imports, props, and event signatures against the
installed documentation and TypeScript declarations. Do not infer Anta APIs
from similarly named components in other libraries.
```

The path is relative to the application directory where Anta is installed.
Adjust it for your workspace or package-manager layout. Installing Anta does
not modify your agent configuration.

If a documented type differs from the installed `.d.ts` declarations, use the
declarations for the installed API.

For tools without local file access, provide the [web documentation index](https://anta.design/llms.txt)
and your installed Anta version. Web documentation may describe a newer release.
