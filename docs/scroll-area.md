# ScrollArea

Install: `npx shadcn@latest add @mystic/scroll-area`

Scrollable area with a thin scrollbar. What goes on dissolves at the end instead of being cut, and a thin bar says that there is more.

```tsx
import { ScrollArea } from "@/components/mystic/scroll-area"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | What is in it, such as "Release notes". Read out when the keyboard comes to it |
| `className` | `string` | | Goes to the area. It needs a height: `max-h-80`, or `min-h-0 flex-1` in a column |
| `contentClassName` | `string` | | Goes to what is inside: its padding, and its layout such as `flex gap-3` |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | `"horizontal"` for a row that goes on at its end |
| `quiet` | `boolean` | `false` | The bar only comes with the pointer or while it moves |
| `ref`, `onScroll` and the rest of a `<div>` | | | They go to the part that scrolls, for `scrollTo` and the like |

## Behavior

- Padding goes to `contentClassName`, never to `className`: what scrolls has to pass through it, or it is cut before the edge.
- The parts of a Card bring their own padding at the top. In a ScrollArea below a title, take it off the first one: `<CardText className="first:pt-0">`.
- To start at the end, such as in a chat, scroll there once through the `ref`: `area.scrollTop = area.scrollHeight`.
- With less in it than fits, there is no bar, no fade and no stop for the keyboard. So `max-h-…` is better than `h-…`.
- The keyboard can come to it and scroll with the arrow keys. It takes `role="region"` with the `label` then.
- It keeps its scrolling to itself: at its end, the page behind it stays where it is.
- On touch the bar only shows the way and cannot be held. The finger scrolls the content.
- Put its surface and its corner on the area or around it. It takes over the corner of what it is in.
- A horizontal one has its bar below. Give the content `pb-4`, so the bar does not lie on it.
- Do not put a whole page into one. For that there is `PageScrollBar`, see below. Dialog, Drawer, Popover, Menu, Select, Sidebar, Table and CodeBlock scroll by themselves.

## The bar of the whole page

```tsx
import { PageScrollBar } from "@/components/mystic/scroll-area"

// In the root layout, once, at the end of the body
<body>
  {children}
  <PageScrollBar />
</body>
```

- It stands in for the bar of the browser, lies over the page and takes no room. The page itself scrolls as before, also with the wheel, the keyboard and links.
- It takes the color of the words beside it, so it can be seen on dark and on light sections. For a color of the design, set `--mystic-bar-page` on `:root`. For one only while it is held, pass `className="hover:text-orange-600! data-held:text-orange-600!"`.
- On touch, in high contrast and without JavaScript, the bar of the device or the browser stays.
- It is for a page that scrolls as a whole. An app whose panels scroll by themselves needs ScrollArea in them instead.

## Examples

```tsx
import { Card, CardText } from "@/components/mystic/card"
import { ScrollArea } from "@/components/mystic/scroll-area"

/** A long text in a card. The card keeps its size, and the text goes on below the edge. */
export default function ScrollAreaDemo({
  notes,
}: {
  notes: { version: string; text: string }[]
}) {
  return (
    <Card title="Release notes" className="w-full max-w-md">
      <ScrollArea label="Release notes" className="max-h-64">
        <CardText className="grid gap-4 first:pt-0">
          {notes.map(({ version, text }) => (
            <div key={version}>
              <h3 className="font-semibold">{version}</h3>
              <p className="text-pretty text-mystic-mute">{text}</p>
            </div>
          ))}
        </CardText>
      </ScrollArea>
    </Card>
  )
}
```
