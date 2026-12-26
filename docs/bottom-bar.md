# BottomBar

Install: `npx shadcn@latest add @mystic/bottom-bar`

The main places of an app, at the bottom of a phone where the thumb is. The patch slides to the one that is open.

```tsx
import { BottomBar, BottomBarItem } from "@/components/mystic/bottom-bar"
```

## Props of BottomBar

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `BottomBarItem` | required | Three to five |
| `label` | `string` | `"Main"` | Names the navigation |
| `position` | `"window" \| "container"` | `"window"` | `"container"` lies at the bottom of the nearest box with `relative` |
| `className` | `string` | | `md:hidden`, see below |

## Props of BottomBarItem

| Prop | Type | Default | Notes |
|---|---|---|---|
| `icon` | `ReactNode` | required | From `@/components/mystic/icons` |
| `children` | `ReactNode` | required | One word. It is always shown, never an icon alone |
| `active` | `boolean` | `false` | Exactly one is |
| `href` | `string` | | Without `href` and `render` it is a button |
| `render` | `ReactElement` | | The link of your router: `render={<Link href="/inbox" />}` |
| `count` | `number` | `0` | How many are new. 0 shows nothing, above 99 it says 99+ |
| `countText` | `(count) => string` | `"3 new"` | For screen readers |

## Behavior

- Put it into the layout, not into each page, or the patch cannot slide.
- It lies over the page. Give the page `pb-28`, or its end stays under the bar.
- Only for phones: `className="md:hidden"`, and a Sidebar or a Header from there on. Toasts and an ActionBar go up above it while it is there.
- It keeps clear of the line at the bottom of an iPhone. For that the page needs `viewportFit: "cover"` in the `viewport` export of Next.js.
- It leads to places. What someone does, such as "New", is a button on the page.

## Examples

```tsx
"use client"

import * as React from "react"

import { BottomBar, BottomBarItem } from "@/components/mystic/bottom-bar"
import {
  HeartIcon,
  HouseIcon,
  MailIcon,
  PersonIcon,
  SearchIcon,
} from "@/components/mystic/icons"

const places = [
  { id: "home", name: "Home", icon: <HouseIcon /> },
  { id: "search", name: "Search", icon: <SearchIcon /> },
  { id: "saved", name: "Saved", icon: <HeartIcon /> },
  { id: "inbox", name: "Inbox", icon: <MailIcon />, count: 3 },
  { id: "you", name: "You", icon: <PersonIcon /> },
]

/**
 * In an app the places are links: `render={<Link href="/inbox" />}`, with `active` from the address, and
 * `className="md:hidden"` on the bar.
 */
export default function BottomBarDemo() {
  const [place, setPlace] = React.useState("home")

  return (
    <main className="min-h-dvh p-6 pb-28">
      <h1 className="text-xl/7 font-semibold">
        {places.find(({ id }) => id === place)?.name}
      </h1>
      <BottomBar>
        {places.map(({ id, name, icon, count }) => (
          <BottomBarItem
            key={id}
            icon={icon}
            count={count}
            active={id === place}
            onClick={() => setPlace(id)}
          >
            {name}
          </BottomBarItem>
        ))}
      </BottomBar>
    </main>
  )
}
```
