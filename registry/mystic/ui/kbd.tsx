"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type KbdProps = Omit<React.ComponentProps<"kbd">, "children"> & {
  /** Joined with a plus: "mod+shift+k". `mod` is ⌘ on a Mac and Ctrl everywhere else. */
  keys: string
  /** Runs when they are pressed, anywhere on the page. The key goes down with them. Without it, the keys are only shown. */
  onPress?: (event: KeyboardEvent) => void
}

/** The keys of a shortcut, as they are written on the keyboard at hand. */
function Kbd({ keys, onPress, className, ...props }: KbdProps) {
  const element = React.useRef<HTMLElement>(null)
  const mac = useMac()
  const list = partsOf(keys)
  const run = React.useEffectEvent((event: KeyboardEvent) => onPress?.(event))
  const listens = onPress !== undefined

  React.useEffect(() => {
    if (!listens) return
    const up = () => element.current?.removeAttribute("data-held")
    const down = (event: KeyboardEvent) => {
      const own = element.current
      if (!own || event.defaultPrevented || event.isComposing) return
      if (!fits(event, keys, isMac())) return
      // A single letter belongs to the field that is written in
      const at = event.target
      const writes = at instanceof HTMLElement && at.closest(fields)
      if (writes && !event.ctrlKey && !event.metaKey && event.key !== "Escape")
        return
      // Behind a dialog, or in a button that is off, it does nothing either
      if (
        own.parentElement?.closest(
          "[inert], [aria-hidden=true], [data-disabled]"
        )
      )
        return
      event.preventDefault()
      own.setAttribute("data-held", "")
      if (!event.repeat) run(event)
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    // The key is let go of in another window
    window.addEventListener("blur", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", up)
    }
  }, [keys, listens])

  return (
    <kbd
      ref={element}
      data-slot="kbd"
      className={cn(
        "group/kbd inline-flex shrink-0 gap-1 align-[0.06em] font-sans text-xs/5 font-medium whitespace-nowrap text-mystic-mute select-none in-data-[slot=button]:ms-2 in-data-[slot=button]:-me-1.5 in-data-[slot=button]:text-inherit",
        className
      )}
      {...props}
    >
      <span className="sr-only">
        {list.map((key) => nameOf(key, mac)).join(" ")}
      </span>
      {list.map((key, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="grid h-5 min-w-5 place-items-center rounded-(--mystic-radius-key) bg-current/8 px-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,currentColor_7%,transparent)] [transition:scale_var(--mystic-duration)_var(--mystic-ease),background-color_.25s_ease] group-data-held/kbd:scale-90 group-data-held/kbd:bg-current/22 group-data-held/kbd:[transition-duration:.12s] motion-reduce:transition-none forced-colors:border"
        >
          <span>{signOf(key, mac)}</span>
        </span>
      ))}
    </kbd>
  )
}

/** "mod++" is Ctrl and plus, so only a plus with something after it joins two keys. */
const partsOf = (keys: string) => keys.toLowerCase().split(/\+(?=.)/)

/** [on a Mac, elsewhere, read out on a Mac, read out elsewhere] */
const signs: Record<string, [string, string, string?, string?]> = {
  mod: ["⌘", "Ctrl", "Command", "Control"],
  ctrl: ["⌃", "Ctrl", "Control", "Control"],
  alt: ["⌥", "Alt", "Option", "Alt"],
  shift: ["⇧", "Shift", "Shift", "Shift"],
  enter: ["↵", "Enter", "Enter"],
  backspace: ["⌫", "Backspace", "Delete"],
  delete: ["⌦", "Del", "Forward delete", "Delete"],
  escape: ["Esc", "Esc", "Escape", "Escape"],
  tab: ["⇥", "Tab", "Tab"],
  space: ["Space", "Space"],
  up: ["↑", "↑", "Up", "Up"],
  down: ["↓", "↓", "Down", "Down"],
  left: ["←", "←", "Left", "Left"],
  right: ["→", "→", "Right", "Right"],
}

const signOf = (key: string, mac: boolean) =>
  signs[key]?.[mac ? 0 : 1] ??
  (key.length > 1 ? key[0].toUpperCase() + key.slice(1) : key.toUpperCase())

const nameOf = (key: string, mac: boolean) =>
  signs[key]?.[mac ? 2 : 3] ?? signOf(key, mac)

const held = ["mod", "ctrl", "alt", "shift"]

function fits(event: KeyboardEvent, keys: string, mac: boolean) {
  const parts = partsOf(keys)
  const last = parts.at(-1)!
  const has = (key: string) => parts.slice(0, -1).includes(key)
  const pressed =
    event.key === " " ? "space" : event.key.toLowerCase().replace(/^arrow/, "")
  // With Alt or Shift a letter comes as another sign, so the key itself is asked too
  if (pressed !== last && event.code.toLowerCase() !== `key${last}`)
    return false
  const sign = last.length === 1 && !/[a-z0-9]/.test(last)
  return (
    event.metaKey === (mac && has("mod")) &&
    event.ctrlKey === (has("ctrl") || (!mac && has("mod"))) &&
    event.altKey === has("alt") &&
    // Shift is how a sign such as ? is written in the first place
    (sign || held.includes(last) || event.shiftKey === has("shift"))
  )
}

const fields =
  "input:not([type=checkbox], [type=radio], [type=button], [type=range]), textarea, select, [contenteditable=true], [role=textbox]"

const isMac = () => /mac|iphone|ipad/i.test(navigator.platform)

/** Whether the keys are those of a Mac. On the server nobody knows, and there it is no. */
function useMac() {
  return React.useSyncExternalStore(
    () => () => {},
    isMac,
    () => false
  )
}

export { Kbd, useMac, type KbdProps }
