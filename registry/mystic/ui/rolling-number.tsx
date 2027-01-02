"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  prefersReducedMotion,
  speedOf,
  springOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"

/* What leaves melts at the edge of the line instead of being cut off. Only while a digit rolls: a mask
   at rest makes Chrome drop frames when the line first comes into view */
const line =
  "inline-flex overflow-clip whitespace-pre tabular-nums data-rolling:[mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]"

let ready = false

/**
 * The first time that digits roll, the browser has to learn how to draw a soft edge and to make room for what
 * moves. Everything on the page stood still meanwhile, for a tenth of a second or more. So a line that nobody
 * sees rolls once before that, while the page loads. In a page that has long been there it waits a moment,
 * because the number may have come with a window that is just opening.
 */
function getReady() {
  if (ready || prefersReducedMotion()) return
  const loading = performance.now() < 3000
  setTimeout(
    () => {
      if (ready) return
      ready = true
      const unseen = document.createElement("span")
      unseen.setAttribute("aria-hidden", "true")
      unseen.setAttribute("data-rolling", "")
      unseen.className = cn(
        line,
        "pointer-events-none fixed start-0 top-0 opacity-[0.01] select-none"
      )
      const rolls = ["100%", "-100%", "100%", "-100%"].map((from) => {
        const digit = unseen.appendChild(document.createElement("span"))
        digit.className = "inline-block"
        digit.textContent = "0"
        return { digit, from }
      })
      document.body.append(unseen)
      for (const { digit, from } of rolls)
        digit.animate({ translate: [`0 ${from}`, "0 0"] }, 600).onfinish = () =>
          unseen.remove()
    },
    loading ? 0 : 1000
  )
}

/**
 * Words with numbers in them, such as "12 of 40 files". A digit that changes rolls over, upward when
 * the value grows. The words around it stay as they are.
 */
function RollingNumber({
  value,
  children,
  className,
}: {
  /** What the words say, to know which way to roll. */
  value: number
  children: string
  className?: string
}) {
  const startedRef = React.useRef(false)
  // Runs after the effects of the digits, so those of the first number stand still
  React.useLayoutEffect(() => {
    startedRef.current = true
    getReady()
  }, [])

  return (
    // Its parts lie side by side in a row. From right to left, "$96" would become "96$" without its own direction
    <span data-slot="rolling-number" dir="auto" className={cn(line, className)}>
      {children.split(/(\d(?:[\d.,:\u00a0\u202f]*\d)?)/).map((part, index) =>
        index % 2 ? (
          <Figures
            key={index}
            text={part}
            value={value}
            startedRef={startedRef}
          />
        ) : part ? (
          <span key={index}>{part}</span>
        ) : // Without anything in it, it would lift the words off the line of the text around them
        null
      )}
    </span>
  )
}

/**
 * One number. With a digit more it opens up on the spring, and with one less it closes, so what stands
 * beside it is pushed and never jumps.
 */
function Figures({
  text,
  value,
  startedRef,
}: {
  text: string
  value: number
  startedRef: React.RefObject<boolean>
}) {
  const box = React.useRef<HTMLSpanElement>(null)
  const old = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef({ text, value })
  const opening = React.useRef<Animation>(null)

  React.useLayoutEffect(() => {
    const [element, going] = [box.current, old.current]
    const was = last.current
    last.current = { text, value }
    if (!element || !going || !startedRef.current) return
    // Digits are all as wide as each other, so nothing changes as long as there are as many
    if (was.text.length === text.length) return
    // The new digits are there already. The old ones are measured once more beside them
    going.textContent = was.text
    const from = widthOf(opening.current ? element : going)
    const speed = speedOf(opening.current)
    opening.current?.cancel()
    going.textContent = ""
    const to = widthOf(element)
    if (prefersReducedMotion() || Math.abs(from - to) < 0.5) return
    element.dataset.opening = ""
    const open = springOn(
      springTo(element, { width: [`${from}px`, `${to}px`] }),
      speed
    )
    opening.current = open
    open.onfinish = open.oncancel = () => {
      if (opening.current !== open) return
      opening.current = null
      delete element.dataset.opening
    }
    if (was.text.length < text.length) return
    // The digits that are not needed any more roll away where they stood
    going.textContent = was.text.slice(0, was.text.length - text.length)
    going.style.right = `${to}px`
    going.animate(
      {
        opacity: [1, 0],
        translate: ["0 0", `0 ${value < was.value ? 60 : -60}%`],
        visibility: ["visible", "visible"],
      },
      { duration: 220, easing: "ease-out" }
    )
  }, [text, value, startedRef])

  return (
    // Digits run from left to right in every language, and so does a time such as 2:30
    <span
      ref={box}
      dir="ltr"
      className="relative inline-flex justify-end data-opening:overflow-x-clip"
    >
      {/* Counted from the end, so the ones stay the ones when a digit is added */}
      {[...text].map((sign, place) => (
        <Digit
          key={text.length - place}
          sign={sign}
          value={value}
          startedRef={startedRef}
        />
      ))}
      <span ref={old} aria-hidden="true" className="invisible absolute top-0" />
    </span>
  )
}

