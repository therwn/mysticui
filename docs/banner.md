# Banner

Install: `npx shadcn@latest add @mystic/banner`

News for the whole site or app, in one line across the top of every page. It rolls up into the top when it is closed, and does not come back for who has closed it.

```tsx
import { Banner } from "@/components/mystic/banner"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `children` | `ReactNode` | required | One sentence. A second one is too much |
| `tone` | `"neutral" \| "accent" \| "success" \| "warning" \| "error"` | `"neutral"` | Colors only its sign, and its tray on layered |
| `icon` | `ReactNode` | the sign of the tone | An icon or a Badge. Neutral has none by itself |
| `action` | `ReactNode` | | One Button with `size="sm"` and `variant="secondary"` or `"ghost"`, or a link |
| `remember` | `string` | | A name for this news, such as `"summer-sale"`. Adds the cross, and whoever closes it does not see it again in this browser |
| `onClose` | `() => void` | | Adds the cross too, and says that it was pressed. It closes by itself |
| `open` | `boolean` | `true` | To let it come and go. Keep it rendered and change this, or it cannot move |
| `closeLabel` | `string` | `"Close"` | |
| `className` and the rest of a `<div>` | | | |

## Behavior

- News about one page only goes first in that page.
- It goes first in the root layout, above the Header and outside of anything with a padding. It takes the whole width and moves the page down.
- For news, `remember` is all it needs: no state, no cookie, no effect. The page does not jump for people who closed it before. New news takes a new name.
- Do not write to `localStorage` yourself. The key is `mystic-banner:` and the name, if you have to clear it.
- What has to be seen until it is dealt with, such as a failed payment, has no cross. Change `open` when it is solved.
- It is as high as a button. A long sentence goes on in a second line, and on a phone the action goes below it.
- One at a time. Two in a row are read by nobody.
- About this page or this form only: Alert, in the content. About what was just done: toast.

## Examples

```tsx
import { Badge } from "@/components/mystic/badge"
import { Banner } from "@/components/mystic/banner"
import { buttonVariants } from "@/components/mystic/button-variants"

/** Goes first in the root layout. Whoever closes it does not see it again. */
export default function BannerDemo() {
  return (
    <Banner
      remember="spring-release"
      icon={<Badge tone="accent">New</Badge>}
      action={
        <a
          href="/changelog"
          data-tone="ghost"
          data-pressable
          className={buttonVariants({ size: "sm" })}
        >
          See what’s new
        </a>
      }
    >
      The spring release is here.
    </Banner>
  )
}
```
