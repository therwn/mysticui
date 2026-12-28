# Sidebar

Install: `npx shadcn@latest add @mystic/sidebar`

Collapsible app sidebar, and a drawer on phones. Folds down to its icons without moving any of them, or closes completely, and becomes a drawer where there is no room beside the page.

```tsx
import {
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarFrame,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
} from "@/components/mystic/sidebar"
```

## Props

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `defaultFolded` | `SidebarFrame` | `boolean` | `false` | Whether only the icons are left. Or `folded` with `onFoldedChange` |
| `folds` | `SidebarFrame` | `"icons" \| "away"` | `"icons"` | What is left when it folds. `"away"` leaves nothing, and needs a SidebarToggle on the page |
| `shortcut` | `SidebarFrame` | `boolean` | `true` | Ctrl B, or Command B on a Mac, folds it too |
| `className` | `SidebarFrame` | `string` | | It is as high as the window. Inside something smaller: `[--frame:30rem]` |
| `label` | `Sidebar` | `string` | required | Its name for screen readers, and the title of the drawer. `"Menu"` is fine. Not a name that `SidebarHeader` shows already |
| `closeLabel` | `Sidebar` | `string` | `"Close"` | The button of the drawer |
| `label` | `SidebarGroup` | `string` | | A quiet heading over the rows. Folded, a thin line takes its place |
| `href` | `SidebarItem` | `string` | | A link. Without `href` and `render` the row is a button with `onClick` |
| `render` | `SidebarItem` | `ReactElement` | | The link of a framework: `render={<Link href="/inbox" />}` |
| `active` | `SidebarItem` | `boolean` | `false` | This page. Sets `aria-current` |
| `icon` | `SidebarItem` | `ReactNode` | | 18px, or an Avatar up to `sm` |
| `badge` | `SidebarItem` | `number \| string` | | How many there are. Numbers roll. Folded, it is a dot on the icon |
| `end` | `SidebarItem` | `ReactNode` | | Anything else at the end of the row |
| `actions` | `SidebarItem` | `ReactNode` | | Small ghost Buttons of the row, such as the dots of a Menu. They come with the pointer, in place of `end`. On a phone they are always there |
| `disabled` | `SidebarItem` | `boolean` | | Only for a button |
| `label`, `icon` | `SidebarSub` | `string`, `ReactNode` | | A row with more rows under it. `SidebarItem`s without icons go inside |
| `badge` | `SidebarSub` | `number` | | How many of its rows have something new. Only shown while it is closed. Folded, it is a dot on the icon |
| `defaultOpen` | `SidebarSub` | `boolean` | open if this page is in it | Or `open` with `onOpenChange` |
| `foldLabel`, `openLabel` | `SidebarToggle` | `string` | `"Fold sidebar"`, `"Open sidebar"` | |

## Behavior

- The parts are fewer than in shadcn/ui: `SidebarFrame` instead of `SidebarProvider` and `SidebarInset`, `SidebarBody` instead of `SidebarContent`, one `SidebarItem` instead of `SidebarMenu`, `SidebarMenuItem` and `SidebarMenuButton`. There is no `useSidebar`, `isActive` or `tooltip`, and `collapsible="offcanvas"` is `folds="away"` on the frame.
- `SidebarFrame` holds the Sidebar and, beside it, the page: `<main className="min-w-0 flex-1">`. Put it in a layout that stays while the pages change. Then the patch slides from page to page.
- Compare the path yourself: `active={pathname === "/inbox"}`. Only one row is active at a time.
- Every row directly in the Sidebar needs an `icon`: without one, nothing is left of it when it folds. Rows inside a `SidebarSub` take none.
- Folded, a row shows its label in a tooltip, and a `SidebarSub` opens its rows in a menu. Do not add either yourself. If this page is inside a closed `SidebarSub`, the patch waits on its row.
- Below 768px the sidebar is not on the page. Put a `<SidebarToggle />` at the start of the page's head, wrapped in `<span className="md:hidden">`: there it opens the drawer, and picking a row closes it. Without that toggle, nobody reaches the navigation on a phone. `SidebarToggle` is only an icon, everywhere. In `SidebarFooter` it keeps its place when the sidebar folds, and it is left out of the drawer. In the head of the page, without that wrapper, it folds the sidebar on a wide screen too: then leave it out of the footer.
- With `folds="away"`, put the `<SidebarToggle />` at the start of the page's head, on every width, and not into the footer: what is in the sidebar leaves with it. To make the sidebar wider or narrower, set `className="[--wide:18rem]"`, not `w-72`, so it knows how far it has to go.
- It does not remember anything. Store `onFoldedChange` in a cookie, and pass it from the server as `defaultFolded`, so the page does not jump when it loads. Not in `localStorage`.
- To make a row open a Menu, such as the name of a workspace, pass it to the trigger: `<MenuTrigger render={<SidebarItem icon={…} end={<ChevronDownIcon />}>Harbor Studio</SidebarItem>} />`. The label goes in the `SidebarItem`, not in the `MenuTrigger`.
- `SidebarHeader` and `SidebarFooter` stay, `SidebarBody` scrolls. The active row is scrolled into view.
- For the top of a public site use Header. For two to six sections of one page, Tabs.

## Examples

```tsx
"use client"

import * as React from "react"

import {
  BellIcon,
  CalendarIcon,
  FolderIcon,
  HouseIcon,
  SettingsIcon,
} from "@/components/mystic/icons"
import {
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarFrame,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
} from "@/components/mystic/sidebar"

/** Buttons that change what is shown. In an app with routes, the rows get an href or render={<Link />}. */
export default function SidebarDemo() {
  const [page, setPage] = React.useState("Home")
  const row = (name: string) => ({
    children: name,
    active: page === name,
    onClick: () => setPage(name),
  })

  return (
    <SidebarFrame className="[--frame:30rem]">
      <Sidebar label="Menu">
        <SidebarHeader>
          <SidebarItem icon={<HouseIcon />} {...row("Home")} />
        </SidebarHeader>
        <SidebarBody>
          <SidebarGroup label="Work">
            <SidebarItem icon={<BellIcon />} badge={3} {...row("Inbox")} />
            <SidebarItem icon={<CalendarIcon />} {...row("Calendar")} />
            <SidebarSub icon={<FolderIcon />} label="Projects">
              <SidebarItem {...row("Harbor House")} />
              <SidebarItem {...row("Quarry Lane")} />
            </SidebarSub>
          </SidebarGroup>
        </SidebarBody>
        <SidebarFooter>
          <SidebarItem icon={<SettingsIcon />} {...row("Settings")} />
          <SidebarToggle />
        </SidebarFooter>
      </Sidebar>
      <main className="min-w-0 flex-1 p-4 md:px-6">
        <div className="flex min-h-(--mystic-height-button) items-center gap-1">
          <span className="-ms-2 md:hidden">
            <SidebarToggle />
          </span>
          <h1 className="text-2xl/8 font-semibold tracking-tight">{page}</h1>
        </div>
      </main>
    </SidebarFrame>
  )
}
```
