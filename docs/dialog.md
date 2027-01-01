# Dialog

Install: `npx shadcn@latest add @mystic/dialog`

Modal dialog for confirmations and short forms. The button that was pressed becomes the dialog, and the dialog goes back into that button.

```tsx
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/mystic/dialog"
```

## Parts

| Part | Use |
|---|---|
| `Dialog` | Holds the open state. Renders nothing itself |
| `DialogTrigger` | Opens it. A secondary Button. For another one: `render={<Button variant="danger" />}`, and `render={<Button />}` for a primary one. `id`, `className`, `aria-*` and handlers go on `DialogTrigger` itself. Leave it out when a state opens the dialog |
| `DialogContent` | The dialog. Takes `title` and `description` as props. There is no `DialogHeader`, `DialogTitle` or `DialogFooter` |
| `DialogBody` | Fields between the text and the buttons. Sets the space around and between them |
| `DialogActions` | The buttons. They share the width evenly and keep it while loading, without `fullWidth` |
| `DialogClose` | Closes it. A secondary Button, and takes `render` and other props in the same way |

## Props

| Prop | Of | Type | Notes |
|---|---|---|---|
| `open`, `onOpenChange` | `Dialog` | `boolean`, `(open: boolean) => void` | Pass both to control it. Without them it keeps its own state, or starts with `defaultOpen` |
| `busy` | `Dialog` | `boolean` | While true, Escape, a click outside and `DialogClose` do nothing. Set it while a request is running that cannot be stopped. `DialogClose` is faded and disabled then, on its own |
| `title` | `DialogContent` | `ReactNode`, required | The question or the task: "Delete this project?" |
| `description` | `DialogContent` | `ReactNode` | What happens then. One or two sentences |
| `className` | `DialogContent` | `string` | On the dialog itself. It is 400px wide at most: `max-w-lg` makes it wider |
| `initialFocus` | `DialogContent` | `Ref`, `false` | Only if the default below does not fit |
| `finalFocus` | `DialogContent` | `Ref`, `false` | Only if the button that opened the dialog is gone afterwards, for example with its row. Read when the dialog closes, also when your own code closes it. Point it at what gets the focus next. Without it, or with `undefined`, the focus goes back to the button. A ref that you fill in the same handler that closes the dialog is read in time |
| `error` | `DialogActions` | `ReactNode` | What went wrong and what to do now. Opens above the buttons and shakes the content once. It stays while fields are edited. Clear it when the request is sent again |

## Behavior

- It grows out of whatever was clicked to open it: a `DialogTrigger`, any other button that sets `open`, a submit button whose form sets it (Enter in a field too), a row of a Menu, the action of a toast. If it opens later, for example after a request, it fades in.
- Opened from a Menu, it grows out of the row and goes back into the button of that menu, with the focus. Put the `Dialog` beside the `Menu`, not inside it.
- For one dialog that every row of a list can open, keep the row and `open` in two states: `setRow(row); setOpen(true)`. Do not empty the row when it closes, or the title and the fields change while the dialog is still leaving. Give the form inside `key={row.id}`, so it starts fresh for another row.
- To close it after a request, control `open` and set it to `false`. The motion is the same.
- Focus goes to the first field or button, and back to where it was. In a dialog that deletes something, put the harmless button first, so Enter does no harm.
- Where a lot is lost for good, put an Input into the form that asks for the name of what is deleted. Compare it on submit, and say at the field if it is another one. The button stays active.
- After a success, close the dialog. If the result is not visible on the page, say it with a toast.
- After an error, keep it open and pass `error`. The person has not lost anything.
- With a form, put the `<form>` inside `DialogContent`, around both `DialogBody` and `DialogActions`. The save button is `type="submit"`.
- State in your own component survives closing. Reset fields and errors in `onOpenChange` when it is called with `true`, as the form example does. Not when it closes, or the fields empty themselves while the dialog is still leaving. State inside a component that you render in `DialogContent` starts fresh every time.
- `onOpenChange` is called for what the person does: the trigger, `DialogClose`, Escape, a click outside. It is not called when your own code sets `open`. If a state opens the dialog, reset in the same place where you set it.
- It pads 12px, and 28px once there is a field in it. Plain text of your own in `DialogBody` takes `px-(--mystic-indent)` to line up with the title either way. Fields and other boxes do not.
- Every dialog needs a visible way to close it. There is no cross in the corner, so use `DialogClose`.
- With a list, a menu or a popover open in the dialog, a click beside both closes only that. The dialog and what was typed in it stay.
- Do not open a dialog from a dialog. Do not use one for a message that needs no decision. That is a toast.
- Optional: the page takes one step back while a dialog is open. For that, put the `mystic-page` class on one element in the root layout, around everything that is not `position: fixed`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/mystic/dialog"

/** Asks before something that is hard to undo. Pass the request as `onDelete`. */
export default function DialogDemo({
  onDelete = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onDelete?: () => Promise<unknown>
}) {
  const [open, setOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)
  const [error, setError] = React.useState("")

  async function confirm() {
    setError("")
    setDeleting(true)
    try {
      await onDelete()
      setOpen(false)
    } catch {
      setError("The project was not deleted. Check your connection and try again.")
    }
    setDeleting(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setError("")
      }}
      busy={deleting}
    >
      <DialogTrigger render={<Button variant="danger" />}>
        Delete project
      </DialogTrigger>
      <DialogContent
        title="Delete this project?"
        description="Its files and history are removed for everyone. This cannot be undone."
      >
        <DialogActions error={error}>
          <DialogClose>Keep it</DialogClose>
          <Button
            variant="danger"
            status={deleting ? "loading" : "idle"}
            loadingText="Deleting"
            onClick={confirm}
          >
            {error ? "Try again" : "Delete"}
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  )
}
```

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/mystic/dialog"
import { Input } from "@/components/mystic/input"

/** A form in a dialog. It closes once the name is saved. Pass the request as `onSave`. */
export default function DialogFormDemo({
  onSave = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onSave?: (name: string) => Promise<unknown>
}) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("Atlas")
  const [draft, setDraft] = React.useState(name)
  const [missing, setMissing] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState("")
  const field = React.useRef<HTMLInputElement>(null)

  async function submit(event: React.SyntheticEvent) {
    event.preventDefault()
    if (!draft.trim()) {
      setMissing(true)
      field.current?.focus()
      return
    }
    setError("")
    setSaving(true)
    try {
      await onSave(draft.trim())
      setName(draft.trim())
      setOpen(false)
    } catch {
      setError("The name was not saved. Try again.")
    }
    setSaving(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) return
        // Every opening starts from what is saved
        setDraft(name)
        setMissing(false)
        setError("")
      }}
      busy={saving}
    >
      <DialogTrigger>Rename {name}</DialogTrigger>
      <DialogContent
        title="Rename project"
        description="Everyone in the project sees the new name."
      >
        <form noValidate onSubmit={submit}>
          <DialogBody>
            <Input
              ref={field}
              label="Project name"
              autoComplete="off"
              value={draft}
              onValueChange={(value) => {
                setDraft(value)
                setMissing(false)
              }}
              status={missing ? "error" : "idle"}
              message={missing ? "Enter a name." : ""}
            />
          </DialogBody>
          <DialogActions error={error}>
            <DialogClose>Cancel</DialogClose>
            <Button
              type="submit"
              status={saving ? "loading" : "idle"}
              loadingText="Saving"
            >
              Save name
            </Button>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```
