# Toast

Install: `npx shadcn@latest add @mystic/toast`

Short notification with an optional action. It comes up as a small circle, opens to its text, and leaves by itself unless it has a button.

```tsx
import { Toaster, toast } from "@/components/mystic/toast"
```

Render `<Toaster />` once, in the root layout, inside `<body>` and after the page. Then call `toast` from any client code, also outside of components. What is called while the page still loads, for example in an effect, waits until the `Toaster` is there.

```tsx
<body className="bg-mystic-canvas text-mystic-ink">
  {children}
  <Toaster />
</body>
```

## Calls

| Call | Use |
|---|---|
| `toast(title, options?)` | Neutral, with an info icon |
| `toast.success(title, options?)` | Something is done |
| `toast.error(title, options?)` | Something failed. Stays until it is closed |
| `toast.loading(title, options?)` | Something is running. Stays until it is updated or dismissed |
| `toast.promise(promise, { loading, success, error })` | All three in one toast. `loading` is a string. `success` and `error` are a string, an object with `title` and the options below, or a function that gets the result or the error and returns one of those. Returns the same promise |
| `toast.dismiss(id?)` | Closes one, or all of them |

Every call except `promise` and `dismiss` returns an id.

## Options

| Option | Type | Default | Notes |
|---|---|---|---|
| `description` | `ReactNode` | | A second, quieter line |
| `action` | `{ label, onClick }` | | One button. Pressing it closes the toast, then runs `onClick` |
| `duration` | `number` | `7000`, with an `action` and for errors `0` | Milliseconds. `0` waits until it is closed. Leave it out where there is an `action`: not everybody reaches a button in time |
| `id` | `string` | | The id of a toast that is still there turns that one into this one, in place |
| `onClose` | `() => void` | | Runs when it closes, for whatever reason |

`Toaster` takes `label` and `closeLabel`, what screen readers call the group and the close button. In a page that is not in English, translate them: `<Toaster label="Bildirimler" closeLabel="Bildirimi kapat" />`.

## Behavior

- Three are visible at a time, the newest in front. With the pointer or the keyboard on them they stand above each other, and no time runs out. F6 moves the keyboard there and back.
- It closes by itself if it has no `action` and is not an error, and always with the cross, with Escape while it has the focus, and when it is pulled down.
- Offer `Undo` instead of asking first, if the action can be undone. Ask with a Dialog if it cannot.
- A toast with an action waits, so take it away yourself with `toast.dismiss(id)` once the action makes no sense any more, for example when the list that it brings a row back to is left.
- Give every Undo of one list the same `id`. The next one then takes the place of the last, and an old Undo does not bring back more than it says.
- Do not use it for a mistake in a field. That belongs in the `message` of the field.
- If the button that was pressed already says "Saved", there is no need for a toast as well.
- The title says what is now true: "Invite sent". The description adds what is worth knowing. Without anything to add, leave it out.
- It does not run on the server. From a server action, return the result and call `toast` on the client.

## Examples

```tsx
"use client"

import { Button } from "@/components/mystic/button"
import { toast } from "@/components/mystic/toast"

/** Archives at once and offers a way back. Needs one <Toaster /> in the root layout. */
export default function ToastDemo() {
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.success("Project archived", {
          description: "You find it under Archive.",
          action: {
            label: "Undo",
            onClick: () => toast("Project is back"),
          },
        })
      }
    >
      Archive project
    </Button>
  )
}
```

```tsx
"use client"

import { Button } from "@/components/mystic/button"
import { toast } from "@/components/mystic/toast"

/** One toast from start to end. Pass the request as `onExport`. */
export default function ToastPromiseDemo({
  onExport = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onExport?: () => Promise<unknown>
}) {
  const run = () =>
    void toast.promise(onExport(), {
      loading: "Preparing the file",
      success: { title: "File is ready", description: "It is in your downloads." },
      error: {
        title: "File was not prepared",
        description: "The connection was lost.",
        action: { label: "Try again", onClick: () => run() },
      },
    })

  return (
    <Button variant="secondary" onClick={run}>
      Export
    </Button>
  )
}
```
