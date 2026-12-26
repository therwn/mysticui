<p align="center">
  <a href="https://mysticui.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/dark.png">
      <img src="assets/light.png" alt="React components that move as one" width="100%">
    </picture>
  </a>
</p>

# Mystic UI

React components that move as one. Built on [Base UI](https://base-ui.com) and Tailwind CSS v4, and copied into your project with the shadcn CLI, so the code is yours to change.

[Website](https://mysticui.com) · [Components](https://mysticui.com/components) · [Docs](https://mysticui.com/installation) · [Roadmap](https://mysticui.com/roadmap)

- **One spring.** Everything that opens, slides or counts moves the same way, and stands still for people who ask for less motion.
- **Two surfaces.** Deep or layered, picked with one attribute, in light and dark.
- **Three densities.** Compact, medium and spacious, for the whole page or one part of it.
- **Made for agents.** An MCP endpoint, a guide for every component, and a skill with the design rules.

## Install

You need React 19, Tailwind CSS v4 and a project set up with shadcn. Add the registry to `components.json`:

```json
"registries": { "@mystic": "https://mysticui.com/r/{name}.json" }
```

Then add what you need. The theme comes along:

```bash
npx shadcn@latest add @mystic/button
```

Pick a surface on the root element, `<html data-surface="deep">` or `"layered"`. The other steps are in the [installation guide](https://mysticui.com/installation).

## With an AI agent

```bash
claude mcp add --transport http mystic-ui https://mysticui.com/mcp
```

For Cursor and others, see [AI agents](https://mysticui.com/agents).

## Components

See them all, and try them, on [mysticui.com/components](https://mysticui.com/components). Here, the code is in [`registry/mystic/ui`](registry/mystic/ui) and the guides are in [`docs`](docs).

## About this repository

It holds the free part of Mystic UI and is copied from [mysticui.com](https://mysticui.com) several times a day. Mystic Pro and the website are not in it. Found something wrong? [Open an issue](https://github.com/therwn/mysticui/issues), or read [how to contribute](CONTRIBUTING.md).

## License

[MIT](LICENSE). Use it in as many projects as you like, also commercial ones.
