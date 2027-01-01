"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"

type IconMotion = "animate" | "static"

type IconProps = Omit<React.ComponentProps<"svg">, "children"> & {
  /** Without it, the nearest data-icons around the icon decides, and "animate" if there is none. */
  motion?: IconMotion
}

/** How a stroke moves, in units of the 24 by 24 drawing. Everything but draw, spin and round comes back by itself. */
type Move = {
  x?: number
  y?: number
  /** Degrees there and back. */
  turn?: number
  scale?: [x: number, y: number]
  skew?: number
  /** The width of the line at its widest. */
  weight?: number
  /** How often it goes to and fro before it rests. One is a nudge, three are a swing. */
  waves?: number
  /** The point that stays where it is. */
  from?: [x: number, y: number]
  /** Degrees it turns on by, on the spring. The drawing has to look the same there. */
  spin?: number
  /** Once round in a circle of this size. */
  round?: number
  /** The line is drawn again. */
  draw?: boolean
  /** Milliseconds it waits for the others. */
  after?: number
  time?: number
}

type Stroke = string | [d: string, move: Move]

const moves = new WeakMap<Element, Move>()

/** One icon: its strokes, and how the drawing moves as a whole. */
function icon(strokes: Stroke[], whole?: Move, weight = 2) {
  return function Icon({ motion, className, ...props }: IconProps) {
    React.useEffect(listen, [])
    return (
      <svg
        data-slot="icon"
        data-icons={motion}
        viewBox="0 0 24 24"
        // As attributes, so that a small place such as a Badge can make it smaller
        width="1.125rem"
        height="1.125rem"
        role={props["aria-label"] ? "img" : undefined}
        aria-hidden={props["aria-label"] ? undefined : true}
        fill="none"
        stroke="currentColor"
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("shrink-0 overflow-visible", className)}
        {...props}
      >
        <g {...moving(whole)}>
          {strokes.map((stroke, index) => {
            const [d, move] = typeof stroke === "string" ? [stroke] : stroke
            return <path key={index} d={d} pathLength={1} {...moving(move)} />
          })}
        </g>
      </svg>
    )
  }
}

function moving(move: Move | undefined) {
  if (!move) return undefined
  const [x, y] = move.from ?? [12, 12]
  return {
    ref: (element: SVGElement | null) => {
      if (element) moves.set(element, move)
    },
    style: { transformOrigin: `${x}px ${y}px` },
  }
}

/** What is pressed plays the icons in it. Anything else does with data-icon-trigger. */
const triggers =
  "a[href], button, summary, [role=button], [role^=menuitem], [role=option], [role=tab], [data-icon-trigger]"

let listening = false

/** One listener for all icons of the page. */
function listen() {
  if (listening) return
  listening = true
  let touch = false
  const triggerOf = (event: Event) =>
    event.target instanceof Element ? event.target.closest(triggers) : null

  document.addEventListener("pointerover", (event) => {
    touch = event.pointerType === "touch"
    const trigger = triggerOf(event)
    if (!trigger || touch) return
    const before = event.relatedTarget
    if (before instanceof Node && trigger.contains(before)) return
    playIcon(trigger)
  })
  // From the keyboard, and on touch with the press itself
  document.addEventListener("focusin", (event) => {
    if (
      event.target instanceof Element &&
      event.target.matches(":focus-visible")
    )
      playIcon(triggerOf(event))
  })
  document.addEventListener(
    "click",
    (event) => {
      if (touch) playIcon(triggerOf(event))
    },
    true
  )
}

function iconsIn(element: Element | null) {
  if (!element || prefersReducedMotion()) return []
  if (element.matches(":disabled, [aria-disabled=true], [data-disabled]"))
    return []
  return [...element.querySelectorAll<SVGElement>("[data-slot=icon]")].filter(
    (icon) =>
      icon.closest("[data-icons]")?.getAttribute("data-icons") !== "static"
  )
}

/** Plays the icons in an element once, for example when something has just been copied. */
function playIcon(element: Element | null) {
  for (const icon of iconsIn(element)) {
    // It always finishes, so it never jumps back halfway
    if (icon.getAnimations({ subtree: true }).some(isPlay)) continue
    for (const part of icon.querySelectorAll("g, path")) {
      const move = moves.get(part)
      if (move) play(part, move)
    }
  }
}

/** Draws the icons in an element stroke by stroke, for something that has just come. */
function drawIcon(element: Element | null) {
  for (const icon of iconsIn(element))
    icon
      .querySelectorAll("path")
      .forEach((stroke, index) =>
        draw(stroke, index ? 260 : 420, index ? 420 : 100)
      )
}

