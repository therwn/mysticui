# Combobox

Install: `npx shadcn@latest add @mystic/combobox`

Select with search, for one or several options. It is Select with a search: the field itself grows into the list, and what is typed stands where the value was. The list gets shorter while typing, and its height follows on the spring.

```tsx
import { Combobox, type ComboboxOption } from "@/components/mystic/combobox"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | Rests inside the field, moves up when something is chosen |
| `options` | `ComboboxOption[]` | required | `{ value: string, label: string, description?: ReactNode, keywords?: string, icon?: ReactNode, disabled?: boolean }`. `keywords` are not shown, they only help to find the option. `icon` stands before the label in the row and in the field, up to 20px wide |
| `value` | `string \| null` | | The chosen `value`. `null` or `""` means nothing is chosen. With `multiple` a `string[]` |
| `defaultValue` | `string \| null` | `null` | For when the field keeps the choice itself. With `multiple` a `string[]` |
| `onValueChange` | `(value \| null) => void` | | Gets the value, not an event. `null` only comes from the clear button. With `multiple` it gets a `string[]`, in the order they were chosen |
| `multiple` | `boolean` | `false` | Any number of options. See below |
| `placeholder` | `string` | | What to type, shown in the open field while nothing is chosen: "Name or code". The closed field shows the `label` |
| `empty` | `ReactNode` | `"Nothing found"` | Stands in place of the rows when nothing matches. Always pass it in the language of the page |
| `find` | `(words) => ComboboxOption[]` | | Makes the rows for what was typed, also ones that are not in `options`. Without it, the `options` that contain the words stay. What is chosen has to be in `options` afterwards, so add it there. Keep it in `useCallback` |
| `startAt` | `string` | | The `value` whose row comes first into sight while nothing is chosen |
| `mark` | `ReactNode` | | A mark at the end of the field, in place of the arrow |
| `clearLabel` | `string` | | Adds a button that empties the field. This is its name for screen readers: "Clear city". Without it, a choice cannot be cleared |
| `message` | `ReactNode` | | One line below. Announced to screen readers. Empty takes no space |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | You own it. While `"loading"`, the list does not open |
| `name`, `required`, `disabled`, `onBlur` | | | As in Select. The value is submitted, not the label |
| `ref` | `Ref<HTMLButtonElement>` | | The closed field, for example to focus it on an error. `id` goes there too |
| `className` | `string` | | Goes to the whole field. Use it for width and grid placement only |

## Behavior

- It is one component. There is no `ComboboxInput`, `ComboboxContent` or `ComboboxItem`, and no Popover with a Command inside to build. Pass `options`.
- It finds an option when every typed word is somewhere in its `label`, `keywords` or text `description`. Capitals and accents do not matter: "canakkale" finds "Çanakkale". The order of the options stays, so sort them yourself.
- Typing on the closed field opens it, and the letter lands in the search. The first match is highlighted, so Enter picks it.
- Arrow keys, Enter and Escape are built in. Tab takes the highlighted option along to the next field.
- The search starts empty every time. The current choice stays visible in gray until something is typed.
- With `multiple` the list stays open while options are ticked, and Enter or a click on a ticked one takes it back. What is chosen lies as small chips in the field, on one line. Those without room are counted: "+3". The field never gets higher, so do not build a list of chips below it.
- With `multiple`, Backspace in the empty search takes back the last one, and Tab only goes on. To let people remove all at once, pass `clearLabel`. A form sends `name` once for each value: read it with `formData.getAll(name)`.
- On touch the list opens without the keyboard. A tap on the search brings it up.
- It only picks from `options`. It does not keep a text that is not in the list. For free text, use Input.
- All options are in the browser. There is no search on a server yet and no groups. Some hundred options are fine. For thousands, narrow them down first.
- Few options do not need a search. Up to about fifteen: Select. Two to five that fit on the page: RadioGroup, or CheckboxGroup if several can be chosen.
- Options that load, errors, focus on submit and React Hook Form work exactly as in Select.

## Examples

```tsx
"use client"

import * as React from "react"

import { Combobox } from "@/components/mystic/combobox"

const countries = [
  { value: "at", label: "Austria" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "ci", label: "Côte d’Ivoire", keywords: "Ivory Coast" },
  { value: "dk", label: "Denmark" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "mx", label: "Mexico" },
  { value: "nl", label: "Netherlands", keywords: "Holland" },
  { value: "es", label: "Spain" },
  { value: "tr", label: "Türkiye", keywords: "Turkey" },
  { value: "gb", label: "United Kingdom", keywords: "UK Great Britain" },
  { value: "us", label: "United States", keywords: "USA America" },
]

export default function ComboboxDemo() {
  const [country, setCountry] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-md">
      <Combobox
        label="Country"
        options={countries}
        value={country}
        onValueChange={setCountry}
        placeholder="Type a name"
        empty="No country with that name."
        clearLabel="Clear country"
      />
    </div>
  )
}
```
