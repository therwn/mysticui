# JsonView

Install: `npx shadcn@latest add @mystic/json-view`

Data to look into, such as the answer of a server or the settings of a tool.

```tsx
import { JsonView } from "@/components/mystic/json-view"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `unknown` | required | The data itself, not a text of it. Use `JSON.parse` first |
| `label` | `string` | required | What it is, for screen readers |
| `depth` | `number` | `1` | How many levels are open at first |
| `copy` | `boolean` | `true` | A button on every row that copies its value |

## Behavior

- Up and down walk through the rows, right opens, left closes or goes to the level above, Enter turns it over.
- What is closed is not drawn, so large data opens at once. A list shows 100 rows at a time.
- A row copies its own part: a text without its quotation marks, everything else as JSON.
- It is for people who know what JSON is. Everybody else gets a DetailsList with names they understand.
- It brings no box. The examples put it on `mystic-well`.
- For JSON that is shown as an example in a text, take CodeBlock.

## Examples

```tsx
"use client"

import { JsonView } from "@/components/mystic/json-view"

const order = {
  id: "ord_20418",
  paid: true,
  total: 281.4,
  coupon: null,
  customer: { name: "Mara Lindqvist", city: "Gothenburg" },
  nights: ["2027-06-12", "2027-06-13"],
}

export default function JsonViewDemo() {
  return (
    <JsonView
      label="Order"
      value={order}
      className="mystic-well max-w-md rounded-(--mystic-radius-control) p-3"
    />
  )
}
```