const isPlay = (animation: Animation) => animation.id === "mystic-icon"

function draw(stroke: Element, duration: number, delay = 0) {
  return stroke.animate(
    { strokeDasharray: ["1", "1"], strokeDashoffset: [1, 0] },
    {
      id: "mystic-icon",
      duration,
      delay,
      fill: "backwards",
      easing: "ease-out",
    }
  )
}

function play(part: Element, move: Move) {
  const { after = 0, waves = 1 } = move
  if (move.draw) return draw(part, move.time ?? 420, after)
  if (move.spin)
    return springTo(
      part,
      { rotate: ["0deg", `${move.spin}deg`] },
      { id: "mystic-icon", delay: after }
    )
  part.animate(framesOf(move), {
    id: "mystic-icon",
    duration: move.time ?? 620 + waves * 130,
    delay: after,
  })
}

const known = new WeakMap<Move, PropertyIndexedKeyframes>()

/** The way there and back as many small steps of one curve, so it never stops and starts on the way. */
function framesOf(move: Move) {
  const before = known.get(move)
  if (before) return before
  const { x = 0, y = 0, turn, scale, skew, weight, round, waves = 1 } = move
  const curve = round ? [] : waveOf(waves)
  const each = <T,>(write: (at: number) => T) => curve.map(write)
  const frames: PropertyIndexedKeyframes = {}
  if (round)
    frames.translate = Array.from({ length: 33 }, (_, step) => {
      const at = step / 32
      const way = 2 * Math.PI * at * at * (3 - 2 * at)
      return `${px(Math.sin(way) * round)} ${px((Math.cos(way) - 1) * round)}`
    })
  if (x || y) frames.translate = each((at) => `${px(x * at)} ${px(y * at)}`)
  if (turn) frames.rotate = each((at) => `${(turn * at).toFixed(2)}deg`)
  if (scale)
    frames.scale = each((at) =>
      scale.map((to) => (1 + (to - 1) * at).toFixed(3)).join(" ")
    )
  if (skew)
    frames.transform = each((at) => `skewX(${(skew * at).toFixed(2)}deg)`)
  if (weight)
    frames.strokeWidth = each((at) => (2 + (weight - 2) * at).toFixed(2))
  known.set(move, frames)
  return frames
}

const px = (value: number) => `${value.toFixed(3)}px`

/** Something that was flicked: it sets off softly, swings and comes to rest. One is as far as it goes. */
function waveOf(waves: number) {
  const steps = Math.ceil(28 * Math.max(waves, 1))
  const curve = Array.from({ length: steps + 1 }, (_, step) => {
    const at = step / steps
    return (
      (1 - Math.exp(-14 * at)) *
      Math.exp(-4 * at) *
      Math.sin(2 * Math.PI * waves * at)
    )
  })
  const peak = Math.max(...curve)
  return curve.map((at) => at / peak)
}

const ring = "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z"
const tray = "M5 12v5a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 17v-5"

/* Arrows and signs */
const ChevronDownIcon = icon(["m7 10 5 5 5-5"], { y: 2.5 })
const ChevronUpIcon = icon(["m7 14 5-5 5 5"], { y: -2.5 })
const ChevronLeftIcon = icon(["m14 7-5 5 5 5"], { x: -2.5 })
const ChevronRightIcon = icon(["m10 7 5 5-5 5"], { x: 2.5 })
const ArrowUpIcon = icon(["M12 18V6.5M7.5 11 12 6.5l4.5 4.5"], { y: -2.5 })
const ArrowOutIcon = icon(["M8 16l8-8M9.5 8H16v6.5"], { x: 1.8, y: -1.8 })
const CloseIcon = icon(["m7 7 10 10M17 7 7 17"], { spin: 90 })
const PlusIcon = icon(["M12 6.5v11M6.5 12h11"], { spin: 90 })
const MinusIcon = icon(["M6.5 12h11"], { scale: [0.55, 1] })
const MeasureIcon = icon([
  ["M4.5 7v10", { x: -1.4 }],
  ["M19.5 7v10", { x: 1.4 }],
  "M8.5 12h7",
])
const CheckIcon = icon([["m5.5 12.5 4.2 4.2L18.5 8", { draw: true }]])
const DotsIcon = icon(
  [
    ["M6 12h.01", { y: -3.5 }],
    ["M12 12h.01", { y: -3.5, after: 80 }],
    ["M18 12h.01", { y: -3.5, after: 160 }],
  ],
  undefined,
  2.75
)
const GripIcon = icon(
  [
    ["M9.25 6.5h.01M14.75 6.5h.01", { y: -2 }],
    "M9.25 12h.01M14.75 12h.01",
    ["M9.25 17.5h.01M14.75 17.5h.01", { y: 2 }],
  ],
  undefined,
  2.5
)

