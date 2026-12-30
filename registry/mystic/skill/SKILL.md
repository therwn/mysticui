---
name: mystic-ui
description: Rules for building interfaces with Mystic UI (the @mystic shadcn registry). Use when making a site or a landing page after these rules, and when adding, editing or reviewing UI in a project that has mystic.css tokens (--mystic-*), data-surface, data-density, or components installed from @mystic.
---

# Mystic UI

React components on Base UI and Tailwind CSS v4, installed as source with the shadcn CLI. The look is quiet: soft depth, faint edges, one spring. Motion and spacing carry the interface, not color.

## Before you write UI

1. Check whether Mystic has the component: `find_components` on the mystic-ui MCP server looks for it by task, and [Choosing a component](rules/choosing.md) says which one fits. Install it instead of building your own: `npx shadcn@latest add @mystic/<name>`.
2. Read the component's guide: `get_component` on the mystic-ui MCP server, or `references/<name>.md` beside this file. Do not guess props. They differ from shadcn/ui, see [Where it differs from shadcn/ui](rules/shadcn.md).
3. Import from `@/components/mystic/<name>`. A `components/ui/button` in the same project is a different button, from shadcn/ui. Do not mix the two on one screen.
4. If Mystic does not have the component, build it from the tokens and utilities: [Building your own parts](rules/building.md).

## The rules by topic

Open them with your tool for files, no shell is needed. Read the first two before the first screen of a task, and each of the others when its line fits what you do. What they say is not in the guides of the components.

| Topic | When to read it |
|---|---|
| [Choosing a component](rules/choosing.md) | Always: which control, what opens, lists, navigation |
| [Spacing and sizes](rules/layout.md) | Always: the page, cards, corners, gaps, text sizes |
| [Where it differs from shadcn/ui](rules/shadcn.md) | Before you use a component you know from shadcn/ui, and to see in one line what each one takes |
| [Sites and landing pages](rules/sites.md) | A page to present something |
| [The first screen](rules/first-screen.md) | With it |
| [Real content](rules/content.md) | Names, texts, numbers, sample data |
| [Theme and surface](rules/surfaces.md) | Setting up the root layout, dark theme, density, a ground or an edge of your own, right to left |
| [Tokens](rules/tokens.md) | Any class or CSS of your own: colors, sizes, corners, the `mystic-*` utilities |
| [Building your own parts](rules/building.md) | Mystic does not have the component |
| [Motion and icons](rules/motion.md) | Anything of your own that moves, opens or has an icon |
| [Loading and results](rules/feedback.md) | Waiting, success, errors and their words, empty lists, deleting |
| [Forms and buttons](rules/forms.md) | A form, saving, or more than one button beside each other |
| [Assistants](rules/assistants.md) | A chat, or anything an AI does on the page |

## Before you say it is done

Open the page and look at it. Reading the code does not show these:

1. **In the middle.** What stands in a box is as far from its top as from its bottom. Boxes beside each other are the ones that go wrong.
2. **Nothing left over.** No empty strip at the bottom of a box or on one side of a window, nothing cut off hard, no sideways scrolling of the page.
3. **Every state.** Empty, filled, loading, success, error and disabled. No box changes its height between them, and nothing around it moves.
4. **Both surfaces, both themes, three densities**, unless the project has settled on one.
5. **A phone, 390px wide.** Everything that is pressed takes a press on 44px, also a link in the footer, and what opens fits on the screen.
6. **The keyboard.** Tab reaches everything, the focus is visible and neutral, Esc closes, and the focus goes back to where it came from.
7. **Reduced motion.** Everything still works, and nothing moves.
8. **Round in round.** Where two round shapes lie close in each other, the outer corner is the inner one plus the space between them. Never the same corner twice.
9. **Unkind content.** Long names, a missing value, none and one of something.
10. **On a site.** The first screen shows the offer without words, the page is full to its footer, and `scripts/measure-page.js` finds nothing.
11. **The rules that are broken most:** no shadow or glow out of habit, no blue on what is picked or in focus, no red fill on an error, no gray hover on a light plate, one primary button.

Then send each file you wrote to `check_code` on the mystic-ui MCP server, if it is connected. Say what you did not look at instead of leaving it out. Without a browser that is all of the above.

When you review a page instead of building one: each finding says where, what is there now, what instead and why. The worst comes first, and one cause is one finding. What the project has chosen on purpose is none, and "nothing to fix" is a good answer.
