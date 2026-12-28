"use client"

import * as React from "react"

import { prefersReducedMotion } from "@/lib/mystic-motion"

/* The runes are drawn between six points, two across and three down */
const lines = {
  AB: "M2 2h8",
  CD: "M2 9h8",
  EF: "M2 16h8",
  AC: "M2 2v7",
  CE: "M2 9v7",
  BD: "M10 2v7",
  DF: "M10 9v7",
  AD: "M2 2l8 7",
  BC: "M10 2 2 9",
  CF: "M2 9l8 7",
  DE: "M10 9l-8 7",
} as const

const names = Object.keys(lines) as (keyof typeof lines)[]

/* None of them looks like a letter or a digit */
const runes = [
  "AC BC CE",
  "AC CE AD",
  "BD DF BC",
  "AC AD DF",
  "CE BC CF",
  "AD BC CE",
  "BC BD DE",
  "AB BC DF",
  "AD DE CE",
  "AC CD DE",
  "BD CD CF",
  "AD CD CE",
  "AB AC CF",
  "BC CF DF",
  "AB AD CE DE",
  "AC CF BD EF",
]

/** What is seen in a place: a faint rune where nothing is yet, a rune in ink, or the character itself. */
type Phase = "ahead" | "rune" | "sign"

/**
 * One character of a code in runes. It comes in as a rune and is solved into what was typed, and it
 * turns into runes again while the code is checked. The runes are random and give nothing away.
 */
function CipherCharacter({
  sign,
  hidden,
  place,
  filled,
  waiting,
  reading,
  firstNewRef,
}: {
  sign: string
  /** It stays a rune. */
  hidden: boolean
  place: number
  /** How many characters there are so far. */
  filled: number
  waiting: boolean
  reading: boolean
  firstNewRef: React.RefObject<number>
}) {
  const root = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef({ sign, reading })
  const settled: Phase = sign ? (hidden ? "rune" : "sign") : "ahead"
  const [first] = React.useState(settled)
  // It is still seen while it fades
  const [kept, setKept] = React.useState(sign)
  if (sign && sign !== kept) setKept(sign)

  React.useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const was = last.current
    last.current = { sign, reading }
    const show = (phase: Phase) => (element.dataset.phase = phase)
    if (prefersReducedMotion()) {
      show(settled)
      return
    }

    const timers: number[] = []
    const at = (time: number, act: () => void) =>
      timers.push(window.setTimeout(act, time))
    if (reading) {
      // One rune turns into the next for as long as it takes, each place in its own time
      const turn = () => {
        show("rune")
        redraw(element)
        at(320 + Math.random() * 180, turn)
      }
      at(place * 70, turn)
    } else if (!sign || (sign === was.sign && !was.reading)) {
      show(settled)
    } else {
      const wait = was.reading
        ? place * 80
        : Math.max(place - firstNewRef.current, 0) * 60
      const solve = () => {
        show("rune")
        redraw(element)
      }
      if (wait) at(wait, solve)
      else solve()
      at(wait + 150, () => redraw(element))
      at(wait + 330, () => show(settled))
    }
    return () => timers.forEach(clearTimeout)
  }, [sign, reading, settled, place, firstNewRef])

  // Whatever is still ahead stirs once with every character
  const before = React.useRef(filled)
  React.useEffect(() => {
    if (before.current === filled) return
    before.current = filled
    if (place < filled || !root.current || prefersReducedMotion()) return
    const timer = setTimeout(
      () => root.current && redraw(root.current),
      (place - filled) * 60
    )
    return () => clearTimeout(timer)
  }, [filled, place])

  return (
    <span
      ref={root}
      aria-hidden="true"
      data-phase={first}
      data-waiting={waiting ? "" : undefined}
      className="group/cipher pointer-events-none absolute inset-0 grid place-items-center text-base/5 font-medium tabular-nums *:col-start-1 *:row-start-1"
    >
      <svg
        viewBox="0 0 12 18"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        className="h-4 w-2.75 overflow-visible transition-[opacity,scale,color] duration-250 group-data-[phase=ahead]/cipher:text-mystic-mute group-data-[phase=ahead]/cipher:opacity-40 group-data-[phase=ahead]/cipher:group-data-waiting/cipher:opacity-0 group-data-[phase=sign]/cipher:scale-120 group-data-[phase=sign]/cipher:opacity-0 motion-reduce:transition-none"
      >
        {names.map((name) => (
          <path
            key={name}
            d={lines[name]}
            pathLength={1}
            data-line={name}
            data-on={
              runes[(place * 5 + 3) % runes.length].includes(name)
                ? ""
                : undefined
            }
            className="opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] [transition:stroke-dashoffset_.26s_ease-in-out,opacity_.12s_.12s] data-on:opacity-100 data-on:[stroke-dashoffset:0] data-on:[transition:stroke-dashoffset_.26s_ease-in-out,opacity_.08s] motion-reduce:transition-none!"
          />
        ))}
      </svg>
      <span className="scale-75 opacity-0 transition-[opacity,scale] duration-250 group-data-[phase=sign]/cipher:scale-100 group-data-[phase=sign]/cipher:opacity-100 motion-reduce:transition-none">
        {hidden ? null : kept}
      </span>
    </span>
  )
}

/** Turns the rune into another one, line by line. */
function redraw(element: Element) {
  const paths = [...element.querySelectorAll<SVGPathElement>("[data-line]")]
  const differs = (rune: string) =>
    paths.some(
      ({ dataset }) =>
        rune.includes(dataset.line!) !== (dataset.on !== undefined)
    )
  const others = runes.filter(differs)
  const next = others[Math.floor(Math.random() * others.length)]
  for (const path of paths)
    path.toggleAttribute("data-on", next.includes(path.dataset.line!))
}

export { CipherCharacter }