/* Telling something */
const InfoIcon = icon([ring, ["M12 11.4v4.8M12 7.8v.1", { y: -2 }]])
const SuccessIcon = icon([ring, ["m8 12.3 2.8 2.8 5.2-5.7", { draw: true }]])
const WarningIcon = icon(
  [
    "M10.4 4.9 3.3 17.2A1.85 1.85 0 0 0 4.9 20h14.2a1.85 1.85 0 0 0 1.6-2.8L13.6 4.9a1.85 1.85 0 0 0-3.2 0Z",
    "M12 9.4v4.2M12 16.6v.1",
  ],
  { turn: 9, waves: 3, from: [12, 20] }
)
const ErrorIcon = icon([ring, ["M12 7.6v5M12 16.2v.1", { x: 2.2, waves: 3 }]])
const BellIcon = icon([
  [
    "M6.5 10a5.5 5.5 0 0 1 11 0c0 5 2 6 2 6.5h-15c0-.5 2-1.5 2-6.5",
    { turn: 15, waves: 3, from: [12, 4.5] },
  ],
  ["M10 19.5a2.2 2.2 0 0 0 4 0", { x: -2.6, waves: 3, after: 50 }],
])

/* Doing something */
const PencilIcon = icon(
  [
    "m4.5 19.5 1-4.2L16.2 4.6a1.6 1.6 0 0 1 2.3 0l.9.9a1.6 1.6 0 0 1 0 2.3L8.7 18.5z",
  ],
  { turn: -13, waves: 3, from: [4.5, 19.5] }
)
const CopyIcon = icon([
  [
    "M11 8.5h6a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5h-6A2.5 2.5 0 0 1 8.5 17v-6A2.5 2.5 0 0 1 11 8.5",
    { x: 1.4, y: 1.4 },
  ],
  [
    "M5.6 15.4A2.5 2.5 0 0 1 4.5 13V7A2.5 2.5 0 0 1 7 4.5h6c1 0 1.9.5 2.4 1.1",
    { x: -1.4, y: -1.4 },
  ],
])
const TrashIcon = icon([
  [
    "M4.5 7h15M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7",
    { turn: -17, y: -1, from: [4.5, 7] },
  ],
  "M6.5 7l.7 10.2a2.4 2.4 0 0 0 2.4 2.3h4.8a2.4 2.4 0 0 0 2.4-2.3L17.5 7M10.2 11v4.5M13.8 11v4.5",
])
const ShareIcon = icon([["M12 15V4.5M8.5 7.5 12 4l3.5 3.5", { y: -2.5 }], tray])
const DownloadIcon = icon([
  ["M12 4v10.5M8.5 11l3.5 3.5 3.5-3.5", { y: 2.5 }],
  tray,
])
const RetryIcon = icon(["M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4"], { spin: 360 })
const UndoIcon = icon(["M8.5 5 4.5 9l4 4M4.5 9H14a5 5 0 0 1 0 10H9"], {
  x: -2.5,
})
const BrushIcon = icon(
  [
    "M19.5 4.5c-4.2 1.4-7.9 4.5-9.8 7.7l2.4 2.4c3.2-1.9 6.1-5.8 7.4-10.1",
    "M9.7 12.2a3.4 3.4 0 0 0-3.4 3.4c0 1.7-.7 2.7-1.8 3.3 1.2.4 2.4.6 3.5.6a4.2 4.2 0 0 0 4.1-4.9",
  ],
  { turn: -12, waves: 2, from: [6, 19] }
)
const EraserIcon = icon([
  [
    "m9 19.5-4-4a2 2 0 0 1 0-2.8l7.7-7.6a2 2 0 0 1 2.8 0l4 4a2 2 0 0 1 0 2.8l-7.7 7.6M8.7 9l6.8 6.8",
    { x: 1.8 },
  ],
  ["M9 19.5h10.5", { scale: [0.6, 1], from: [9, 19.5] }],
])
const WandIcon = icon([
  ["M4.5 19.5 13 11", { x: 1, y: -1 }],
  ["M16.5 4v7M13 7.5h7", { scale: [0.6, 0.6], from: [16.5, 7.5] }],
  ["M19 15.5v3M17.5 17h3", { scale: [0.4, 0.4], from: [19, 17], after: 90 }],
  ["M8 4.5v3M6.5 6h3", { scale: [0.4, 0.4], from: [8, 6], after: 160 }],
])
const InvertIcon = icon(
  [
    "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    "M12 4v16M12 8h6.5M12 12h8M12 16h6.5",
  ],
  { turn: 14, waves: 2 }
)
const PipetteIcon = icon(
  [
    "m13 7.5-7.6 7.6a2 2 0 0 0-.6 1.2l-.3 3.2 3.2-.3a2 2 0 0 0 1.2-.6l7.6-7.6M11.5 6l6.5 6.5M14.2 8.7l2.4-3a2.05 2.05 0 0 1 3 2.8l-2.9 2.7",
  ],
  { turn: -11, waves: 2, from: [4.5, 19.5] }
)
const SearchIcon = icon(
  ["M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0M16 16l4 4"],
  { round: 2, time: 700 }
)
const FilterIcon = icon([
  ["M4.5 8h8", { scale: [0.7, 1], from: [4.5, 8] }],
  ["M17.5 8h2", { scale: [2.2, 1], from: [19.5, 8] }],
  ["M17.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0", { x: -2.4 }],
  ["M4.5 16h2", { scale: [2.2, 1], from: [4.5, 16], after: 70 }],
  ["M11.5 16h8", { scale: [0.7, 1], from: [19.5, 16], after: 70 }],
  ["M11.5 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0", { x: 2.4, after: 70 }],
])
const LinkIcon = icon([
  ["M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1", { x: 1.5, y: -1.5 }],
  ["M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1", { x: -1.5, y: 1.5 }],
])

