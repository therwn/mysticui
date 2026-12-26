# FileCard

Install: `npx shadcn@latest add @mystic/file-card`

A file that is there already, such as in a message or on an order.

```tsx
import { FileCard } from "@/components/mystic/file-card"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `name` | `string` | required | With its ending: `"Prices 2027.pdf"` |
| `size` | `number` |  | In bytes |
| `detail` | `ReactNode` |  | One more thing about it: `"12 pages"`, `"Yesterday"` |
| `preview` | `string` |  | The address of a small picture of what is in it |
| `href` | `string` |  | Where it lies. A press on the card opens it in a new tab |
| `onOpen` | `() => void` |  | Opens it in your app instead, for example in a Dialog |
| `download` | `boolean \| (() => void)` | `false` | A button that saves the file at `href`, or calls this |
| `onRemove` | `() => void` |  | A button that takes it away |
| `downloadLabel`, `removeLabel` | `string` | `"Download"`, `"Remove"` | The name of the file follows them, for screen readers |
| `locale` | `string` | `of the page` | The language of the size |

## Behavior

- A long name gives way in the middle, so the ending stays in view. The whole name is in the `title`.
- The kind on the left is the ending of the name. Endings with more than four letters show a sheet of paper instead.
- Browsers only save files from your own address with `download`. For others, let your server send the file as an attachment.
- To choose files and to watch them go up there is FileUpload, whose rows look the same.
- Several stand below each other in a grid with `gap-2`.

## Examples

```tsx
import { FileCard } from "@/components/mystic/file-card"

export default function FileCardDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <FileCard
        name="Prices for the summer season 2027.pdf"
        size={2413000}
        detail="12 pages"
        href="/prices-2027.pdf"
        download
      />
      <FileCard name="Harbor.webp" size={318000} detail="Yesterday" />
    </div>
  )
}
```
