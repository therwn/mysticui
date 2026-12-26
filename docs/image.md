# Image

Install: `npx shadcn@latest add @mystic/image`

A picture that keeps its room and clears up when it is there.

```tsx
import { Image } from "@/components/mystic/image"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `src` | `string` | required |  |
| `alt` | `string` | required | What can be seen in it. `""` for one that only decorates |
| `width`, `height` | `number` | required | Those of the file, or any two numbers with the same proportion, such as 3 and 2. They do not set the size on the page |
| `preview` | `string` |  | A tiny version, 16 to 32px wide, as a data address. Seen while the picture loads |
| `caption` | `ReactNode` |  | One line below it. It becomes a `figure` |
| `render` | `ReactElement` |  | Goes around in place of the plain `img`, such as the `Image` of Next.js |
| `className` | `string` |  | Of the whole. The width goes here, such as `max-w-md` |

## Behavior

- The room is there from the first moment, so nothing on the page jumps.
- When it is loaded, two coarse copies of the picture itself lie over it and go one after the other. That looks like coming into focus, and no blur has to be calculated. A picture from the cache is simply there.
- It loads when it comes near. For the large picture at the top of a page pass `loading="eager"` and `fetchPriority="high"`.
- If it cannot be loaded, the room stays and shows the text of `alt`.
- It fills its box and is cut at the sides if the proportion differs. For a face there is Avatar.
- With Next.js: `<Image render={<NextImage />} …>`. Import theirs under another name.

## Examples

```tsx
import { Image } from "@/components/mystic/image"

export default function ImageDemo() {
  return (
    <Image
      src="https://mysticui.com/pictures/fjord.webp"
      alt="A lake between dark hills"
      width={960}
      height={640}
      caption="The lake behind the harbor"
      className="max-w-md"
    />
  )
}
```
