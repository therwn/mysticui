# Drawer

Install: `npx shadcn@latest add @mystic/drawer`

Slides in from the edge of the window with filters, details or a longer form. From the right on a wide window, from below on a phone. It is pulled back to that edge to close it.

```tsx
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/mystic/drawer"
```

## Parts

The parts are those of Dialog, with the same props. Only `side` and the scrolling body are different.

| Part | Use |
|---|---|
| `Drawer` | Holds the open state and the `side` |
| `DrawerTrigger` | Opens it. A secondary Button, or another one: `render={<Button variant="ghost" />}` |
| `DrawerContent` | The drawer. Takes `title` and `description` as props. There is no `DrawerHeader`, `DrawerTitle`, `DrawerFooter` or `Sheet` |
| `DrawerBody` | The part that scrolls. The title and the buttons stay where they are. Sets the space around and between fields |
| `DrawerActions` | The buttons at the bottom. They share the width and keep it while loading |
| `DrawerClose` | Closes it. A secondary Button, or a primary one that applies: `render={<Button />}` |

## Props

| Prop | Of | Type | Notes |
|---|---|---|---|
| `side` | `Drawer` | `"right" \| "left" \| "bottom"` | Leave it out for most: right, and below on a window narrower than 640px. With it, the side is the same everywhere |
| `open`, `onOpenChange`, `defaultOpen` | `Drawer` | `boolean`, `(open: boolean) => void` | As in Dialog |
| `busy` | `Drawer` | `boolean` | While true, Escape, a click outside and a swipe do nothing, and `DrawerClose` is faded and disabled |
| `title`, `description` | `DrawerContent` | `ReactNode` | `title` is required |
| `className` | `DrawerContent` | `string` | On the drawer itself. From a side it is 400px wide at most, from below 512px: `max-w-xl` makes it wider |
| `finalFocus` | `DrawerContent` | `Ref`, `false` | As in Dialog: only if the button that opened it is gone afterwards |
| `error` | `DrawerActions` | `ReactNode` | What went wrong and what to do now. Opens above the buttons and shakes the content once |

## Behavior

- Everything that takes room goes into `DrawerBody`. What is outside of it does not scroll.
- With a form, put the `<form>` inside `DrawerContent`, around both `DrawerBody` and `DrawerActions`. It needs no classes, the body still scrolls:

```tsx
<DrawerContent title="Edit person">
  <form noValidate onSubmit={submit}>
    <DrawerBody>{/* fields */}</DrawerBody>
    <DrawerActions error={error}>
      <DrawerClose>Cancel</DrawerClose>
      <Button type="submit" status={saving ? "loading" : "idle"} loadingText="Saving">Save changes</Button>
    </DrawerActions>
  </form>
</DrawerContent>
```

- To open one drawer from every row of a list, leave out `DrawerTrigger` and control `open`. How to keep the row and where the focus goes: see Dialog.
- Fields fill the width. Checkbox, Switch, Slider, Progress and plain text take `className="px-(--mystic-pad)"` in it, to line up with the title.
- A mouse pulls it by the space around the content, a finger by anything. Text in it can still be selected with the mouse, and a Slider in it still slides.
- For a swipe gesture of your own inside it, such as a carousel, put `data-base-ui-swipe-ignore` on that element.
- Focus starts on the drawer itself, so on a phone no keyboard jumps up, and goes back to the button afterwards.
- Every drawer needs a visible way to close it. There is no cross in the corner, so use `DrawerClose`.
- For a question or up to about three fields, use Dialog. For something small beside a button, use Popover. A drawer is not the navigation of the page on a wide window.
- Resetting fields and what survives closing work as in Dialog.
- The page takes one step back while it is open, if the root layout has `mystic-page`. See Dialog.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { CheckboxGroup } from "@/components/mystic/checkbox"
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/mystic/drawer"
import { Slider, type SliderRange } from "@/components/mystic/slider"

const kinds = [
  { value: "flat", label: "Flat" },
  { value: "house", label: "House" },
  { value: "studio", label: "Studio" },
]

const anyRent: SliderRange = [500, 4000]

/** Filters beside the list they belong to. They apply at once, so there is nothing to save. */
export default function DrawerDemo() {
  const [rent, setRent] = React.useState(anyRent)
  const [kind, setKind] = React.useState<string[]>([])

  return (
    <Drawer>
      <DrawerTrigger>Filters</DrawerTrigger>
      <DrawerContent
        title="Filters"
        description="The list only shows homes that fit."
      >
        <DrawerBody>
          <Slider
            className="px-(--mystic-pad)"
            label="Monthly rent"
            min={anyRent[0]}
            max={anyRent[1]}
            step={50}
            value={rent}
            onValueChange={setRent}
            format={{
              style: "currency",
              currency: "EUR",
              maximumFractionDigits: 0,
            }}
            thumbLabels={["Lowest rent", "Highest rent"]}
          />
          <CheckboxGroup
            className="px-(--mystic-pad)"
            label="Kind of home"
            options={kinds}
            value={kind}
            onValueChange={setKind}
          />
        </DrawerBody>
        <DrawerActions>
          <Button
            variant="secondary"
            onClick={() => {
              setRent(anyRent)
              setKind([])
            }}
          >
            Clear all
          </Button>
          <DrawerClose render={<Button />}>Show homes</DrawerClose>
        </DrawerActions>
      </DrawerContent>
    </Drawer>
  )
}
```
