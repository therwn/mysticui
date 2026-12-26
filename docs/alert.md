# Alert

Install: `npx shadcn@latest add @mystic/alert`

Something about this page or form that stays until it is no longer true: a payment that failed, a plan that ends, work that is saved only on this device. It lies in the page, between the other content.

```tsx
import { Alert } from "@/components/mystic/alert"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title` | `ReactNode` | required | What is the matter, in one line |
| `children` | `ReactNode` | | One or two sentences: what it means and what to do |
| `tone` | `"neutral" \| "accent" \| "success" \| "warning" \| "error"` | `"neutral"` | Colors the sign and, on layered, the tray. Not `variant`, and not `"destructive"` or `"info"` |
| `action` | `ReactNode` | | One button: `<Button size="sm" variant="secondary">`. In a narrow place it goes below the text by itself |
| `onClose` | `() => void` | | Adds a cross. It closes by itself, and you are told, for example to remember it |
| `closeLabel` | `string` | `"Close"` | The name of the cross for screen readers |
| `open` | `boolean` | `true` | Lets it come and go. It makes its own room on the spring and gives it back |
| `icon` | `ReactNode` | | Takes the place of the sign, such as `<BellIcon />` from the Icons. 18px |

It has no parts: no `AlertTitle`, no `AlertDescription`.

## Behavior

- To show and hide it, keep it in place and change `open`: `<Alert open={failed} tone="error" title="…" />`. With `{failed ? <Alert … /> : null}` it jumps in and out, and a screen reader may not say it.
- Closed, it takes no room, and no gap of a `grid` or `flex` around it either. Do not wrap it in an element of its own for that.
- `warning` and `error` are read out at once when they come, the others when there is a pause. What is there from the start is read in its place.
- The sign and the cross stand in the middle of the text, with one line or two. The sign is drawn when the alert comes and moves once when it is pointed at, unless `data-icons="static"`.
- No tone fills the ground. Do not add a red or yellow background.
- **What goes where.** What was just done: Toast. What is wrong with one field: its `message`. What stopped the whole form, or is true for the whole page: Alert, above the thing it is about. What has to be decided before going on: Dialog.
- One on a page, two at most. If everything is important, nothing is. For the page that has nothing to show, use a Card.
- The cross is for what can be ignored. An error that is still true has no cross.
- As wide as what it stands above. In a Card with fields it takes the full width too.

## Examples

```tsx
"use client"

import * as React from "react"

import { Alert } from "@/components/mystic/alert"
import { Button, type ButtonStatus } from "@/components/mystic/button"

/** The alert stays in place and only changes `open`, so it can make its room and give it back. */
export default function AlertDemo() {
  const [failed, setFailed] = React.useState(true)
  const [status, setStatus] = React.useState<ButtonStatus>("idle")
  const timer = React.useRef(0)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  function retry() {
    setStatus("loading")
    timer.current = window.setTimeout(() => {
      setStatus("idle")
      setFailed(false)
    }, 1200)
  }

  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <Alert
        open={failed}
        tone="error"
        title="Payment didn’t go through"
        action={
          <Button
            size="sm"
            variant="secondary"
            status={status}
            loadingText="Trying"
            onClick={retry}
          >
            Try again
          </Button>
        }
      >
        Your bank declined the card ending in 4242.
      </Alert>
      <Alert title="You’re on the free plan">
        Projects stay open for 30 days.
      </Alert>
    </div>
  )
}
```
