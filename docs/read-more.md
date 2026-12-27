# ReadMore

Install: `npx shadcn@latest add @mystic/read-more`

Long text behind a Read more button. The rest grows out of its last line.

```tsx
import { ReadMore } from "@/components/mystic/read-more"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | required | The whole text, also as several paragraphs |
| `lines` | `number` | `4` | How many are there from the start |
| `moreText`, `lessText` | `string` | `"Read more"`, `"Read less"` | For another language, or to be clearer: "Read the whole review" |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `className` | `string` |  | The size of the text goes here, such as `text-sm/6`: the lines are counted by it |

## Behavior

- It measures the text. What fits, or is only one line longer, gets no button, so put it around every review without counting letters.
- The whole text is on the page from the start: search engines, screen readers and the search of the browser find it. Do not cut it yourself with `slice` or `line-clamp`.
- A link further down that gets the focus opens it.
- For one text. Several questions with answers are an Accordion.
- Pictures and tables do not belong in the part that is always seen: it is counted in lines.

## Examples

```tsx
import { ReadMore } from "@/components/mystic/read-more"

/** A review with its first three lines. A shorter one would have no button. */
export default function ReadMoreDemo() {
  return (
    <ReadMore lines={3} className="max-w-md text-sm/6">
      <p>
        We came for a weekend and stayed for a week. The house stands right
        above the bay, and in the morning you hear nothing but the boats going
        out. The kitchen has everything, down to a good knife.
      </p>
      <p className="pt-3">
        The path to the beach is steep, so bring shoes. There is a small shop at
        the bottom that opens at seven and sells bread that is still warm.
      </p>
    </ReadMore>
  )
}
```
