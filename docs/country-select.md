# CountrySelect

Install: `npx shadcn@latest add @mystic/country-select`

Country select with flags and search. A Combobox that already knows its options.

```tsx
import { CountrySelect, Flag } from "@/components/mystic/country-select"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | `"Country"` | Rests inside the field and moves up |
| `value`, `defaultValue` | `string \| null` |  | Two capital letters as in ISO 3166, such as `"TR"` |
| `onValueChange` | `(value: string \| null) => void` |  | `null` when it was cleared |
| `countries` | `string[]` | `all of them` | Only these. For a shop that ships to a few |
| `first` | `string[]` |  | Those that most people choose. They stand at the top, in this order |
| `locale` | `string` | `of the page` | The language of the names |
| `clearLabel` | `string` |  | With it there is a button that empties the field |
| `empty` | `ReactNode` | `"No country with this name"` | When nothing is found |
| `message` | `ReactNode` |  | One line below the field. It makes its own room |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | `"idle"` | The Form around it can set it too |
| `name` | `string` |  | A form gets the two letters |
| `required`, `disabled` | `boolean` | `false` |  |

### Flag

| Prop | Type | Default | Notes |
|---|---|---|---|
| `country` | `string` | required | Two capital letters. 20 by 14px, `aria-hidden`, so the name goes beside it |

## Behavior

- The names come from the browser, in the language of the page. Do not pass a list of names.
- "Turkey", "Türkiye", "tr" and "holland" all find what is meant, with accents or without.
- The flags are loaded once, when the first one is needed, together about 40kB. Until then there is a quiet patch of the same size.
- The flags are drawings and not emojis, because Windows has no emojis for flags.
- A flag stands for a country and never for a language. For languages there is LanguageSelect.
- For the code before a phone number there is PhoneField.

## Examples

```tsx
import { CountrySelect } from "@/components/mystic/country-select"
import { Input } from "@/components/mystic/input"

export default function CountrySelectDemo() {
  return (
    <div className="grid w-full max-w-sm gap-(--mystic-gap)">
      <CountrySelect name="country" first={["TR", "DE", "NL"]} required />
      <Input label="City" name="city" autoComplete="address-level2" />
    </div>
  )
}
```
