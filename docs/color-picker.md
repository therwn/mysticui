# ColorPicker

Install: `npx shadcn@latest add @mystic/color-picker`

Color field with a basic and a detailed picker. It opens into the shades, and what is typed into it is read as a color too. `basic` is for a quick choice, `detailed` for people who work with colors.

```tsx
import { ColorPanel, ColorPicker } from "@/components/mystic/color-picker"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field |
| `value`, `defaultValue` | `string \| null` | `null` | Text such as `"#3b82f6"`. Every color of CSS is understood |
| `onValueChange` | `(value: string) => void` | | All the way while something is dragged. Always `"#rrggbb"`, in small letters |
| `onValueCommitted` | `(value: string) => void` | | Once, when it is let go, typed or pressed. Save here |
| `variant` | `"basic" \| "detailed"` | `"basic"` | `basic` has the shades, the hue and the swatches. `detailed` adds the numbers, eleven tones, a copy button and the way back |
| `swatches` | `{ value: string, label: string }[]` | | Colors that are one press away. The label is read out, such as "Harbor blue" |
| `opacity` | `boolean` | `false` | Adds a track that makes it see-through. Then the value can be `"#3b82f680"` |
| `contrastWith` | `string` | | What the color lies on, such as `"#ffffff"`. Says whether a text in it can be read there, and a button takes the nearest tone that can |
| `recents` | `boolean` | `false` | Shows the last seven colors of this browser. They are kept in `localStorage` |
| `format` | `"hex" \| "rgb" \| "hsl" \| "oklch"` | `"rgb"` | How the numbers of `detailed` are written at first |
| `message`, `status` | as in Input | | |
| `texts` | object | English | All words, for another language: `shade`, `shadeText`, `hue`, `opacity`, `swatches`, `recents`, `pick`, `before`, `format`, `copy`, `tones`, `parts`, `readable`, `large`, `unreadable`, `fix` |
| `name`, `required`, `disabled`, `id`, `ref`, `onBlur` | | | The form gets the same text as `value` |
| `className` | `string` | | |

## ColorPanel

The same tools without the field, for the side of an editor. It has no surface of its own: put it into a Card or a Popover. It takes `label` (a text, for screen readers), `value`, `defaultValue`, `onValueChange`, `onValueCommitted`, `variant`, `swatches`, `opacity`, `contrastWith`, `recents`, `format` and `texts`. Its `format` starts with `"hex"`.

```tsx
<Card title="Fill">
  <ColorPanel variant="detailed" label="Fill" value={color} onValueChange={setColor} />
</Card>
```

## Behavior

- It is a field like the others, 48px high, and lines up with Input and Select. There is no round button with a color to build.
- Use `basic` in forms and settings, such as the color of a label. Use `detailed` in editors, themes and brand settings.
- Typing on the closed field opens it. It takes `3b82f6`, `#38f`, `tomato`, `rgb(…)` and `oklch(…)`. A code with six digits counts at once, everything else with Enter.
- The numbers are typed, stepped with the arrow keys (ten at a time with Shift), or pulled sideways at their letter. The copy button copies what CSS takes, in the format that is chosen, such as `oklch(62.3% 0.188 260)`.
- The square at the end of the hue shows the color from before beside the one of now. A press goes back.
- In Chrome and Edge there is a button that picks a color from the screen. Other browsers cannot do it, and there it is not shown.
- The value stays a hex text, whatever `format` says. `writeColor(shadeOf(value), "oklch")` from `@/lib/mystic-colors` writes it another way, `tonesOf(value)` gives the eleven tones, and `contrastOf(value, ground)` the contrast.
- For a choice of a few fixed colors, such as those of a label, it is too much: use a RadioGroup or a Select.
- When the color is for a text or lies below one, pass `contrastWith`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { ColorPicker } from "@/components/mystic/color-picker"
import { Input } from "@/components/mystic/input"

const brand = [
  { value: "#1d3a5f", label: "Harbor" },
  { value: "#3b82f6", label: "Sky" },
  { value: "#0f9d8a", label: "Lagoon" },
  { value: "#f2b84b", label: "Lamp" },
  { value: "#e2604a", label: "Brick" },
  { value: "#7a5af0", label: "Dusk" },
]

/** A label for projects, with a name and a color. */
export default function ColorPickerDemo({
  onSave = () => {},
}: {
  onSave?: (label: { name: string; color: string }) => void
}) {
  return (
    <Card title="New label" className="w-full max-w-sm">
      <form
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          onSave({
            name: String(data.get("name")),
            color: String(data.get("color")),
          })
        }}
      >
        <Input label="Name" name="name" defaultValue="Renovation" />
        <ColorPicker
          label="Color"
          name="color"
          defaultValue="#0f9d8a"
          swatches={brand}
        />
        <Button type="submit" fullWidth>
          Add label
        </Button>
      </form>
    </Card>
  )
}
```
