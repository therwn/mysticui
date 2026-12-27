# TableOfContents

Install: `npx shadcn@latest add @mystic/table-of-contents`

Table of contents that marks the current section. A mark slides along a thin line to the one that is being read.

```tsx
import { TableOfContents } from "@/components/mystic/table-of-contents"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `items` | `{ id, title, depth?: 0 \| 1 }[]` | read from the page | Pass them when you know them: then they are there on the server too |
| `within` | `string` | `"main"` | Without `items`: the selector of the part whose `h2` and `h3` with an `id` are listed |
| `title` | `string` | `"On this page"` | Stands above, and names the navigation |
| `className` | `string` | | |

## Behavior

- Every heading needs an `id`. Under a header that stays in place it needs `scroll-mt-20` as well: that much room it keeps above it, and the mark goes by it too.
- Place it yourself: `sticky top-20 max-h-[calc(100dvh-6rem)] self-start` in a column of about 200px beside the text. If it is longer than that, it scrolls by itself and goes along.
- Hide it where there is no room for a second column, below about 1100px. It is a help, never the only way.
- A press scrolls there, puts the heading into the address and moves the focus to it. The mark goes straight to the goal and does not stop at the headings on the way.
- It also works for text in a box that scrolls by itself.
- Worth it from about four headings on. Between pages: Sidebar. Sections of which only one is seen: Tabs.

## Examples

```tsx
import { TableOfContents } from "@/components/mystic/table-of-contents"

const parts = [
  { id: "why", title: "Why we moved" },
  { id: "plan", title: "The plan" },
  { id: "photos", title: "Photos and films", depth: 1 as const },
  { id: "day", title: "The day itself" },
  { id: "after", title: "What we learned" },
]

/** A long text, and its headings in a column that stays in view. */
export default function TableOfContentsDemo() {
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="grid gap-12">
        {parts.map(({ id, title, depth }) => {
          const Heading = depth ? "h3" : "h2"
          return (
            <section key={id} className="grid gap-3">
              <Heading id={id} className="scroll-mt-20 text-xl/7 font-semibold">
                {title}
              </Heading>
              <p className="min-h-80 text-mystic-mute">
                Your text stands here. It is long enough to be scrolled.
              </p>
            </section>
          )
        })}
      </article>
      <TableOfContents
        items={parts}
        className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start lg:flex"
      />
    </div>
  )
}
```
