"use client"

import * as React from "react"

import {
  chooseTheme,
  readChoice,
  readTheme,
  subscribeTheme,
  type Theme,
  type ThemeChoice,
} from "@/lib/mystic-theme"
import { Button } from "@/components/mystic/button"
import { MoonIcon, ScreenIcon, SunIcon } from "@/components/mystic/icons"
import { ThemeMark } from "@/components/mystic/marks"
import { ToggleGroup } from "@/components/mystic/toggle-group"

/** The choice and what the page looks like now. Both are null on the server, where nobody knows. */
function useTheme() {
  const choice = React.useSyncExternalStore<ThemeChoice | null>(
    subscribeTheme,
    readChoice,
    () => null
  )
  const theme = React.useSyncExternalStore<Theme | null>(
    subscribeTheme,
    readTheme,
    () => null
  )
  return { choice, theme, chooseTheme }
}

type ThemeSwitchProps = {
  /** All three side by side, or one button that turns light into dark. */
  shape?: "row" | "button"
  /** Only if something else holds the theme, such as next-themes. Then it does not touch the page. */
  value?: ThemeChoice
  onValueChange?: (choice: ThemeChoice) => void
  /** What the page looks like with `value="system"`. For the sign of the button. */
  resolved?: Theme
  size?: "sm" | "md"
  /** Names the group for screen readers. */
  label?: string
  lightLabel?: string
  darkLabel?: string
  systemLabel?: string
  className?: string
}

/** Light, dark or like the system. The new theme grows out of the button that was pressed. */
function ThemeSwitch({
  shape = "row",
  value,
  onValueChange,
  resolved,
  size = "md",
  label = "Theme",
  lightLabel = "Light",
  darkLabel = "Dark",
  systemLabel = "Like the system",
  className,
}: ThemeSwitchProps) {
  const own = useTheme()
  const box = React.useRef<HTMLDivElement>(null)
  // What holds the theme elsewhere knows it in the browser, but not on the server. Both have to begin alike
  const here = own.theme !== null
  const choice = here ? (value ?? own.choice) : null
  const theme = value === undefined || value === "system" ? resolved : value
  const dark = here && (theme ?? own.theme) === "dark"

  function choose(next: ThemeChoice, from?: Element | null) {
    if (value === undefined) chooseTheme(next, from)
    onValueChange?.(next)
  }

  if (shape === "button")
    return (
      <Button
        data-slot="theme-switch"
        variant="ghost"
        size={size}
        aria-label={darkLabel}
        aria-pressed={dark}
        icon={<ThemeMark night={dark} />}
        className={className}
        onClick={(event) =>
          choose(dark ? "light" : "dark", event.currentTarget)
        }
      />
    )

  return (
    <ToggleGroup
      ref={box}
      data-slot="theme-switch"
      label={label}
      iconOnly
      value={choice}
      onValueChange={(next) =>
        choose(next, box.current?.querySelector(":focus, [data-checked]"))
      }
      options={[
        { value: "light", label: lightLabel, icon: <SunIcon /> },
        { value: "dark", label: darkLabel, icon: <MoonIcon /> },
        { value: "system", label: systemLabel, icon: <ScreenIcon /> },
      ]}
      className={className}
    />
  )
}

export { ThemeSwitch, useTheme, type ThemeSwitchProps }
