# Badge

Install: `npx shadcn@latest add @mystic/badge`

Says the state of what is beside it in one or two words. It is only read, never pressed.

```tsx
import { Badge } from "@/components/mystic/badge"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `tone` | `"neutral" \| "accent" \| "success" \| "warning" \| "error"` | `"neutral"` | What it means, not how it looks: `neutral` for the usual state, `success` for something just reached, `warning` for what waits for somebody, `error` for what stopped. There is no `variant`, `"destructive"` or `"outline"` |
| `size` | `"md" \| "sm"` | `"md"` | 24px or 20px high. The small one is for counts and beside a title |
| `dot` | `boolean` | `false` | A dot before the words, for a state that can change: Active, Invited, Suspended. Not for a kind, such as Beta or Admin. In one list, all badges have it or none |
| `icon` | `ReactNode` | | An icon in place of the dot. It gets its size from the badge |
| `className` and other `span` props | | | |

## Behavior

- The words carry the meaning, the color only helps. Never a badge with only a dot, and never two states that differ only in color.
- Most badges are `neutral`. If everything on a screen is colored, nothing stands out. `accent` is for something new, not for decoration.
- One or two words, no sentence: "Pending", not "Waiting for approval". It does not wrap.
- In a list it stands at the end of the row, so all states are below each other. If the row ends with a button or a menu, right before that. After a title: `size="sm"`, in the same line.
- It works in a server component.
- For something to press, use Button with `size="sm"`. For a filter that is on or off, use Checkbox or Tabs. For the result of an action, use Toast.

## Examples

```tsx
import { Avatar } from "@/components/mystic/avatar"
import { Badge } from "@/components/mystic/badge"

const people = [
  {
    name: "Ada Wells",
    email: "ada@studio.com",
    state: "Joined",
    tone: "success",
  },
  {
    name: "Noor Haddad",
    email: "noor@studio.com",
    state: "Pending",
    tone: "warning",
  },
  {
    name: "Tom Reyes",
    email: "tom@studio.com",
    state: "Left",
    tone: "neutral",
  },
] as const

export default function BadgeDemo() {
  return (
    <ul className="grid w-full max-w-md">
      {people.map(({ name, email, state, tone }) => (
        <li
          key={email}
          className="flex items-center gap-3 py-(--mystic-pad-row) text-sm/5"
        >
          <Avatar name={name} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-[0.8125rem]/5 text-mystic-mute">
              {email}
            </p>
          </div>
          <Badge tone={tone} dot>
            {state}
          </Badge>
        </li>
      ))}
    </ul>
  )
}
```
