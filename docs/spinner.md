# Spinner

Install: `npx shadcn@latest add @mystic/spinner`

A small sign for a wait that has no place of its own. It goes on evenly while the page is busy.

```tsx
import { Spinner } from "@/components/mystic/spinner"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | `"Loading"` | What is awaited. Read out, and seen with `showLabel` |
| `showLabel` | `boolean` | `false` | Shows the words beside the sign |
| `shape` | `"ring" \| "stones"` | `"ring"` | An arc that runs round, or three stones that go over each other |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 16, 20 or 28px |
| `delay` | `number` | `0` | Milliseconds before it shows up. With `300`, a short wait shows nothing |

## Behavior

- Rarely the right one. In a Button: `status="loading"`. For content on its way: Skeleton. For a task that takes longer: Progress. For the next page: LoadingBar. In a field: its `status`.
- What is left is a small place without a form to stand for: a map, a preview, the end of a list.
- One on a screen. Say what is awaited in `label`, "Loading the map" and not "Loading".
- It has no space around it and does not center itself. Give the box around it the height of what comes, so nothing jumps.
- It is a `status` for screen readers, so render it when the wait begins.

## Examples

```tsx
import { Spinner } from "@/components/mystic/spinner"

/** Stands in the place of a map, as high as the map will be. */
export default function SpinnerDemo() {
  return (
    <div className="mystic-well grid h-48 w-full max-w-md place-items-center rounded-(--mystic-radius-control)">
      <Spinner label="Loading the map" showLabel delay={300} />
    </div>
  )
}
```
