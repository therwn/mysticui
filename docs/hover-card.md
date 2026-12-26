# HoverCard

Install: `npx shadcn@latest add @mystic/hover-card`

Shows who or what is behind a link before anyone goes there. The card unfolds from the words of the link.

```tsx
import { HoverCard, HoverCardGroup } from "@/components/mystic/hover-card"
```

## Props

`HoverCard`

| Prop | Type | Default | Notes |
|---|---|---|---|
| `content` | `ReactNode` | required | What the card shows |
| `children` | one element | required | The link: an `<a>` or your router's `<Link>` |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Turns over where there is no room |
| `align` | `"start" \| "center" \| "end"` | `"start"` | |
| `delay`, `closeDelay` | `number` | `500`, `250` | How long the pointer has to rest, in milliseconds |
| `className` | `string` | | Goes to the card, for example `w-80`. It is 288px wide |

`HoverCardGroup` goes around several of them. They share one card that goes on from link to link and changes what it shows.

## Behavior

- There is no trigger and no content part. Wrap the link, and pass the card as `content`.
- A finger cannot hover, and nothing opens there. Whatever is in the card has to be on the page behind the link too.
- The content is only on the page while the card is open. A component in it can start fetching when it appears, with a Skeleton as high as what comes.
- It also opens when the link gets the keyboard focus, but the keyboard does not go into it. So no form and no button that is found nowhere else.
- It is for links. For a few words about a button, use Tooltip. For something that opens on a press, use Popover.
- Put a HoverCardGroup around a list of names or a text with several links.

## Examples

```tsx
"use client"

import { Avatar } from "@/components/mystic/avatar"
import { HoverCard, HoverCardGroup } from "@/components/mystic/hover-card"

type Person = { name: string; role: string; about: string; href: string }

const team: Person[] = [
  {
    name: "Ada Winter",
    role: "Design",
    about: "Looks after the colors and the type.",
    href: "/people/ada",
  },
  {
    name: "Jonas Reed",
    role: "Engineering",
    about: "Builds the editor, and answers questions about it.",
    href: "/people/jonas",
  },
]

/** The people of a project. One card goes on from name to name. */
export default function HoverCardDemo({
  people = team,
}: {
  people?: Person[]
}) {
  return (
    <HoverCardGroup>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm/5">
        {people.map(({ name, role, about, href }) => (
          <li key={name}>
            <HoverCard
              content={
                <div className="flex gap-3">
                  <Avatar name={name} />
                  <div className="min-w-0">
                    <p className="font-semibold">{name}</p>
                    <p className="text-mystic-mute">{role}</p>
                    <p className="mt-2">{about}</p>
                  </div>
                </div>
              }
            >
              <a href={href} className="underline underline-offset-4">
                {name}
              </a>
            </HoverCard>
          </li>
        ))}
      </ul>
    </HoverCardGroup>
  )
}
```
