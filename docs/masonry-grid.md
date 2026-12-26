# MasonryGrid

Install: `npx shadcn@latest add @mystic/masonry-grid`

Things of different heights side by side, without holes between them.

```tsx
import { MasonryGrid } from "@/components/mystic/masonry-grid"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | required | The cards or pictures themselves, each with a `key` |
| `label` | `string` |  | What is in it, for screen readers |
| `minWidth` | `number` | `220` | In pixels. No column gets narrower, so the room decides how many there are |
| `gap` | `number` | `12` | In pixels, across and down |

## Behavior

- Each one goes to the column that is shortest so far. So the first ones stand at the top, and the order for the keyboard stays that of your list.
- When something is added, taken away or sorted, the others move to their new place. That needs a `key` that belongs to the thing, not its index.
- Pictures that arrive late change a height, and everything below follows. With Image the height is known from the start.
- Before the script runs it is a plain grid with holes, in the same order.
- Things of the same height need no MasonryGrid. Use a CSS grid.

## Examples

```tsx
import { Image } from "@/components/mystic/image"
import { MasonryGrid } from "@/components/mystic/masonry-grid"

const pictures = [
  { name: "dawn", width: 720, height: 960 },
  { name: "fjord", width: 960, height: 640 },
  { name: "mist", width: 720, height: 720 },
  { name: "dusk", width: 960, height: 560 },
]

export default function MasonryGridDemo() {
  return (
    <MasonryGrid label="Pictures" minWidth={160} className="max-w-xl">
      {pictures.map(({ name, width, height }) => (
        <Image
          key={name}
          src={`https://mysticui.com/pictures/${name}.webp`}
          alt={name}
          width={width}
          height={height}
        />
      ))}
    </MasonryGrid>
  )
}
```
