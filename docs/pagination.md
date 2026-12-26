# Pagination

Install: `npx shadcn@latest add @mystic/pagination`

Goes through the pages of a list. The plate slides to the chosen page, and the numbers roll in place, so nothing moves under the pointer.

```tsx
import { Pagination } from "@/components/mystic/pagination"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `page` | `number` | required | From 1. You hold it |
| `count` | `number` | required | How many pages, not how many rows: `Math.ceil(rows / pageSize)` |
| `onPageChange` | `(page: number) => void` | | |
| `href` | `(page: number) => string` | | Makes links of the pages, so each has an address and opens in a new tab |
| `link` | `ElementType` | `"a"` | The Link of a framework, for the links |
| `label` | `string` | `"Pages"` | What it goes through, for screen readers: "Pages of invoices" |
| `previousLabel`, `nextLabel` | `string` | `"Previous page"`, `"Next page"` | |
| `pageLabel` | `(page) => string` | `"Page 3"` | |
| `summary` | `(page, count) => string` | `"3 / 12"` | Replaces the numbers where they have no room, such as on a phone |
| `className` | `string` | | Goes to the whole row |

## Behavior

- It is one component. There is no `PaginationContent`, `PaginationItem` or `PaginationEllipsis`.
- At most seven places, and the same number of places on every page. Do not add your own dots.
- It always has a `page`. There is no `defaultPage`, because the rows need the number too.
- With one page it stays, with both arrows off, so that nothing jumps while somebody filters. Where a list never has a second page, leave it out yourself.
- With `href`, `onPageChange` is still called for a plain click, so a page can change without a reload.
- Below a Table, give the table `minRows={pageSize}`. Otherwise the row of pages jumps up on the last page.
- After a filter has changed, set `page` back to 1.
- For a feed that only goes on, a secondary Button "Show more" is enough.

## Examples

```tsx
"use client"

import * as React from "react"

import { Pagination } from "@/components/mystic/pagination"

export default function PaginationDemo() {
  const [page, setPage] = React.useState(4)

  return (
    <Pagination
      label="Pages of invoices"
      page={page}
      count={24}
      onPageChange={setPage}
    />
  )
}
```
