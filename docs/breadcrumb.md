# Breadcrumb

Install: `npx shadcn@latest add @mystic/breadcrumb`

Breadcrumb navigation that collapses in narrow spaces. Always one line: steps that have no room wait in a menu behind three dots, and come back when there is room.

```tsx
import { Breadcrumb } from "@/components/mystic/breadcrumb"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `{ label: string, href?: string, onClick?: () => void, icon?: ReactNode }[]` | required | From the start to this page. The last one is this page: it is text, not a link, so it needs no `href` |
| `link` | `ElementType` | `"a"` | The link of a framework: `link={Link}` |
| `label` | `string` | `"Breadcrumb"` | The name of the row for screen readers. In the language of the page |
| `moreLabel` | `string` | `"More steps"` | The name of the button with the three dots |
| `className` | `string` | | For the place in the layout |

## Behavior

- It is one component that takes data. There is no `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbSeparator` or `BreadcrumbEllipsis`.
- Do not shorten the list yourself. It measures its own width: the steps after the first go into the menu, one by one, until the rest fits. The first step and this page always stay. A very long name of this page is cut short with an ellipsis.
- Render it in a layout that stays while the pages change, with `items` from the route. Then a step deeper comes out from behind the last one, and going up takes it back. In a page that is replaced as a whole, it simply stands there.
- For folders inside one view, give the items `onClick` instead of `href`. They become buttons. With both, it is a link that also calls `onClick`.
- `icon` is for the first step at most, such as a house or the picture of a workspace. 18px.
- Passed from a Server Component, `items` cannot have an `onClick`. `href` and `link={Link}` are fine.
- It stands above the page title, 12px apart. The page still needs its own `h1`. With only two levels, a plain "Back to projects" link says more.
- Pages of a list are Pagination, sections of one page are Tabs.

## Examples

```tsx
"use client"

import * as React from "react"

import { Breadcrumb } from "@/components/mystic/breadcrumb"
import { Button } from "@/components/mystic/button"

const folders = ["Files", "Clients", "Harbor House", "Brand", "Photos"]

/** Folders inside one view. In a page for each folder, the items get an href instead of onClick. */
export default function BreadcrumbDemo() {
  const [depth, setDepth] = React.useState(3)
  const next = folders[depth]

  return (
    <div className="grid w-full max-w-md justify-items-start gap-6">
      <Breadcrumb
        className="w-full"
        items={folders.slice(0, depth).map((label, index) => ({
          label,
          onClick: () => setDepth(index + 1),
        }))}
      />
      <Button
        variant="secondary"
        disabled={!next}
        onClick={() => setDepth(depth + 1)}
      >
        {next ? `Open ${next}` : "Nothing deeper"}
      </Button>
    </div>
  )
}
```
