# Icons

Install: `npx shadcn@latest add @mystic/icons`

Icon set with animations on hover. Each one has a motion that comes from what it shows: the bell swings, the lid of the bin lifts, the lens looks around. They move once when what they are in is pointed at, and can be told to stay still.

```tsx
import { BellIcon } from "@/components/mystic/icons"

<Button variant="ghost" icon={<BellIcon />} aria-label="Notifications" />
```

All of them: `AlignCenterIcon`, `AlignLeftIcon`, `AlignRightIcon`, `ArrowOutIcon`, `ArrowUpIcon`, `AttachIcon`, `BellIcon`, `BoldIcon`, `BranchIcon`, `BrushIcon`, `CalendarIcon`, `CheckIcon`, `ChevronDownIcon`, `ChevronLeftIcon`, `ChevronRightIcon`, `ChevronUpIcon`, `ClockIcon`, `CloseIcon`, `CloudIcon`, `CodeIcon`, `CommandIcon`, `CopyIcon`, `DatabaseIcon`, `DotsIcon`, `DownloadIcon`, `EnlargeIcon`, `EraserIcon`, `ErrorIcon`, `ExpandIcon`, `EyeIcon`, `FileIcon`, `FilterIcon`, `FolderIcon`, `GlobeIcon`, `GridIcon`, `GripIcon`, `HeartIcon`, `HouseIcon`, `InfoIcon`, `InvertIcon`, `ItalicIcon`, `KeyIcon`, `LayersIcon`, `LinkIcon`, `ListIcon`, `LockIcon`, `MailIcon`, `MeasureIcon`, `MicIcon`, `MinusIcon`, `MobileIcon`, `MoonIcon`, `MotionIcon`, `MuteIcon`, `PanelIcon`, `PauseIcon`, `PencilIcon`, `PersonIcon`, `PictureIcon`, `PinIcon`, `PipetteIcon`, `PlayIcon`, `PlugIcon`, `PlusIcon`, `PointerIcon`, `RetryIcon`, `ScreenIcon`, `SearchIcon`, `SettingsIcon`, `ShareIcon`, `ShieldIcon`, `ShrinkIcon`, `SmileIcon`, `SoundIcon`, `StarIcon`, `StopIcon`, `SuccessIcon`, `SunIcon`, `TagIcon`, `TalkIcon`, `ThumbDownIcon`, `ThumbUpIcon`, `TicketIcon`, `TrashIcon`, `UnderlineIcon`, `UndoIcon`, `WandIcon`, `WarningIcon`.

## Animate or static

```tsx
<html data-icons="static">            // the whole app
<nav data-icons="animate">…</nav>     // one area
<BellIcon motion="static" />          // one icon
```

The nearest one decides, and without any the icons move. Menus and dialogs that open from an area take its setting along. `"static"` also holds for what the components draw themselves: check marks, the arrows of Select and Accordion, the sign of an Alert. They change at once instead of being drawn. A spinner keeps turning, because it says that work goes on.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `motion` | `"animate" \| "static"` | from the nearest `data-icons`, else `"animate"` | For this one icon |
| `aria-label` | `string` | | Only for an icon that says something no word near it says. Without it, screen readers skip the icon |
| `className`, `width`, `height` and the rest of an `<svg>` | | 18px | The color is that of the text around it |

| Function | Notes |
|---|---|
| `playIcon(element)` | Plays all icons in an element once, for example the bell when a message comes |
| `drawIcon(element)` | Draws all icons in an element line by line, for something that has just appeared |

## Behavior

- Buttons, links, summaries, tabs, and rows of menus and lists play the icons in them by themselves: under the pointer, on focus from the keyboard, and on a tap. Do not add a hover state or a `group-hover` class to an icon.
- Any other element does it with the attribute `data-icon-trigger`.
- With reduced motion, and in a control that is disabled, they stay still.
- An icon never loops. For work that goes on, use `status="loading"` of the Button or a Progress.
- Do not mix them with another icon set on one screen. If one is missing, draw it on a 24 by 24 grid with a 2px line and round ends, like the others. Such an icon has no motion, which is fine.
- `ChevronLeftIcon` and `ChevronRightIcon` do not turn around by themselves on a page from right to left. Where they mean back and forward, add `rtl:-scale-x-100`.
- Use an icon where it is faster than the word, such as in a toolbar, or where it tells rows apart. A button with a clear word needs none.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import {
  BellIcon,
  CopyIcon,
  playIcon,
  ShareIcon,
  TrashIcon,
} from "@/components/mystic/icons"
import { Switch } from "@/components/mystic/switch"

/** A toolbar whose icons move, until the switch below tells them to stay still. */
export default function IconsDemo({
  onAction = () => {},
}: {
  onAction?: (action: string) => void
}) {
  const [moving, setMoving] = React.useState(true)
  const bell = React.useRef<HTMLSpanElement>(null)

  return (
    <div
      data-icons={moving ? "animate" : "static"}
      className="grid w-full max-w-sm gap-6"
    >
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          icon={<CopyIcon />}
          aria-label="Copy"
          onClick={() => onAction("copy")}
        />
        <Button
          variant="ghost"
          icon={<ShareIcon />}
          aria-label="Share"
          onClick={() => onAction("share")}
        />
        <Button
          variant="ghost"
          icon={<TrashIcon />}
          aria-label="Delete"
          onClick={() => onAction("delete")}
        />
        <span ref={bell} className="ms-auto text-mystic-mute">
          <BellIcon />
        </span>
        <Button
          variant="secondary"
          className="ms-3"
          onClick={() => playIcon(bell.current)}
        >
          Ring
        </Button>
      </div>
      <Switch label="Icons move" checked={moving} onCheckedChange={setMoving} />
    </div>
  )
}
```
