# Command

Install: `npx shadcn@latest add @mystic/command`

Everything there is to do or to open, behind one search. The window grows out of the search button, also when it was opened with the keys. While typing, the rows that stay move together, and what was typed stands out in them.

```tsx
import { Command, CommandTrigger, type CommandGroup } from "@/components/mystic/command"
```

## Command

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the window and stands on the button: "Search" |
| `groups` | `CommandGroup[]` | required | `{ label?: string, items: CommandItem[] }` |
| `placeholder` | `string` | the `label` | In the empty search: "Search pages and actions" |
| `empty` | `ReactNode` | `"Nothing found"` | Always pass it in the language of the page |
| `hotkey` | `string \| null` | `"k"` | The letter that opens and closes it, with ⌘ on a Mac and Ctrl elsewhere. Only one Command on a page answers a letter, so give every other one its own letter or `null` |
| `open`, `defaultOpen`, `onOpenChange` | | | Only needed to open it from somewhere else |
| `onQueryChange` | `(query: string) => void` | | For rows that come from a server |
| `filter` | `boolean` | `true` | `false` when `groups` holds only what fits already |
| `loading` | `boolean` | `false` | More rows are on their way. The lens turns into a ring |
| `link` | `ElementType` | `"a"` | The Link of a framework, for rows with an `href` |
| `backLabel` | `(label) => string` | `"Leave …"` | For screen readers |
| `children` | `ReactNode` | | `CommandTrigger`, or whatever holds it |
| `className` | `string` | | The width of the window |

A row:

| Key | Type | Notes |
|---|---|---|
| `label` | `string` | Plain text, as it is searched |
| `icon` | `ReactNode` | 18px. Give one to all rows of a group, or to none |
| `hint` | `string` | A few quiet words at the end. Searched too |
| `keywords` | `string` | Other words that find it. Not shown |
| `shortcut` | `string` | Only shown: "Ctrl S". Reacting to the keys is up to you |
| `href` | `string` | Goes to a page. A click with Ctrl or ⌘ opens a new tab |
| `onSelect` | `() => void` | Runs when the window has let go of the keyboard, so it can open a Dialog or move the focus |
| `items` | `CommandItem[]` | A list of its own that opens in place. Lists nest as deep as you like. Its rows are also found from the list before it |
| `placeholder` | `string` | What to type in that list |
| `variant` | `"default" \| "danger"` | |
| `disabled` | `boolean` | |
| `id` | `string` | Only for two rows of a group with the same label |

## CommandTrigger

A secondary Button with a lens, the label and the keys. Pass `render={<Button size="sm" variant="ghost" … />}` and `children` for another one. `CommandKeys` shows only the keys.

## Behavior

- One per app, in the header of the root layout. Rows that only one page can offer reach it through a context of yours. If the whole app is one page, it goes into the header of that page. It has no `CommandInput`, `CommandList` or `CommandItem`, and needs no Dialog around it.
- Every word that was typed has to be in the `label`, `hint` or `keywords`. Capitals and accents do not matter. The best match comes first and is highlighted, so Enter runs it.
- Escape or Backspace in the empty search leaves the list of a row. Then Escape closes.
- The window keeps its height while typing.
- Every action in it must also be somewhere on the page. It is a faster way, not the only one.
- What cannot be undone still asks first: open a Dialog from `onSelect`.
- To choose a value for a form, use Combobox. For what can be done with one thing, use Menu.

## Examples

```tsx
"use client"

import * as React from "react"

import {
  Command,
  CommandTrigger,
  type CommandGroup,
} from "@/components/mystic/command"
import { toast } from "@/components/mystic/toast"

const groups: CommandGroup[] = [
  {
    label: "Actions",
    items: [
      {
        label: "New project",
        shortcut: "Ctrl N",
        onSelect: () => toast.success("Project created"),
      },
      {
        label: "Theme",
        keywords: "color appearance",
        placeholder: "Choose a theme",
        items: ["Light", "Dark", "Same as system"].map((label) => ({
          label,
          onSelect: () => toast(`${label} it is`),
        })),
      },
    ],
  },
  {
    label: "Pages",
    items: [
      { label: "Calendar", href: "#calendar" },
      { label: "Files", href: "#files" },
      { label: "Invoices", href: "#invoices", keywords: "billing payment" },
      { label: "People", href: "#people", keywords: "team members" },
    ],
  },
]

export default function CommandDemo() {
  return (
    <Command
      label="Search"
      placeholder="Search pages and actions"
      empty="Nothing fits. Try another word."
      groups={groups}
    >
      <CommandTrigger />
    </Command>
  )
}
```
