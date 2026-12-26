# Meter

Install: `npx shadcn@latest add @mystic/meter`

How full something is, and what it is made of: storage, seats, a limit.

```tsx
import { Meter } from "@/components/mystic/meter"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | What is measured |
| `value` | `number` | all `parts` together |  |
| `max` | `number` | `100` |  |
| `parts` | `{ label, value, text? }[]` |  | What it is made of, the largest first. Up to five, each with its name below. `text` is how its value reads: "12 GB" |
| `text` | `string` | a percentage | How the value reads: `` text={`${used} of 50 GB`} `` |
| `tone` | `"neutral" \| "success" \| "warning" \| "error"` | `"neutral"` | For the bar without `parts` |
| `message` | `ReactNode` |  | One quiet line below: what to do about it |
| `locale` | `string` | `lang` of the page | The language of the percentage |

## Behavior

- It does not run anywhere. For work that goes on and ends there is Progress.
- The color does not change by itself, because only you know what a value means: `tone={used > 0.9 ? "warning" : "neutral"}`. Never by color alone: say it in `message` too.
- More than `max` is drawn as full, and the text says the true number.
- The parts go from dark to light, not through colors. More than five: put the small ones together as "Other".
- It has no side padding. Among fields, give it `className="px-(--mystic-pad)"`.

## Examples

```tsx
import { Meter } from "@/components/mystic/meter"

/** What takes the room, and how much of it is left. */
export default function MeterDemo() {
  return (
    <Meter
      label="Storage"
      max={50}
      text="31 of 50 GB"
      parts={[
        { label: "Photos", value: 18, text: "18 GB" },
        { label: "Films", value: 9, text: "9 GB" },
        { label: "Documents", value: 4, text: "4 GB" },
      ]}
      className="w-full max-w-md"
    />
  )
}
```
