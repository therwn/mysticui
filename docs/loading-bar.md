# LoadingBar

Install: `npx shadcn@latest add @mystic/loading-bar`

A line at the top of the window while the next page is on its way.

```tsx
import { LoadingBar } from "@/components/mystic/loading-bar"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `page` | `string` |  | The address that is shown, `usePathname()` in Next.js. Then it starts by itself with a click on a link, and ends when this changes |
| `active` | `boolean` | `false` | Shows it as long as you say so. For a change of page that no link starts |
| `position` | `"window" \| "container"` | `"window"` | At the top of the window, or of the nearest box with a position |
| `label` | `string` | `"Loading"` | What screen readers hear |

## Behavior

- Once, in the root layout. In Next.js it goes into a small client component: `<LoadingBar page={usePathname()} />`.
- With `page`, links to another page of the same site start it. A new tab, a download and a jump on the same page do not.
- For `router.push` pass `active` from `useTransition`: `startTransition(() => router.push("/orders"))`.
- It does not know how long it takes. It runs fast at first and then slower, never stands still, and goes to the end when the page is there. For a known length there is Progress.
- What is there within a moment never shows it, so nothing flickers.
- If the page never comes, it is gone after 15 seconds.

## Examples

```tsx
"use client"

import { usePathname } from "next/navigation"

import { LoadingBar } from "@/components/mystic/loading-bar"

/** Goes into the root layout, once. Every link of the site starts it. */
export default function LoadingBarDemo() {
  return <LoadingBar page={usePathname()} />
}
```