const StopIcon = icon(
  [
    "M9.5 7h5A2.5 2.5 0 0 1 17 9.5v5a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 14.5v-5A2.5 2.5 0 0 1 9.5 7",
  ],
  { scale: [0.8, 0.8] }
)
const PointerIcon = icon(
  [
    "M5.8 6.9 10 18.3a1 1 0 0 0 1.88-.02l1.45-4.1a1 1 0 0 1 .6-.6l4.1-1.45a1 1 0 0 0 .02-1.88L6.9 5.8a.9.9 0 0 0-1.1 1.1Z",
  ],
  { x: -1.4, y: -1.4 }
)
const PlayIcon = icon(
  [
    "M8.5 6.7v10.6a1.2 1.2 0 0 0 1.83 1.02l8.5-5.3a1.2 1.2 0 0 0 0-2.04l-8.5-5.3A1.2 1.2 0 0 0 8.5 6.7Z",
  ],
  { x: 1.6 }
)
const PauseIcon = icon([
  ["M9 6.5v11", { y: -1.4 }],
  ["M15 6.5v11", { y: 1.4 }],
])
const SoundIcon = icon([
  "M5.5 10v4a.5.5 0 0 0 .5.5h2l3.5 3V6.5l-3.5 3H6a.5.5 0 0 0-.5.5Z",
  ["M14.5 9.5a3.5 3.5 0 0 1 0 5", { x: 1 }],
  ["M17 7a7 7 0 0 1 0 10", { x: 1.6, after: 60 }],
])
const MuteIcon = icon([
  "M5.5 10v4a.5.5 0 0 0 .5.5h2l3.5 3V6.5l-3.5 3H6a.5.5 0 0 0-.5.5Z",
  ["m15 10 4 4M19 10l-4 4", { scale: [0.7, 0.7], from: [17, 12] }],
])
const AttachIcon = icon(
  ["M18 8.5V15a6 6 0 0 1-12 0V7.75a4 4 0 0 1 8 0V15a2 2 0 0 1-4 0V8.5"],
  { turn: -12, waves: 3, from: [12, 4] }
)

