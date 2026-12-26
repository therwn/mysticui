# Tooltip

Install: `npx shadcn@latest add @mystic/tooltip`

Says in a few words what a button does, when the pointer rests on it or the keyboard reaches it.

```tsx
import { Tooltip, TooltipGroup } from "@/components/mystic/tooltip"

<Tooltip content="Bold" shortcut="Ctrl B">
  <Button variant="ghost" size="sm" icon={<BoldIcon />} aria-label="Bold" />
</Tooltip>
```

One component around one element. There is no `TooltipProvider`, `TooltipTrigger` or `TooltipContent`.

## Props

| Prop | Of | Type | Default | Notes |
|---|---|---|---|---|
| `content` | `Tooltip` | `ReactNode`, required | | A few words, without a period. A reason may be a sentence. It wraps at 256px |
| `shortcut` | `Tooltip` | `string` | | Shown after the text. Listening for the keys is up to you. Do not show keys that do nothing |
| `side` | `Tooltip` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | It moves to the other side when there is no room |
| `away` | `Tooltip` | `number` | `0` | Pixels further from the button. Only when the button lies in a bar that the tooltip should clear |
| `delay` | `Tooltip` | `number` | `600` | Milliseconds that the pointer has to rest. The keyboard does not wait |
| `disabled` | `Tooltip` | `boolean` | `false` | Never opens |
| `children` | `Tooltip` | one element | | It must take focus: a Button, a link |

## Behavior

- Wrap buttons that stand side by side in one `TooltipGroup`. They share one bubble, which slides from button to button and changes its width. After the first one there is no delay.
- It does not open on touch screens, and screen readers do not read it. So a button with only an icon needs its own `aria-label`, and nothing important may be said only here. If people need it to go on, write it on the page, or use a Popover.
- To say why a button is disabled: `<Button disabled focusableWhenDisabled>`. Without `focusableWhenDisabled` the keyboard cannot reach it.
- In a toolbar, the buttons are `variant="ghost" size="sm"` and `gap-1` apart, as in the example. They have no surface, so they need no more room.
- Do not repeat a label that is already in view. Do not put a link or a button inside.
- With a Menu or a Popover on the same button, put the trigger inside the tooltip: `<Tooltip content="More"><MenuTrigger render={…} /></Tooltip>`, with both inside `Menu`.

## Examples

```tsx
"use client"

import { Button } from "@/components/mystic/button"
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/components/mystic/icons"
import { Tooltip, TooltipGroup } from "@/components/mystic/tooltip"

const tools = [
  { label: "Bold", keys: "Ctrl B", icon: <BoldIcon /> },
  { label: "Italic", keys: "Ctrl I", icon: <ItalicIcon /> },
  { label: "Underline", keys: "Ctrl U", icon: <UnderlineIcon /> },
]

/** A toolbar of icons. One bubble slides from button to button. */
export default function TooltipDemo({
  onFormat = () => {},
}: {
  onFormat?: (format: string) => void
}) {
  return (
    <TooltipGroup>
      <div role="group" aria-label="Text format" className="flex gap-1">
        {tools.map(({ label, keys, icon }) => (
          <Tooltip key={label} content={label} shortcut={keys}>
            <Button
              variant="ghost"
              size="sm"
              aria-label={label}
              onClick={() => onFormat(label)}
              icon={icon}
            />
          </Tooltip>
        ))}
      </div>
    </TooltipGroup>
  )
}
```
