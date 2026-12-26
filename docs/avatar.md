# Avatar

Install: `npx shadcn@latest add @mystic/avatar`

Shows a person as a picture, or as initials where there is none. `AvatarGroup` lays several over each other, with a gap that is really cut out, so it fits on any ground.

```tsx
import { Avatar, AvatarGroup } from "@/components/mystic/avatar"
```

## Props

| Prop | Of | Type | Notes |
|---|---|---|---|
| `name` | `Avatar` | `string`, required | Whose it is. Read out, and shortened to the first letters of the first and the last name |
| `src` | `Avatar` | `string \| null` | The picture. Until it is there, or if it cannot be loaded, the initials are. `null` is fine |
| `size` | both | `"xs" \| "sm" \| "md" \| "lg"` | 24, 32, 40 or 56px. `Avatar` starts with `"md"`, a group with `"sm"`. In a group, set it on the group |
| `max` | `AvatarGroup` | `number` | Shows this many, then how many more: "+3". Default 4 |
| `total` | `AvatarGroup` | `number` | How many there are in all, when you pass only the first few |
| `aria-label` | `AvatarGroup` | `string` | What the group is: "Team" |

## Behavior

- There is no `AvatarImage` or `AvatarFallback`. Pass `name` and `src`.
- Its corner is that of a control of the same height: a rounded square, not a circle. Do not add `rounded-full`.
- If the name stands beside it, give the avatar `aria-hidden`, or the name is read twice.
- The picture fills the square and is cut at the sides if it is not square itself.
- It is not a button. To open a menu from it, put it in a Button as `<Button variant="ghost" size="sm" aria-label="Account"><Avatar name="…" size="xs" aria-hidden /></Button>`.
- The children of `AvatarGroup` are `Avatar` elements, without a wrapper around them.
- "+1" never appears: the one person is shown instead.

## Examples

```tsx
import { Avatar, AvatarGroup } from "@/components/mystic/avatar"

const team = ["Ada Wells", "Noor Haddad", "Tom Reyes", "Mia Sato", "Leo Brandt", "Ines Costa"]

/** Without a picture here. Pass the address of one as `src`. */
export default function AvatarDemo() {
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex items-center gap-4">
        <Avatar name="Ada Wells" size="lg" />
        <Avatar name="Noor Haddad" />
        <Avatar name="Tom Reyes" size="sm" />
        <Avatar name="Mia Sato" size="xs" />
      </div>
      <AvatarGroup max={4} aria-label="Team">
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
    </div>
  )
}
```
