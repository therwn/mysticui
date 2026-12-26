# Separator

Install: `npx shadcn@latest add @mystic/separator`

A quiet line between two parts, and a word in it if it needs one.

```tsx
import { Separator } from "@/components/mystic/separator"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | A vertical one stands in a row and is as high as what is beside it |
| `children` | `ReactNode` | | A word or two in the line: "or", "Today". Only in a horizontal one |
| `align` | `"center" \| "start"` | `"center"` | Where the word stands. `start` for the name of what comes below |
| `className` and the rest of a `<div>` | | | |

## Behavior

- It has no space around it. The `gap` of the layout gives it, so the line stands in the middle of it. Do not add `my-4`.
- Try without it first. Space alone sets two parts apart, and so do cards. A line helps where the parts are close together, or look alike.
- In a Card it runs through to the edges of the fields. For a line under text only, give it `className="mx-(--mystic-pad) w-auto"`.
- Between the rows of a menu there is `MenuSeparator`.
- With a word in it, the word is read out. Without one, it is a `separator` for screen readers.
- It needs no `"use client"`.

## Examples

```tsx
import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Input } from "@/components/mystic/input"
import { Separator } from "@/components/mystic/separator"

/** Two ways into the same account. The gap of the form gives the line its space. */
export default function SeparatorDemo() {
  return (
    <Card title="Sign in" className="w-full max-w-md">
      <form noValidate className="grid gap-(--mystic-gap)">
        <Input label="Email" name="email" type="email" autoComplete="email" />
        <Button type="submit" fullWidth>
          Send a link
        </Button>
        <Separator>or</Separator>
        <Button type="button" variant="secondary" fullWidth>
          Continue with a passkey
        </Button>
      </form>
    </Card>
  )
}
```