/* Things */
const FileIcon = icon(
  [
    "M13.5 4H9a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 9 20h6a2.5 2.5 0 0 0 2.5-2.5V8zM13.5 4v2.5A1.5 1.5 0 0 0 15 8h2.5",
  ],
  { turn: -9, y: -1, from: [12, 20] }
)
const FolderIcon = icon(
  [
    "M3.5 8V7A2.5 2.5 0 0 1 6 4.5h2.9c.7 0 1.3.3 1.8.8l1.2 1.4H18A2.5 2.5 0 0 1 20.5 9.2V17a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17z",
  ],
  { skew: -10, from: [12, 19.5] }
)
const CalendarIcon = icon([
  "M8 5.5h8a4 4 0 0 1 4 4V16a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9.5a4 4 0 0 1 4-4",
  "M4.5 10.5h15",
  ["M8.5 3.5V7", { y: -1.8 }],
  ["M15.5 3.5V7", { y: -1.8, after: 90 }],
])
const ClockIcon = icon([ring, ["M12 12V7", { spin: 360 }], "m12 12 3 1.8"])
const MailIcon = icon([
  "M7 5.5h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3",
  [
    "m5 7.2 5.2 4.3a2.8 2.8 0 0 0 3.6 0L19 7.2",
    { scale: [1, 0.35], from: [12, 7.2] },
  ],
])
const LockIcon = icon([
  "M8.5 10.5h7a3 3 0 0 1 3 3V17a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-3.5a3 3 0 0 1 3-3",
  ["M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5", { y: -2 }],
])
const KeyIcon = icon(
  [
    "M12.5 15a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 0 1 7.6 0",
    "M11.4 12.3 19 4.7M15.6 8.1l2.8 2.8",
  ],
  { turn: 15, waves: 2, from: [8.7, 15] }
)
const PersonIcon = icon([
  ["M15.5 8.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0", { y: -1.8 }],
  ["M5.5 19.5a6.5 6.5 0 0 1 13 0", { y: -0.8, after: 60 }],
])
const EyeIcon = icon(
  [
    "M3.5 12c1.8-3.6 4.8-5.5 8.5-5.5s6.7 1.9 8.5 5.5c-1.8 3.6-4.8 5.5-8.5 5.5S5.3 15.6 3.5 12",
    "M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0",
  ],
  { scale: [1, 0.12] }
)
const TagIcon = icon(
  [
    "M12.6 4.5H18A1.5 1.5 0 0 1 19.5 6v5.4c0 .4-.2.8-.5 1.1l-6.3 6.3a1.6 1.6 0 0 1-2.2 0l-5.3-5.3a1.6 1.6 0 0 1 0-2.2L11.5 5c.3-.3.7-.5 1.1-.5M15.6 8.4h.01",
  ],
  { turn: 15, waves: 3, from: [15.6, 8.4] }
)
const TicketIcon = icon(
  [
    "M4.5 9.7V8A1.5 1.5 0 0 1 6 6.5h12A1.5 1.5 0 0 1 19.5 8v1.7a2.3 2.3 0 0 0 0 4.6V16a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 16v-1.7a2.3 2.3 0 0 0 0-4.6",
    "M14 9.8v.4M14 13.8v.4",
  ],
  { turn: 9, waves: 2 }
)
const TalkIcon = icon(
  [
    "M7.5 4.5h9a3 3 0 0 1 3 3V13a3 3 0 0 1-3 3H12l-4 3.5V16h-.5a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3",
    ["M9 10.3h6", { draw: true, after: 120 }],
  ],
  { scale: [1.1, 1.1], from: [8, 19.5] }
)
const HouseIcon = icon([
  ["m4.5 11 6.5-5.9a1.5 1.5 0 0 1 2 0L19.5 11", { y: -2 }],
  "M6.5 9.5V17A2.5 2.5 0 0 0 9 19.5h6a2.5 2.5 0 0 0 2.5-2.5V9.5",
])
const HeartIcon = icon(
  [
    "M12 19.5s-7.5-4.3-7.5-9.9A4.1 4.1 0 0 1 12 7.3a4.1 4.1 0 0 1 7.5 2.3c0 5.6-7.5 9.9-7.5 9.9Z",
  ],
  { scale: [1.18, 1.18], waves: 2 }
)
const PictureIcon = icon([
  "M7 5h10a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 17 19H7a2.5 2.5 0 0 1-2.5-2.5v-9A2.5 2.5 0 0 1 7 5",
  [
    "m4.7 16.6 3.7-3.7a1.5 1.5 0 0 1 2.1 0l5.9 5.9M13.6 16l1.7-1.7a1.5 1.5 0 0 1 2.1 0l2.1 2.1",
    { y: -1 },
  ],
  ["M14.8 9.2h.01", { y: -1.5 }],
])
const SmileIcon = icon([
  "M19.5 12a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
  ["M9 13.75c.6 1.2 1.7 1.9 3 1.9s2.4-.7 3-1.9", { draw: true }],
  ["M9.5 9.75h.01M14.5 9.75h.01", { scale: [1, 0.2], from: [12, 9.75] }],
])
const StarIcon = icon(
  [
    "M12.00 4.00L14.41 9.28L20.18 9.94L15.90 13.87L17.05 19.56L12.00 16.70L6.95 19.56L8.10 13.87L3.82 9.94L9.59 9.28Z",
  ],
  { spin: 72, from: [12, 12.6] }
)
const SunIcon = icon([
  "M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0",
  [
    "M18.60 12.00L20.40 12.00M16.67 16.67L17.94 17.94M12.00 18.60L12.00 20.40M7.33 16.67L6.06 17.94M5.40 12.00L3.60 12.00M7.33 7.33L6.06 6.06M12.00 5.40L12.00 3.60M16.67 7.33L17.94 6.06",
    { spin: 45 },
  ],
])
const MoonIcon = icon(["M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7"], {
  turn: -20,
  waves: 1.5,
})

