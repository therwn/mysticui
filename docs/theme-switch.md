# ThemeSwitch

Install: `npx shadcn@latest add @mystic/theme-switch`

Switch for light, dark and system theme. The new theme grows out of the button that was pressed.

```tsx
import { ThemeSwitch, useTheme } from "@/components/mystic/theme-switch"
import { themeScript } from "@/lib/mystic-theme"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `shape` | `"row" \| "button"` | `"row"` | All three side by side, or one button that turns light into dark |
| `size` | `"sm" \| "md"` | `"md"` | Of the one button |
| `label`, `lightLabel`, `darkLabel`, `systemLabel` | `string` | `in English` | The names, in the language of the page |
| `value` | `"light" \| "dark" \| "system"` |  | Only if something else holds the theme, such as next-themes. Then it does not touch the page |
| `onValueChange` | `(choice) => void` |  | What was chosen |
| `resolved` | `"light" \| "dark"` |  | With `value="system"`: what the page looks like now |

## Behavior

- It does everything by itself: it puts `dark` or `light` on `<html>`, keeps the choice in this browser and follows the system. No provider.
- So that the page is not light for a moment first, put the script into the `<head>` of the root layout: `<script dangerouslySetInnerHTML={{ __html: themeScript }} />`, and `suppressHydrationWarning` on `<html>`. It has to be the first thing there.
- With next-themes already in the project, as in one that was set up with shadcn: `<ThemeSwitch value={theme as ThemeChoice} resolved={resolvedTheme as Theme} onValueChange={setTheme} />`, with the `useTheme` of next-themes, both types from `@/lib/mystic-theme`, and without the script. It waits for the browser by itself, so no `mounted` around it. The name in the storage is the same, so either can take over.
- `useTheme()` gives `choice`, `theme` and `chooseTheme` for a button of your own. The first two are `null` on the server.
- The row belongs in the settings or a footer, the button in a header. Not both on one screen.
- Never use `dark:` for the colors of Mystic. They change by themselves.

## Examples

```tsx
import { ThemeSwitch } from "@/components/mystic/theme-switch"

/** Keeps the choice in this browser. The root layout needs `themeScript` in its head. */
export default function ThemeSwitchDemo() {
  return <ThemeSwitch />
}
```
