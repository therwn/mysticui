# LiveNumber

Install: `npx shadcn@latest add @mystic/live-number`

A number that changes while someone looks at it. Its digits roll to the new value, up when it grows and down when it falls, and what stands beside it makes room.

```tsx
import { LiveNumber } from "@/components/mystic/live-number"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `number` | required | Pass a new one and it rolls there. There is no `from`, no `duration` and no `start` |
| `format` | `Intl.NumberFormatOptions \| (value: number) => string` | | `{ style: "currency", currency: "USD" }`, or words of your own: ``(n) => `${n} online` `` |
| `locale` | `string` | `lang` of the page | The language of the number |
| `announce` | `boolean` | `false` | Reads every change out loud. Only for a number that changes now and then, and that people wait for |
| `className` | `string` | | Size and weight, such as `text-3xl/9 font-semibold tracking-tight`. Everything else a `span` takes works too |

## Behavior

- It does not count. The first value simply stands there, because a number that runs up from zero says something wrong until it arrives.
- Only digits roll. Words, a currency sign and a point stay as they are. The words of `format` may change with the value, such as "1 guest" and "2 guests".
- It is as high as its text, and never changes its height. A digit more opens it on the spring, so a line around it is pushed and does not jump.
- Numbers that change more than about six times a second are written without rolling, since nobody could read them.
- NumberField, Progress, Pagination, Table and ActionBar roll their numbers by themselves.
- Say with words what the number is. A color for up and down alone is not enough.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card, CardActions, CardText } from "@/components/mystic/card"
import { MinusIcon, PlusIcon } from "@/components/mystic/icons"
import { LiveNumber } from "@/components/mystic/live-number"

const price = 24

/** The total follows the number of seats. */
export default function LiveNumberDemo() {
  const [seats, setSeats] = React.useState(4)
  const total = seats * price

  return (
    <Card title="Team plan" className="w-full max-w-sm">
      <CardText className="flex items-end justify-between gap-4">
        <div className="grid gap-1">
          <LiveNumber
            value={total}
            format={{
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 0,
            }}
            announce
            className="text-3xl/9 font-semibold tracking-tight"
          />
          <LiveNumber
            value={seats}
            format={(count) =>
              `${count} ${count === 1 ? "seat" : "seats"}, billed monthly`
            }
            className="text-[0.8125rem]/5 text-mystic-mute"
          />
        </div>
        <div className="flex gap-(--mystic-gap)">
          <Button
            size="sm"
            variant="secondary"
            aria-label="One seat less"
            icon={<MinusIcon />}
            disabled={seats === 1}
            focusableWhenDisabled
            onClick={() => setSeats(seats - 1)}
          />
          <Button
            size="sm"
            variant="secondary"
            aria-label="One seat more"
            icon={<PlusIcon />}
            onClick={() => setSeats(seats + 1)}
          />
        </div>
      </CardText>
      <CardActions>
        <Button fullWidth>Continue</Button>
      </CardActions>
    </Card>
  )
}
```