const MicIcon = icon([
  [
    "M12 4a2.75 2.75 0 0 1 2.75 2.75v4.5a2.75 2.75 0 0 1-5.5 0v-4.5A2.75 2.75 0 0 1 12 4",
    { y: -1.8, waves: 2 },
  ],
  "M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3",
])
const GlobeIcon = icon([
  ring,
  "M3.3 12h17.4",
  [
    "M12 3c2.4 2.6 3.6 5.6 3.6 9s-1.2 6.4-3.6 9c-2.4-2.6-3.6-5.6-3.6-9S9.6 5.6 12 3",
    { scale: [0.25, 1] },
  ],
])
const SettingsIcon = icon([
  [
    "M9.7 6.0Q10.4 5.7 10.6 4.8L10.7 4.5Q10.8 3.7 11.8 3.7L12.2 3.7Q13.2 3.7 13.3 4.5L13.4 4.8Q13.6 5.7 14.3 6.0L14.6 6.1Q15.4 6.4 16.1 5.9L16.3 5.8Q17.0 5.3 17.7 6.0L18.0 6.3Q18.7 7.0 18.2 7.7L18.1 7.9Q17.6 8.6 17.9 9.4L18.0 9.7Q18.3 10.4 19.2 10.6L19.5 10.7Q20.3 10.8 20.3 11.8L20.3 12.2Q20.3 13.2 19.5 13.3L19.2 13.4Q18.3 13.6 18.0 14.3L17.9 14.6Q17.6 15.4 18.1 16.1L18.2 16.3Q18.7 17.0 18.0 17.7L17.7 18.0Q17.0 18.7 16.3 18.2L16.1 18.1Q15.4 17.6 14.6 17.9L14.3 18.0Q13.6 18.3 13.4 19.2L13.3 19.5Q13.2 20.3 12.2 20.3L11.8 20.3Q10.8 20.3 10.7 19.5L10.6 19.2Q10.4 18.3 9.7 18.0L9.4 17.9Q8.6 17.6 7.9 18.1L7.7 18.2Q7.0 18.7 6.3 18.0L6.0 17.7Q5.3 17.0 5.8 16.3L5.9 16.1Q6.4 15.4 6.1 14.6L6.0 14.3Q5.7 13.6 4.8 13.4L4.5 13.3Q3.7 13.2 3.7 12.2L3.7 11.8Q3.7 10.8 4.5 10.7L4.8 10.6Q5.7 10.4 6.0 9.7L6.1 9.4Q6.4 8.6 5.9 7.9L5.8 7.7Q5.3 7.0 6.0 6.3L6.3 6.0Q7.0 5.3 7.7 5.8L7.9 5.9Q8.6 6.4 9.4 6.1Z",
    { spin: 90 },
  ],
  "M14.7 12a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0",
])

const CodeIcon = icon([
  ["M8.5 7.5 4 12l4.5 4.5", { x: -1.6 }],
  ["M15.5 7.5 20 12l-4.5 4.5", { x: 1.6 }],
])
const DatabaseIcon = icon([
  ["M19 6.5c0 1.7-3.1 3-7 3s-7-1.3-7-3 3.1-3 7-3 7 1.3 7 3", { y: -1.4 }],
  "M5 6.5v11c0 1.7 3.1 3 7 3s7-1.3 7-3v-11M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
])
const PlugIcon = icon([
  ["M9 4.5v4M15 4.5v4", { y: 1.8 }],
  "M6.5 8.5h11V11a5.5 5.5 0 0 1-11 0zM12 16.5V20",
])
const CloudIcon = icon([
  [
    "M7.6 18.5a4.1 4.1 0 0 1-.7-8.1 5.4 5.4 0 0 1 10.4 1.1 3.5 3.5 0 0 1-.6 7z",
    { x: 1.6 },
  ],
])
/* The new branch grows out of the old one */
const BranchIcon = icon([
  "M9.2 6.2a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0M9.2 17.8a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0M7 8.4v7.2",
  [
    "M19.2 6.2a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0M17 8.4c0 3.4-2 4.6-5 4.6-2.8 0-5 .6-5 2.6",
    { x: 1.4, y: -1.4, from: [7, 15] },
  ],
])
const CommandIcon = icon([
  "M8 4.5h8A3.5 3.5 0 0 1 19.5 8v8a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 16V8A3.5 3.5 0 0 1 8 4.5",
  ["M13.8 8.5l-3.6 7", { x: 1.4 }],
])
const PinIcon = icon(
  [
    "M9.2 4.5h5.6l-.6 5.1c1.7.8 2.8 2.2 2.8 3.9H7c0-1.7 1.1-3.1 2.8-3.9zM12 13.5v6",
  ],
  { y: 1.8, turn: -8, from: [12, 19] }
)
const ShieldIcon = icon([
  "M12 3.7l6.2 2.2c.5.2.8.6.8 1.1V11c0 4.4-2.8 7.6-7 9.3-4.2-1.7-7-4.9-7-9.3V7c0-.5.3-.9.8-1.1z",
  ["m9 11.8 2.1 2.1 3.9-3.9", { y: -1.4 }],
])

