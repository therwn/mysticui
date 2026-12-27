# ToggleGroup

Install: `npx shadcn@latest add @mystic/toggle-group`

Segmented control for one or several choices. One of them, and a plate slides to it: a segmented control. Or with `multiple` any number of them, each on or off by itself: the buttons of a toolbar.

```tsx
import { ToggleGroup } from "@/components/mystic/toggle-group"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the group for screen readers. It is not shown |
| `options` | `{ value: string, label: string, icon?: ReactNode, shortcut?: string, disabled?: boolean }[]` | required | `label` is always given, also with `iconOnly` |
| `multiple` | `boolean` | `false` | Any number of them can be on |
| `value`, `defaultValue` | `string \| null`, with `multiple` `string[]` | | |
| `onValueChange` | `(value: string) => void`, with `multiple` `(value: string[]) => void` | | With `multiple` in the order of the options |
| `iconOnly` | `boolean` | `false` | Shows only the icons. The labels become tooltips, with the `shortcut` if there is one |
| `fullWidth` | `boolean` | `false` | Fills its container and shares the width evenly |
| `name` | `string` | | Sends the choice with a form. Only for one choice |
| `disabled`, `className` | | | `className` for the place in the layout |

## Behavior

- It takes `options`. There is no `ToggleGroupItem` and no `type="single"`.
- With one choice, one is always chosen: pressing it again does not turn it off. For a filter that can be empty, add an option "All". Pass a `value` or a `defaultValue`, unless nothing is known yet.
- With `multiple`, neighbours that are on melt into one plate. So put options next to each other that belong together.
- It takes effect at once, like a Switch: how a list is shown, a period of a chart, the size of a text. In a form that is sent, RadioGroup and CheckboxGroup have room for a visible name and a message.
- Do not add a `Tooltip` of your own around it. `iconOnly` has one bubble that slides from button to button.
- The keys of `shortcut` are only shown. Reacting to them is up to you.
- The arrow keys move between the options. With one choice they also choose.
- 40px high, as Button and TabsList are. More than five, or long words: Select. If the choice shows another section with content of its own: Tabs.

## Examples

```tsx
"use client"

import * as React from "react"

import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/components/mystic/icons"
import { ToggleGroup } from "@/components/mystic/toggle-group"

export default function ToggleGroupDemo() {
  const [period, setPeriod] = React.useState("week")
  const [marks, setMarks] = React.useState<string[]>(["bold", "italic"])

  return (
    <div className="grid justify-items-center gap-6">
      <ToggleGroup
        label="Period"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={period}
        onValueChange={setPeriod}
      />
      <ToggleGroup
        multiple
        iconOnly
        label="Text style"
        options={[
          { value: "bold", label: "Bold", icon: <BoldIcon /> },
          { value: "italic", label: "Italic", icon: <ItalicIcon /> },
          { value: "underline", label: "Underline", icon: <UnderlineIcon /> },
        ]}
        value={marks}
        onValueChange={setMarks}
      />
    </div>
  )
}
```
