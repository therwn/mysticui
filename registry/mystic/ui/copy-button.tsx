"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/mystic/button"
import { CopyMark } from "@/components/mystic/marks"
import {
  prefersReducedMotion,
  shake,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"

type CopyButtonProps = Omit<
  ButtonProps,
  | "children"
  | "icon"
  | "status"
  | "loadingText"
  | "successText"
  | "errorText"
  | "fullWidth"
> & {
  /** What is copied, or a function that gives it, also later. It is only called when it is needed. */
  text: string | (() => string | Promise<string>)
  /** What the button does. Shown beside the icon with `showLabel`, and read out in any case. */
  label?: string
  copiedLabel?: string
  failedLabel?: string
  /** Shows the words too, not only the icon. The button is always as wide as the words it shows. */
  showLabel?: boolean
  /** Called when the text is on the clipboard. */
  onCopied?: (text: string) => void
}

type State = "idle" | "copied" | "failed"

/** Copies something, and says so in its own place. */
function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Couldn't copy",
  showLabel = false,
  onCopied,
  onClick,
  size = "sm",
  variant = "ghost",
  className,
  ...props
}: CopyButtonProps) {
  const [state, setState] = React.useState<State>("idle")
  const [times, setTimes] = React.useState(0)
  const run = React.useRef(0)
  const room = React.useRef<HTMLSpanElement>(null)
  /** How wide the words were on the screen when they began to change, also halfway. */
  const before = React.useRef<number>(null)

  function turn(next: State) {
    before.current = room.current
      ? parseFloat(getComputedStyle(room.current).width)
      : null
    setState(next)
  }

  // It takes the width of the new words on the spring. Room kept for the longest would stay empty beside the others
  React.useLayoutEffect(() => {
    const words = room.current
    const from = before.current
    before.current = null
    if (!words || from === null) return
    const speed = speedOf(...words.getAnimations())
    for (const motion of words.getAnimations()) motion.cancel()
    const to = parseFloat(getComputedStyle(words).width)
    if (prefersReducedMotion() || Math.abs(from - to) < 0.5) return
    springOn(springTo(words, { width: [`${from}px`, `${to}px`] }), speed)
  }, [state])

  React.useEffect(() => {
    if (state === "idle") return
    const timer = window.setTimeout(() => turn("idle"), 1800)
    return () => window.clearTimeout(timer)
  }, [state, times])

  React.useEffect(
    () => () => {
      run.current = -1
    },
    []
  )

  async function copy(button: HTMLElement) {
    const id = ++run.current
    let whole = ""
    let done = false
    try {
      const given = typeof text === "string" ? text : text()
      done =
        typeof given === "string"
          ? await write((whole = given), button)
          : await writeLater(
              given.then((late) => (whole = late)),
              button
            )
    } catch {
      done = false
    }
    if (done) onCopied?.(whole)
    if (id !== run.current) return
    turn(done ? "copied" : "failed")
    setTimes((last) => last + 1)
    if (!done && !prefersReducedMotion()) shake(button)
  }

  const words = { idle: label, copied: copiedLabel, failed: failedLabel }
  return (
    <>
      <Button
        size={size}
        variant={variant}
        aria-label={showLabel ? undefined : label}
        className={cn(
          variant === "ghost" && "text-mystic-mute hover:text-mystic-ink",
          className
        )}
        icon={<CopyMark done={state === "copied"} />}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) copy(event.currentTarget)
        }}
        {...props}
      >
        {showLabel ? (
          <span ref={room} className="relative block text-start">
            {(["idle", "copied", "failed"] as const).map((name, index) => (
              <span
                key={name}
                aria-hidden={name !== state}
                className={cn(
                  "block whitespace-nowrap motion-reduce:transition-none",
                  name !== state && "absolute start-0 top-0",
                  // One has gone before the next one can be read
                  name === state
                    ? "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_.08s_ease-out]"
                    : "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.1s_ease-out]",
                  // The first words leave upward, the others come from below and go back there
                  name !== state &&
                    (index
                      ? "translate-y-2 opacity-0"
                      : "-translate-y-2 opacity-0")
                )}
              >
                {words[name]}
              </span>
            ))}
          </span>
        ) : null}
      </Button>
      <span role="status" className="sr-only">
        {state === "idle" ? null : words[state]}
      </span>
    </>
  )
}

async function write(text: string, near: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Without https, or in a frame that may not
    return writeOldWay(text, near)
  }
}

/** Safari only lets a text in that was promised while the button was pressed. */
async function writeLater(text: Promise<string>, near: HTMLElement) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": text.then(
            (whole) => new Blob([whole], { type: "text/plain" })
          ),
        }),
      ])
      return true
    } catch {
      // Below, once the text is there. If it never comes, that is told from there
    }
  }
  return write(await text, near)
}

function writeOldWay(text: string, near: HTMLElement) {
  const last = document.activeElement
  const area = document.createElement("textarea")
  area.value = text
  area.readOnly = true
  area.className = "sr-only"
  // Beside the button: a dialog would not let the focus out
  near.after(area)
  area.select()
  const done = document.execCommand("copy")
  area.remove()
  if (last instanceof HTMLElement) last.focus({ preventScroll: true })
  return done
}

export { CopyButton, type CopyButtonProps }
