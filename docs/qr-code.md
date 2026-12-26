# QRCode

Install: `npx shadcn@latest add @mystic/qr-code`

A code that a phone is pointed at. It is worked out in the browser, and nothing is sent anywhere.

```tsx
import { QRCode } from "@/components/mystic/qr-code"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `value` | `string` | required | An address with `https://`, or any other text |
| `label` | `string` | required | What happens when it is scanned: "Opens the menu" |
| `size` | `number` | `176` | The width with its margin, in pixels |
| `level` | `"L" \| "M" \| "Q" \| "H"` | `"M"` | How much of it may be covered or dirty: 7, 15, 25 or 30 percent |
| `shape` | `"round" \| "square"` | `"round"` | `square` for a bad printer or a very small size |
| `children` | `ReactNode` |  | A sign for the middle, about a fifth of the width. The code then takes level `H` |

## Behavior

- Always dark on a light ground, in the dark theme too, because many cameras read nothing else. Do not turn the colors around.
- Keep the text short. Every sign more makes the squares smaller. Below 3px a square, cameras begin to fail: about 25 signs at 120px.
- Someone who looks at it on the phone itself cannot scan it. Put the link beside it as well.
- When `value` changes, the squares that are the same stay, and the rest changes over.
- A text that is too long says so in place of the code. The limit is about 2,900 signs with `L` and 1,200 with `H`.
- Try it with a real phone before it is printed, above all with a sign in the middle.

## Examples

```tsx
"use client"

import { QRCode } from "@/components/mystic/qr-code"

export default function QRCodeDemo() {
  return (
    <div className="grid justify-items-center gap-3 text-sm/5">
      <QRCode value="https://mysticui.com" label="Opens mysticui.com" />
      <a href="https://mysticui.com" className="text-mystic-mute">
        mysticui.com
      </a>
    </div>
  )
}
```
