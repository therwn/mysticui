# TransferList

Install: `npx shadcn@latest add @mystic/transfer-list`

Two lists side by side: what there is, and what was chosen. What is pressed flies over to the other one.

```tsx
import { TransferList } from "@/components/mystic/transfer-list"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `options` | `TransferOption[]` | required | All of them, in the order of the left list |
| `label`, `chosenLabel` | `string` | required | Over the two lists: "Columns", "In the export" |
| `value`, `defaultValue` | `string[]` | `[]` | Those on the right, in the order they came there |
| `onValueChange` | `(value: string[]) => void` |  |  |
| `searchLabel` | `string` |  | With it there is a search over the left list. For more than about ten |
| `rows` | `number` | `6` | How many are seen at once. The height never changes |
| `empty`, `chosenEmpty`, `foundNothing` | `ReactNode` | `in English` | What stands in a list without rows |
| `addAllLabel`, `removeAllLabel`, `addLabel`, `removeLabel` | `string` | `in English` | The buttons |
| `name` | `string` |  | A form gets every chosen value under it |
| `disabled` | `boolean` | `false` |  |

### TransferOption

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value`, `label` | `string` | required |  |
| `description` | `string` |  | A second, quieter line. It is searched too |
| `icon` | `ReactNode` |  | Before the label, such as an Avatar with `size="sm"` |
| `disabled` | `boolean` | `false` | Stays on its side, for what always belongs to it |

## Behavior

- For what people put together with care and want to see at once: columns, members, rights. For a few short ones: Combobox with `multiple`. For five or fewer: checkboxes.
- One press moves one row. There is no selecting first and no arrow buttons in the middle.
- "Add all" takes only what the search has left.
- After a press the keyboard stays in the same list, on the next row, so several can go one after the other.
- Below 28rem of its own width the lists stand one below the other.
- The right list keeps the order in which things came. To let people order it, show a SortableList below.

## Examples

```tsx
"use client"

import * as React from "react"

import { TransferList } from "@/components/mystic/transfer-list"

const columns = [
  { value: "name", label: "Name", disabled: true },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "company", label: "Company" },
  { value: "plan", label: "Plan" },
]

export default function TransferListDemo() {
  const [chosen, setChosen] = React.useState(["name", "email"])

  return (
    <TransferList
      label="Columns"
      chosenLabel="In the export"
      options={columns}
      value={chosen}
      onValueChange={setChosen}
      rows={5}
      className="max-w-xl"
    />
  )
}
```
