# ChoiceCards

Install: `npx shadcn@latest add @mystic/choice-cards`

Pick one of a few, where each needs a few words: a plan, a way of delivery, a kind of project. The card that is chosen gets a firm edge and its dot, where it stands.

```tsx
import { ChoiceCards } from "@/components/mystic/choice-cards"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Names the group |
| `options` | `{ value, label, description?, icon?, note?, disabled? }[]` | required | `note` stands at the bottom of every card, at the same height: a price, or how long it takes |
| `value`, `defaultValue` | `string \| null` | `null` | `null` or `""` means nothing is chosen |
| `onValueChange` | `(value) => void` |  | Gets the value, no event |
| `columns` | `number` | `3` | At most this many beside each other. Where a card would get narrower than 176px, there are fewer |
| `message` | `ReactNode` |  | One line below the cards: help, or what is wrong |
| `status` | `"idle" \| "error"` | `"idle"` |  |
| `name`, `required`, `disabled`, `id`, `ref` |  |  | A form gets the value under this `name` |
| `className` | `string` |  | Applies to the whole group |

## Behavior

- It is a RadioGroup: one Tab stop, and the arrow keys choose. The whole card can be pressed.
- Two to six options. For short words without an explanation use RadioGroup, for more than six Select.
- Cards beside each other are equally high. Keep the descriptions about equally long, and never put a button or a field into a card.
- A link in a `label` still works by itself. Do not build cards like these from Card and `onClick`.
- Give one a `defaultValue` when most people take it. Do not start without one just to make people think.

## Examples

```tsx
"use client"

import * as React from "react"

import { ChoiceCards } from "@/components/mystic/choice-cards"
import { LayersIcon, PersonIcon } from "@/components/mystic/icons"

/** A plan, chosen from two cards. A form gets it under "plan". */
export default function ChoiceCardsDemo() {
  const [plan, setPlan] = React.useState("team")

  return (
    <ChoiceCards
      label="Plan"
      name="plan"
      columns={2}
      value={plan}
      onValueChange={setPlan}
      options={[
        {
          value: "solo",
          label: "Solo",
          icon: <PersonIcon />,
          description: "For one person and three projects.",
          note: "$9 a month",
        },
        {
          value: "team",
          label: "Team",
          icon: <LayersIcon />,
          description: "Up to ten people, and as many projects as you like.",
          note: "$29 a month",
        },
      ]}
      message="You can change it at any time."
      className="w-full max-w-lg"
    />
  )
}
```
