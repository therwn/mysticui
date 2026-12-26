# StatusDot

Install: `npx shadcn@latest add @mystic/status-dot`

Whether somebody is there: alone, with words, or at the corner of an Avatar.

```tsx
import { StatusDot } from "@/components/mystic/status-dot"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `status` | `"online" \| "away" \| "busy" \| "offline"` | required | A disc, a moon, a disc with a bar, a ring |
| `label` | `string` | `the status in English` | What it says. Pass it in the language of the page |
| `showLabel` | `boolean` | `false` | Shows the words beside it |
| `children` | `ReactNode` |  | An Avatar. The dot sits at its corner, in a gap that is cut out of it |

## Behavior

- Each state has a form of its own, so it can be told without seeing the color. One turns into the next.
- Around an Avatar: `<StatusDot status="away"><Avatar name="Mara" /></StatusDot>`. The gap is really cut out, so it needs no ground color and works on any surface. It follows the size of the Avatar.
- Only for people, and for machines that are like them. For the state of a thing, such as "Paid", there is Badge.
- Not inside an AvatarGroup: the next one lies over the corner.

## Examples

```tsx
import { Avatar } from "@/components/mystic/avatar"
import { StatusDot, type Presence } from "@/components/mystic/status-dot"

const people: { name: string; status: Presence; note: string }[] = [
  { name: "Mara Lindqvist", status: "online", note: "Here" },
  { name: "Tom Okafor", status: "busy", note: "In a meeting until three" },
  { name: "June Park", status: "away", note: "Back in ten minutes" },
]

/** Who can be asked right now. */
export default function StatusDotDemo() {
  return (
    <ul className="grid w-full max-w-sm gap-4 text-sm/5">
      {people.map(({ name, status, note }) => (
        <li key={name} className="flex items-center gap-3">
          <StatusDot status={status}>
            <Avatar name={name} />
          </StatusDot>
          <span className="min-w-0">
            <span className="block truncate font-medium">{name}</span>
            <span className="block truncate text-[0.8125rem]/5 text-mystic-mute">
              {note}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
```