/* Arranging */
/* The hand stays, and the thumb tips over a little */
const ThumbUpIcon = icon(
  [
    "M8 11v8.5M8 11l3.4-6.2a1.6 1.6 0 0 1 1.4-.8c1.3 0 2.2 1.2 1.9 2.5L14 9.5h3.6a2.4 2.4 0 0 1 2.3 3l-1.4 5.2a2.4 2.4 0 0 1-2.3 1.8H6.5A2 2 0 0 1 4.5 17.5V13a2 2 0 0 1 2-2Z",
  ],
  { turn: -12, from: [6, 19] }
)
const ThumbDownIcon = icon(
  [
    "M16 13V4.5M16 13l-3.4 6.2a1.6 1.6 0 0 1-1.4.8c-1.3 0-2.2-1.2-1.9-2.5l.7-3H6.400a2.4 2.4 0 0 1-2.3-3l1.4-5.2a2.4 2.4 0 0 1 2.3-1.8h9.700a2 2 0 0 1 2 2V11a2 2 0 0 1-2 2Z",
  ],
  { turn: -12, from: [18, 5] }
)
const LayersIcon = icon([
  ["m12 4.5 8 4-8 4-8-4z", { y: -1.8 }],
  "M4.5 13l7.5 3.8 7.5-3.8",
  ["M4.5 16.8l7.5 3.7 7.5-3.7", { y: 1.8 }],
])
const GridIcon = icon([
  [
    "M6 4.5h3A1.5 1.5 0 0 1 10.5 6v3A1.5 1.5 0 0 1 9 10.5H6A1.5 1.5 0 0 1 4.5 9V6A1.5 1.5 0 0 1 6 4.5",
    { scale: [0.7, 0.7], from: [7.5, 7.5] },
  ],
  [
    "M15 4.5h3A1.5 1.5 0 0 1 19.5 6v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 13.5 9V6A1.5 1.5 0 0 1 15 4.5",
    { scale: [0.7, 0.7], from: [16.5, 7.5], after: 70 },
  ],
  [
    "M6 13.5h3a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 9 19.5H6A1.5 1.5 0 0 1 4.5 18v-3A1.5 1.5 0 0 1 6 13.5",
    { scale: [0.7, 0.7], from: [7.5, 16.5], after: 210 },
  ],
  [
    "M15 13.5h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3a1.5 1.5 0 0 1-1.5-1.5v-3a1.5 1.5 0 0 1 1.5-1.5",
    { scale: [0.7, 0.7], from: [16.5, 16.5], after: 140 },
  ],
])
const ListIcon = icon([
  ["M5 7h.01M9 7h10.5", { x: 1.8 }],
  ["M5 12h.01M9 12h10.5", { x: 1.8, after: 70 }],
  ["M5 17h.01M9 17h10.5", { x: 1.8, after: 140 }],
])
const PanelIcon = icon([
  "M7.5 4.5h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3",
  ["M9.8 4.5v15", { x: 1.8 }],
  ["M13.2 9h3", { x: 1.2, after: 50 }],
])
const ScreenIcon = icon([
  "M6.5 4.5h11A2.5 2.5 0 0 1 20 7v6.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 13.5V7a2.5 2.5 0 0 1 2.5-2.5",
  ["M9 19.5h6", { scale: [1.6, 1], from: [12, 19.5] }],
])
const MobileIcon = icon(
  [
    "M9.5 3.5h5A2.5 2.5 0 0 1 17 6v12a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 18V6a2.5 2.5 0 0 1 2.5-2.5",
    "M11.5 17.2h1",
  ],
  { turn: 9, waves: 3 }
)
const ExpandIcon = icon([
  ["M14 5h5v5M19 5l-5.5 5.5", { x: 1.8, y: -1.8 }],
  ["M10 19H5v-5M5 19l5.5-5.5", { x: -1.8, y: 1.8 }],
])
const ShrinkIcon = icon([
  ["M19 10h-5V5M14 10l5.5-5.5", { x: -1.8, y: 1.8 }],
  ["M5 14h5v5M10 14l-5.5 5.5", { x: 1.8, y: -1.8 }],
])
/** The same picture with more pixels. */
const EnlargeIcon = icon([
  "M5 9.5V7a2.5 2.5 0 0 1 2.5-2.5H17A2.5 2.5 0 0 1 19.5 7v9.5a2.5 2.5 0 0 1-2.5 2.5h-2.5",
  [
    "M6 13.5h3.5A1.5 1.5 0 0 1 11 15v3.5A1.5 1.5 0 0 1 9.5 20H6a1.5 1.5 0 0 1-1.5-1.5V15A1.5 1.5 0 0 1 6 13.5",
    { scale: [0.75, 0.75], from: [4.5, 20] },
  ],
  ["M12 12l3.5-3.5M12.5 8.5h3v3", { x: 1.6, y: -1.6 }],
])
const MotionIcon = icon([
  [
    "M13.5 4.5h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2",
    { x: -1.6, y: 1.6 },
  ],
  [
    "M4.5 19.5c0-3.8 1-6.7 3.3-8.6M10.5 19.5c.2-1.4.7-2.5 1.5-3.4",
    { draw: true },
  ],
])

