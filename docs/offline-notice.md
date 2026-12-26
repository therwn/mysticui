# OfflineNotice

Install: `npx shadcn@latest add @mystic/offline-notice`

Comes up when the connection is gone, stays until it is back, and says so.

```tsx
import { OfflineNotice } from "@/components/mystic/offline-notice"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `offlineText` | `ReactNode` | `"You are offline"` | Say what still works, if something does: "You are offline. Changes are kept here." |
| `backText` | `ReactNode` | `"Back online"` | Shown for a moment when it is back |
| `online` | `boolean` | `what the browser says` | Only if you know better, for example because your server does not answer |
| `position` | `"window" \| "container"` | `"window"` | At the bottom of the window, or of the nearest box with a position |
| `className` | `string` |  | Applies to the notice |

## Behavior

- Once, in the root layout. It listens by itself: no effect and no `navigator.onLine` to write.
- The browser only knows whether the device has a connection. That your server cannot be reached it does not know: pass `online={false}` for that.
- Only promise what is true. "Changes are kept here" needs an app that keeps them.
- Somebody who was online from the start never sees it.
- It cannot be closed, because it is true until the line is back. It takes no focus and covers nothing in the middle of the page.

## Examples

```tsx
import { OfflineNotice } from "@/components/mystic/offline-notice"

/** Goes into the root layout, once. */
export default function OfflineNoticeDemo() {
  return (
    <OfflineNotice offlineText="You are offline. You can go on reading." />
  )
}
```
