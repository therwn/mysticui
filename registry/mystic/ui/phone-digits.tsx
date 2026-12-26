"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springOf, springTo } from "@/lib/mystic-motion"

/* What PhoneField shows in place of the text of its input, which cannot move by itself. Not used on its own. */

type Line = { text: string; signs: string[]; ids: number[]; next: number }

const signsOf = (text: string) => [...text].filter((sign) => sign !== " ")

/** Every digit keeps its name while others come and go before it, so it can glide to where it stands now. */
function follow(was: Line, text: string): Line {
  const signs = signsOf(text)
  const most = Math.min(signs.length, was.signs.length)
  let start = 0
  while (start < most && signs[start] === was.signs[start]) start++
  let end = 0
  while (
    end < most - start &&
    signs[signs.length - 1 - end] === was.signs[was.signs.length - 1 - end]
  )
    end++
  let { next } = was
  const ids = signs.map((_, index) => {
    if (index < start) return was.ids[index]
    const left = signs.length - index
    return left <= end ? was.ids[was.ids.length - left] : next++
  })
  return { text, signs, ids, next }
}

type Place = { sign: string; left: number }

/**
 * The digits as they are seen. One that is typed rises into its place, and those behind it make room. One that is
 * taken back falls. Those of one paste follow each other.
 */
function PhoneDigits({
  text,
  input,
  className,
}: {
  text: string
  input: React.RefObject<HTMLInputElement | null>
  /** The padding of the input, so both stand in the same place. */
  className?: string
}) {
  const row = React.useRef<HTMLSpanElement>(null)
  const gone = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef<Map<string, Place>>(null)
  const [line, setLine] = React.useState<Line>(() =>
    follow({ text: "", signs: [], ids: [], next: 0 }, text)
  )
  if (line.text !== text) setLine(follow(line, text))

  React.useLayoutEffect(() => {
    const fallen = gone.current
    if (!row.current || !fallen) return
    const digits = [
      ...row.current.querySelectorAll<HTMLElement>("[data-digit]"),
    ]
    const before = last.current
    const now = new Map(
      digits.map((digit): [string, Place] => [
        digit.dataset.digit!,
        { sign: digit.textContent, left: digit.offsetLeft },
      ])
    )
    last.current = now
    if (!before || prefersReducedMotion()) return

    // Everything is read before the first of them moves
    const spring = springOf(row.current)
    const moves = digits.flatMap((digit) => {
      const was = before.get(digit.dataset.digit!)
      const { left } = now.get(digit.dataset.digit!)!
      if (!was || was.left === left) return []
      const running = digit.getAnimations()
      // It may still be on its way from the last time
      const ahead = running.length
        ? parseFloat(getComputedStyle(digit).translate) || 0
        : 0
      return [{ digit, running, from: was.left + ahead - left }]
    })
    const fresh = digits.filter((digit) => !before.has(digit.dataset.digit!))

    for (const { digit, running, from } of moves) {
      running.forEach((animation) => animation.cancel())
      springTo(digit, { translate: [`${from}px 0`, "0 0"] }, undefined, spring)
    }
    const step = Math.min(45, 270 / fresh.length)
    fresh.forEach((digit, index) =>
      springTo(
        digit.firstElementChild!,
        { translate: ["0 0.6rem", "0 0"], opacity: [0, 1] },
        { delay: index * step },
        spring
      )
    )
    for (const [id, { sign, left }] of before) {
      if (now.has(id)) continue
      const ghost = document.createElement("span")
      ghost.textContent = sign
      ghost.style.cssText = `position:absolute;top:0;left:${left}px`
      fallen.append(ghost)
      const fall = ghost.animate(
        { opacity: [1, 0], translate: ["0 0", "0 0.4rem"] },
        { duration: 160, easing: "ease-out", fill: "forwards" }
      )
      fall.onfinish = () => ghost.remove()
    }
  }, [line])

  // A number that is longer than the field is scrolled by the input
  React.useLayoutEffect(() => {
    const field = input.current
    if (!field) return
    const move = () => {
      if (row.current) row.current.style.translate = `${-field.scrollLeft}px 0`
    }
    move()
    field.addEventListener("scroll", move, { passive: true })
    return () => field.removeEventListener("scroll", move)
  }, [input, line])

  let at = 0
  return (
    <span
      aria-hidden="true"
      // A number runs from left to right in every language
      dir="ltr"
      data-slot="phone-field-digits"
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center forced-colors:hidden",
        className
      )}
    >
      {/* An input puts its text in the middle too, in a line as high as the font asks for */}
      <span className="min-w-0 flex-1 overflow-x-clip leading-[normal]">
        <span ref={row} className="relative block whitespace-pre">
          {[...line.text].map((sign, index) => {
            if (sign === " ") return <span key={`gap-${index}`}> </span>
            const id = line.ids[at++]
            return (
              <span key={id} data-digit={id} className="inline-block">
                <span className="inline-block">{sign}</span>
              </span>
            )
          })}
          <span ref={gone} />
        </span>
      </span>
    </span>
  )
}

export { PhoneDigits }
