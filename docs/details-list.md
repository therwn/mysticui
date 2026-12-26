# DetailsList

Install: `npx shadcn@latest add @mystic/details-list`

What is known about one thing: an order, a person, a file. Works in server components.

```tsx
import { DetailsList, type Detail } from "@/components/mystic/details-list"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `Detail[]` | required | In the order in which people look for them |
| `align` | `"start" \| "end"` | `"start"` | `end` puts the values at the far edge, for sums that are compared |
| `stacked` | `boolean` | `false` | Names above the values, everywhere |
| `empty` | `string` | `"Not set"` | In place of a value that is not there |

### Detail

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | One to three words, no colon |
| `value` | `ReactNode` |  | Text, a Badge, an Avatar with a name, a link |
| `icon` | `ReactNode` |  | Before the label. Give one to all or to none |
| `copy` | `string` |  | A small button that copies this, for a number or an address |

## Behavior

- The names take as much room as the longest one needs, up to 40%. Where the list itself is narrower than 20rem, they stand above the values. With `align="end"` they always stay beside them.
- An empty value is said, not left out, because a gap looks like a mistake. Leave out the whole item when nobody would miss it.
- It is a `dl`, and is read as pairs. Rows with several values each are a Table.
- It brings no card and no lines. In a Card it goes into a `CardText`, so that it stands in line with the title.

## Examples

```tsx
import { Badge } from "@/components/mystic/badge"
import { Card, CardText } from "@/components/mystic/card"
import { DetailsList } from "@/components/mystic/details-list"

export default function DetailsListDemo() {
  return (
    <Card title="Order" className="w-full max-w-md">
      <CardText>
        <DetailsList
          items={[
            { label: "Number", value: "HB-20418", copy: "HB-20418" },
            {
              label: "Status",
              value: <Badge tone="success">On its way</Badge>,
            },
            { label: "Customer", value: "Mara Lindqvist" },
            { label: "Note" },
          ]}
        />
      </CardText>
    </Card>
  )
}
```
