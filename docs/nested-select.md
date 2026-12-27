# NestedSelect

Install: `npx shadcn@latest add @mystic/nested-select`

Select for options with several levels. The next level slides into the same list, on a phone as well as on a large screen.

```tsx
import {
  NestedSelect,
  type NestedOption,
} from "@/components/mystic/nested-select"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field and moves up |
| `options` | `NestedOption[]` | required | The first level |
| `value`, `defaultValue` | `string[]` | `[]` | The way there, from the first level down: `["living", "seats", "sofas"]` |
| `onValueChange` | `(value: string[]) => void` |  | The whole way, only when something at the end of it was chosen |
| `backLabel` | `string` | `"Back to"` | Before the name of the level above, for screen readers |
| `message` | `ReactNode` |  | One line below the field. It makes its own room |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | The Form around it can set it too |
| `name` | `string` |  | A form gets the last value of the way only, so give each one a value of its own |
| `required`, `disabled` | `boolean` | `false` |  |

### NestedOption

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` | required | Unique among those beside it |
| `label` | `string` | required |  |
| `description` | `ReactNode` |  | A second, quieter line |
| `options` | `NestedOption[]` |  | What lies in it. With these it opens and cannot be chosen itself |
| `disabled` | `boolean` | `false` | Stays in view |

## Behavior

- Only what has no `options` can be chosen. If "all of Kitchen" is a choice too, make it the first option in there.
- Arrow right or Enter goes in, arrow left goes back, letters jump to a name, Escape closes.
- It opens on the level of what is chosen.
- For two or three levels. For one level with headings: Select. For a hundred names or more: Combobox with the way as `description`, because typing is faster than walking.
- To look around in levels without choosing a value, such as in files: Tree.

## Examples

```tsx
import {
  NestedSelect,
  type NestedOption,
} from "@/components/mystic/nested-select"

const categories: NestedOption[] = [
  {
    value: "kitchen",
    label: "Kitchen",
    options: [
      { value: "knives", label: "Knives" },
      { value: "pots", label: "Pots and pans" },
    ],
  },
  {
    value: "garden",
    label: "Garden",
    options: [
      { value: "chairs", label: "Garden chairs" },
      { value: "grills", label: "Grills" },
    ],
  },
  { value: "gifts", label: "Gift cards" },
]

export default function NestedSelectDemo() {
  return (
    <NestedSelect
      label="Category"
      name="category"
      options={categories}
      className="w-full max-w-sm"
    />
  )
}
```