const widthOf = (element: Element) =>
  parseFloat(getComputedStyle(element).width) || 0

/* Digits that change in the same moment, on the whole page. They all read their spring first and move
   after that. One by one, each of them would make the browser work out the styles again */
type Roll = (spring: ReturnType<typeof springOf>) => void
const rolls = new Map<Element, Roll>()

function rollTogether(digit: Element, roll: Roll) {
  ready = true
  if (!rolls.size)
    queueMicrotask(() => {
      const ready = [...rolls].map(
        ([digit, roll]) => [roll, springOf(digit)] as const
      )
      rolls.clear()
      for (const [roll, spring] of ready) roll(spring)
    })
  rolls.set(digit, roll)
}

function Digit({
  sign,
  value,
  startedRef,
}: {
  sign: string
  value: number
  startedRef: React.RefObject<boolean>
}) {
  const inner = React.useRef<HTMLSpanElement>(null)
  const old = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef<{ sign: string; value: number; time: number }>(null)

  React.useLayoutEffect(() => {
    // One that is added later rolls in too. Standing there at once, it would turn a 9 on its way to 12 into 19
    const was = last.current ?? {
      sign: startedRef.current ? "" : sign,
      value,
      time: 0,
    }
    last.current = { ...was, value }
    if (was.sign === sign || !inner.current || !old.current) return
    const time = performance.now()
    last.current = { sign, value, time }
    inner.current.getAnimations().forEach((animation) => animation.cancel())
    old.current.getAnimations().forEach((animation) => animation.cancel())
    // Faster than anyone can read, rolling would only be a blur
    if (time - was.time < 160 || prefersReducedMotion()) return
    const [coming, going] = [inner.current, old.current]
    const from = value < was.value ? -1 : 1
    rollTogether(coming, (spring) => {
      going.textContent = was.sign
      const row = coming.closest("[data-slot=rolling-number]")
      row?.setAttribute("data-rolling", "")
      const roll = springTo(
        coming,
        { translate: [`0 ${from * 100}%`, "0 0"] },
        undefined,
        spring
      )
      roll.onfinish = roll.oncancel = () => {
        // The other digits of the line may still be on their way
        if (!row?.getAnimations({ subtree: true }).length)
          row?.removeAttribute("data-rolling")
      }
      springTo(
        going,
        {
          translate: ["0 0", `0 ${from * -100}%`],
          visibility: ["visible", "visible"],
        },
        undefined,
        spring
      )
    })
  }, [sign, value, startedRef])

  return (
    <span className="relative">
      <span ref={inner} className="inline-block">
        {sign}
      </span>
      <span
        ref={old}
        aria-hidden="true"
        className="invisible absolute inset-0 text-center"
      />
    </span>
  )
}

/** One short sign that changes as a whole, such as the number of a page. */
function RollingSign({ value, children }: { value: number; children: string }) {
  const startedRef = React.useRef(false)
  React.useLayoutEffect(() => {
    startedRef.current = true
    getReady()
  }, [])

  return (
    <span data-slot="rolling-number" className={line}>
      <Digit sign={children} value={value} startedRef={startedRef} />
    </span>
  )
}

export { RollingNumber, RollingSign }
