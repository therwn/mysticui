<p align="center">
  <a href="https://mysticui.com">
    <picture>
      <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: no-preference)" srcset="assets/cover-dark.webp">
      <source media="(prefers-color-scheme: dark)" srcset="assets/cover-dark-still.webp">
      <source media="(prefers-reduced-motion: reduce)" srcset="assets/cover-light-still.webp">
      <img src="assets/cover-light.webp" alt="Mystic UI: React components that move as one" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://mysticui.com/components"><b>Components</b></a> &nbsp;·&nbsp;
  <a href="https://mysticui.com/installation"><b>Docs</b></a> &nbsp;·&nbsp;
  <a href="https://mysticui.com/roadmap"><b>Roadmap</b></a> &nbsp;·&nbsp;
  <a href="https://mysticui.com/changelog"><b>Changelog</b></a>
</p>

Mystic UI is a component library for React and Tailwind CSS, built on [Base UI](https://base-ui.com). The shadcn CLI copies the code into your project, and from then on it is yours to change.

## Install

You need React 19, Tailwind CSS v4 and a project set up with shadcn. Add the registry to `components.json`:

```json
"registries": { "@mystic": "https://mysticui.com/r/{name}.json" }
```

Then add a component. The theme comes with it:

```bash
npx shadcn@latest add @mystic/button
```

```tsx
import { Button } from "@/components/mystic/button"

export default function Page() {
  return <Button>Save</Button>
}
```

The [installation guide](https://mysticui.com/installation) has the remaining steps.

## Components

<p>
  <a href="https://mysticui.com/components">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/components-dark.webp">
      <img src="assets/components-light.webp" alt="Calendar, file upload, progress, fields, switches and other components" width="100%">
    </picture>
  </a>
</p>

Try all of them on [mysticui.com](https://mysticui.com/components).

- **Motion:** one spring for everything that opens, slides or counts. It respects reduced motion.
- **Surfaces:** deep or layered, in light and dark.
- **Density:** compact, medium or spacious, for a whole page or one part of it.
- **Accessibility:** keyboard, focus and screen reader support from Base UI.

## AI agents

The MCP server gives your agent the guide, the props and the design rules of every component:

```bash
claude mcp add --transport http mystic-ui https://mysticui.com/mcp
```

For Grok Build and other tools, see [AI agents](https://mysticui.com/agents).

## In this repository

- [`registry/mystic`](registry/mystic) holds the code of the free components.
- [`docs`](docs) holds a guide for each one, and the [design rules](docs/guidelines.md).

Both are copied from [mysticui.com](https://mysticui.com) several times a day. The components of [Mystic Pro](https://mysticui.com/pro) are not in here.

Something does not work? [Open an issue](https://github.com/therwn/mysticui/issues/new/choose) or read [how to contribute](CONTRIBUTING.md).

## License

[MIT](LICENSE)
