# Card

Install: `npx shadcn@latest add @mystic/card`

Container with a title, content and actions. It can also be one large link.

```tsx
import { Card, CardActions, CardText } from "@/components/mystic/card"
```

## Parts

| Part | Use |
|---|---|
| `Card` | The surface, with its `title`, `description` and `action`. There is no `CardHeader`, `CardTitle`, `CardContent` or `CardFooter` |
| `CardText` | Plain text, a list, a table: anything without a surface of its own. Lines up with the title |
| `CardActions` | The buttons at the bottom. They share the width evenly and keep it while loading, without `fullWidth`. A single one fills it |

## Props of Card

| Prop | Type | Default | Notes |
|---|---|---|---|
| `title`, `description` | `ReactNode` | | Leave both out for a card without a header |
| `action` | `ReactNode` | | One small thing in the top right corner: a `size="sm"` Button, a Menu, a status |
| `level` | `2` to `6` | `2` | The heading level of the title. In a list of cards, one below the heading of the list |
| `render` | element | | Makes the whole card a link or a button: `render={<Link href="/plans" />}` |

## Behavior

- The card pads 12px, and its title and text stand 28px from the edge. With a field in it, everything begins at 28px: the title, the fields, the rows and the buttons, with the same air below. It sees that by itself, so do not add padding of your own.
- Fields, buttons, an Accordion, a Tree and a CodeBlock go right inside it, as children. Text goes in `CardText`, and a row of your own takes `px-(--mystic-indent)`.
- 20px between the header, the content and the actions is built in. A group of fields sets the space between them: `<form className="grid gap-(--mystic-gap)">`. Its button goes at the end of the form with `fullWidth`, and `CardActions` is not needed.
- A list of people or things is plain rows in a `CardText`, without lines between them. The state stands before the button, so the states are below each other. A ghost button at the end takes `-mr-3`, or `-mr-2` with only an icon, so that its label and not its padding ends where the text ends:

```tsx
<CardText>
  <ul aria-label="People" className="grid">
    <li className="flex items-center gap-3 py-2">
      <Avatar name="Ada Wells" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">Ada Wells</p>
        <p className="truncate text-[0.8125rem]/5 text-mystic-mute">Product designer</p>
      </div>
      <Badge dot>Active</Badge>
      <Button size="sm" variant="ghost" className="-me-3" aria-label="Edit Ada Wells">Edit</Button>
    </li>
  </ul>
</CardText>
```

- An image goes right inside too, with `className="w-full rounded-(--mystic-radius-button)"`: the corner of the card minus its padding.
- With `render`, the card is raised and answers to hover, press and keyboard focus. It must not hold another link, a button or an `action` that can be pressed.
- Cards beside each other are as high as the highest one: `<div className="grid gap-(--mystic-gap-card) sm:grid-cols-3">`. Nothing else is needed. The text stays below its title, and `CardActions` stand at the bottom, on one line. On a phone they go below each other.
- Cards are `gap-(--mystic-gap-card)` apart, 12px on medium, side by side or one below the other. The ground around them has no less at its edge: `p-(--mystic-gap-card)`. Cards with `render` take `gap-(--mystic-gap)`, which on layered leaves room for their trays.
- Do not put a card inside a card. Do not give it a shadow or a border.

## Examples

```tsx
import { Button } from "@/components/mystic/button"
import { Card, CardActions, CardText } from "@/components/mystic/card"
import { DetailsList } from "@/components/mystic/details-list"

/** One card with facts and buttons, and two that are links. */
export default function CardDemo() {
  return (
    <div className="grid gap-(--mystic-gap-card)">
      <Card title="Team plan" description="Renews on March 12.">
        <CardText>
          <DetailsList
            items={[
              { label: "People", value: "8 of 10" },
              { label: "Price", value: "$96 a month" },
            ]}
          />
        </CardText>
        <CardActions>
          <Button variant="secondary">See invoices</Button>
          <Button>Add people</Button>
        </CardActions>
      </Card>

      <div className="grid gap-(--mystic-gap)">
        <Card
          level={3}
          title="Payment method"
          description="Visa ending in 4242."
          render={<a href="/billing/payment" />}
        />
        <Card
          level={3}
          title="Billing address"
          description="Used on every invoice."
          render={<a href="/billing/address" />}
        />
      </div>
    </div>
  )
}
```
