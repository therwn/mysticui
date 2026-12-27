# LanguageSelect

Install: `npx shadcn@latest add @mystic/language-select`

Language select with native names. Each one is called by its own name, because whoever looks for it may not read the page.

```tsx
import { LanguageSelect } from "@/components/mystic/language-select"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `languages` | `(string \| { code, href?, name? })[]` | required | Codes such as `"en"` or `"pt-BR"`. With `href` the rows are links to the same page in that language |
| `value` | `string` | `the `lang` of the page` | The code that is chosen |
| `onValueChange` | `(code: string) => void` |  |  |
| `shape` | `"button" \| "field"` | `"button"` | A button for a header or a footer, or a field that can be searched |
| `iconOnly` | `boolean` | `false` | Only the globe, where there is little room |
| `label` | `string` | `"Language"` | Its name for screen readers, and the label of the field |
| `variant` | `"ghost" \| "secondary"` | `"ghost"` | Of the button |
| `size` | `"sm" \| "md"` | `"md"` | Of the button |
| `side`, `align` | `as in Menu` | `"bottom", "end"` | In a footer `side="top"` |
| `name` | `string` |  | Sends the code with a form. Only as a field |

## Behavior

- The names come from the browser: "Deutsch" with "German" below it on an English page. Pass `name` only to change one.
- No flags. A flag is a country and not a language.
- On a public site give each one its `href`. The rows are real links then, which search engines follow. For an app `onValueChange` is enough.
- It does not translate or store anything. That is up to your router or your library.
- More than about ten languages: `shape="field"`, which finds "German", "Deutsch" and "de".
- For the country of an address there is CountrySelect.

## Examples

```tsx
import { LanguageSelect } from "@/components/mystic/language-select"

/** For the footer of a public site. Each row is a link to the same page. */
export default function LanguageSelectDemo() {
  return (
    <LanguageSelect
      side="top"
      align="start"
      languages={[
        { code: "en", href: "/" },
        { code: "de", href: "/de" },
        { code: "fr", href: "/fr" },
        { code: "tr", href: "/tr" },
      ]}
    />
  )
}
```