/* Text */
const BoldIcon = icon(
  ["M7.5 5h5a3.5 3.5 0 0 1 0 7h-5zM7.5 12h6a3.5 3.5 0 0 1 0 7h-6z"],
  { weight: 3.4 }
)
const ItalicIcon = icon(["M10.5 5h6M7.5 19h6M14 5l-4 14"], {
  skew: -14,
  from: [12, 19],
})
const UnderlineIcon = icon([
  "M7 4.5V11a5 5 0 0 0 10 0V4.5",
  ["M6 20h12", { draw: true }],
])
const AlignLeftIcon = icon([
  "M4.5 6.5h15",
  ["M4.5 12h9", { scale: [1.5, 1], from: [4.5, 12] }],
  ["M4.5 17.5h12", { scale: [0.65, 1], from: [4.5, 17.5], after: 60 }],
])
const AlignCenterIcon = icon([
  "M4.5 6.5h15",
  ["M7.5 12h9", { scale: [1.5, 1] }],
  ["M6 17.5h12", { scale: [0.65, 1], after: 60 }],
])
const AlignRightIcon = icon([
  "M4.5 6.5h15",
  ["M10.5 12h9", { scale: [1.5, 1], from: [19.5, 12] }],
  ["M7.5 17.5h12", { scale: [0.65, 1], from: [19.5, 17.5], after: 60 }],
])

export {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  ArrowOutIcon,
  ArrowUpIcon,
  AttachIcon,
  BellIcon,
  BoldIcon,
  BranchIcon,
  BrushIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClockIcon,
  CloseIcon,
  CloudIcon,
  CodeIcon,
  CommandIcon,
  CopyIcon,
  DatabaseIcon,
  DotsIcon,
  DownloadIcon,
  EnlargeIcon,
  EraserIcon,
  ErrorIcon,
  ExpandIcon,
  EyeIcon,
  FileIcon,
  FilterIcon,
  FolderIcon,
  GlobeIcon,
  GridIcon,
  GripIcon,
  HeartIcon,
  HouseIcon,
  InfoIcon,
  InvertIcon,
  ItalicIcon,
  KeyIcon,
  LayersIcon,
  LinkIcon,
  ListIcon,
  LockIcon,
  MailIcon,
  MeasureIcon,
  MicIcon,
  MinusIcon,
  MobileIcon,
  MoonIcon,
  MotionIcon,
  MuteIcon,
  PanelIcon,
  PauseIcon,
  PencilIcon,
  PersonIcon,
  PictureIcon,
  PinIcon,
  PipetteIcon,
  PlayIcon,
  PlugIcon,
  PlusIcon,
  PointerIcon,
  RetryIcon,
  ScreenIcon,
  SearchIcon,
  SettingsIcon,
  ShieldIcon,
  ShareIcon,
  ShrinkIcon,
  SmileIcon,
  SoundIcon,
  StarIcon,
  StopIcon,
  SuccessIcon,
  SunIcon,
  TagIcon,
  TalkIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  TicketIcon,
  TrashIcon,
  UnderlineIcon,
  UndoIcon,
  WandIcon,
  WarningIcon,
  drawIcon,
  playIcon,
  type IconMotion,
  type IconProps,
}
