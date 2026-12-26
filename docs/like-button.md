# LikeButton

Install: `npx shadcn@latest add @mystic/like-button`

A heart that fills, with how many like it. It lets a little one go as a thank you.

```tsx
import { LikeButton } from "@/components/mystic/like-button"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `count` | `number` |  | How many **others** like it, without the person who looks at it. It adds one while the heart is full |
| `liked`, `defaultLiked` | `boolean` | `false` |  |
| `onLikedChange` | `(liked: boolean) => void \| Promise` |  | If the promise fails, the like is taken back |
| `label` | `string` | `"Like"` | Says what is liked: "Like this recipe" |
| `variant` | `"secondary" \| "ghost"` | `"secondary"` |  |
| `size` | `"sm" \| "md"` | `"sm"` |  |
| `locale` | `string` | `the `lang` of the page` | `12000` is written as 12K, or 12.000 where that is usual |

## Behavior

- `count` never contains the own like. If your server counts everybody, pass `total - (liked ? 1 : 0)`. Otherwise the own one is counted twice.
- It shows the like at once and does not wait for the server. Return the promise from `onLikedChange`, and it takes the like back when that fails.
- Without `count` there is only the heart.
- To keep something for later, such as a product, use a Button with a `StarIcon` or a bookmark. A like is for somebody else.

## Examples

```tsx
"use client"

import { LikeButton } from "@/components/mystic/like-button"

async function save(liked: boolean) {
  // Your request. If it throws, the heart goes empty again
  await new Promise((resolve) => setTimeout(resolve, 400))
  return liked
}

/** 128 others like it already. */
export default function LikeButtonDemo() {
  return (
    <LikeButton label="Like this recipe" count={128} onLikedChange={save} />
  )
}
```
