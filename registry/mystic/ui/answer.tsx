"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { follow, type Part } from "@/lib/mystic-glide"
import {
  createReader,
  isBlock,
  splitWords,
  wordsIn,
  type Block,
  type Piece,
  type Word,
} from "@/lib/mystic-markdown"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { CopyButton } from "@/components/mystic/copy-button"
import { CheckIcon } from "@/components/mystic/icons"
import { fadeSides } from "@/components/mystic/list"

type AnswerLink = {
  href: string
  /** The words of the link, as far as they are there. */
  text: string
  /** The same words as the Answer draws them. Keep them somewhere, or the stone loses its way. */
  children: React.ReactNode
}

type AnswerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The whole answer so far, as Markdown. Not only the piece that has just come. */
  text: string
  /** More is on its way. Words come in at an even pace, however they arrive. */
  streaming?: boolean
  /** Small ghost Buttons below, after the one that copies. They come when the answer is whole. */
  actions?: React.ReactNode
  /** Leaves out the button that copies the answer. */
  copyable?: boolean
  copyLabel?: string
  copiedLabel?: string
  /** Colors code. Gets as much of it as is shown. */
  renderCode?: (code: string, language: string) => React.ReactNode
  /** Draws a link in your own way, such as a small mark for a source. Without an answer, it is a normal link. */
  renderLink?: (link: AnswerLink) => React.ReactNode
  /** While it is written, keeps its end in view, unless the reader has scrolled up. */
  follow?: boolean
  /** The heading level that the largest title of the answer gets. */
  level?: 2 | 3 | 4 | 5 | 6
  /** The second one is for what only stands beside something. */
  size?: "md" | "sm"
}

/** What an assistant says, while it says it. No line jumps, and a small stone runs ahead of the words. */
function Answer({
  text,
  streaming = false,
  actions,
  copyable = true,
  copyLabel = "Copy answer",
  copiedLabel = "Copied",
  renderCode,
  renderLink,
  follow: follows = false,
  level = 3,
  size = "md",
  className,
  ...props
}: AnswerProps) {
  const [read] = React.useState(createReader)
  const pieces = React.useMemo(
    () => read(text, streaming),
    [read, text, streaming]
  )
  const total = React.useMemo(() => wordsIn(pieces), [pieces])
  const { shown, live, whole, room, content, stone } = useFlow(
    total,
    streaming,
    follows
  )
  const starts = React.useMemo(() => startsOf(pieces), [pieces])

  return (
    <div
      data-slot="answer"
      data-size={size}
      // The browser would move words of the last line up and down to even it out, while more of them come
      data-even={live ? undefined : ""}
      // Read out when it is whole. Word by word, a screen reader would never get to the end of one
      aria-live={live ? "polite" : undefined}
      aria-busy={live ? !whole : undefined}
      className={cn(
        "group/answer relative text-start text-base/6.5 wrap-anywhere data-[size=sm]:text-sm/5.5",
        className
      )}
      {...props}
    >
      <div ref={room}>
        <div
          ref={content}
          // While there is nothing yet, the first line is already there
          className={cn(
            "flow-root",
            live && !whole && "min-h-[1lh]",
            live && "[&_[data-word]]:mystic-word"
          )}
        >
          {pieces.map((piece, index) =>
            starts[index] < shown ? (
              <Top
                key={index}
                piece={piece}
                left={shown - starts[index]}
                level={level}
                renderCode={renderCode}
                renderLink={renderLink}
              />
            ) : null
          )}
          {whole && total > 0 && (copyable || actions) ? (
            <div
              className={cn(
                // The icon of the first button stands where the lines begin
                "-ms-[calc((var(--mystic-height-small)-1.125rem)/2)] flex flex-wrap items-center gap-1 pt-2",
                live && "mystic-swap-in"
              )}
            >
              {copyable ? (
                <CopyButton
                  text={text}
                  label={copyLabel}
                  copiedLabel={copiedLabel}
                />
              ) : null}
              {actions}
            </div>
          ) : null}
        </div>
      </div>
      {live ? (
        <span
          ref={stone}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 opacity-0"
        >
          <span className="mystic-breathing-stone block size-2 rounded-full bg-mystic-ink" />
        </span>
      ) : null}
    </div>
  )
}

/** How many words come before each piece. */
function startsOf(pieces: Piece[]) {
  let sum = 0
  const starts: number[] = []
  for (const piece of pieces) {
    starts.push(sum)
    sum += isBlock(piece) ? piece.words : 1
  }
  return starts
}

/** The fewest words in a second, so the last ones do not creep. */
const SLOWEST = 7

/**
 * Text comes in lumps, whole lines at once or nothing for a second. This lets the words out at an even
 * pace: never faster than they come, for long, and never so slow that they pile up. The room below opens
 * along with them, and the stone is always where the next word will be.
 */
function useFlow(total: number, streaming: boolean, follows: boolean) {
  const room = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const stone = React.useRef<HTMLSpanElement>(null)
  // One that was whole when it came has nothing to show
  const [live, setLive] = React.useState(streaming)
  if (streaming && !live) setLive(true)
  const [shown, setShown] = React.useState(total)
  // On a new answer in the same place
  const [last, setLast] = React.useState(total)
  if (last !== total) {
    setLast(total)
    if (!live || shown > total) setShown(total)
  }
  const whole = !streaming && shown >= total
  const flow = React.useRef<ReturnType<typeof createFlow>>(null)

  React.useLayoutEffect(() => {
    if (!live || !room.current || !content.current || !stone.current) return
    const created = createFlow(
      room.current,
      content.current,
      stone.current,
      setShown
    )
    flow.current = created
    return () => created.stop()
  }, [live])

  React.useLayoutEffect(() => {
    flow.current?.to({ total, shown, streaming, whole, follows })
  }, [total, shown, streaming, whole, follows, live])

  return { shown: live ? shown : total, live, whole, room, content, stone }
}

type Goal = {
  total: number
  shown: number
  streaming: boolean
  whole: boolean
  follows: boolean
}

function createFlow(
  room: HTMLElement,
  content: HTMLElement,
  stone: HTMLElement,
  show: (words: number) => void
) {
  const still = prefersReducedMotion()
  const height: Part = { at: content.offsetHeight, speed: 0 }
  const across: Part = { at: 0, speed: 0 }
  let goal: Goal | null = null
  let at = 0
  let speed = 0
  /** How long it takes from one lump to the next, in seconds. */
  let pace = 0.35
  let came = performance.now()
  let line = NaN
  let frame = 0
  let before = 0
  let rest = 0
  let atEnd = false
  let scrolled = 0
  /** How far down one could scroll before the last words came. */
  let end = -1

  function run(now: number) {
    if (!goal) return
    const time = Math.min(Math.max(now - before, 0) / 1000, 0.05)
    before = now
    const { total, streaming, whole, follows } = goal

    // First everything is measured, then everything is moved
    const full = content.offsetHeight
    const spot = whole ? null : spotOf(content)
    const scroller = follows ? scrollerOf(room) : null
    // Only someone who scrolls goes up. The text alone only makes the way down longer
    if (scroller) {
      const left =
        scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop
      if (left < 6) atEnd = true
      else if (scroller.scrollTop < scrolled - 1) atEnd = false
    }
    const keepUp = () => {
      if (!scroller || !atEnd) return
      scroller.scrollTop = scroller.scrollHeight
      scrolled = scroller.scrollTop
    }

    // The words
    const behind = total - at
    const wanted = behind <= 0 ? 0 : behind / (streaming ? pace * 1.5 : 0.4)
    speed += (wanted - speed) * (1 - Math.exp(-5 * time))
    at = Math.min(at + Math.max(speed, behind > 0 ? SLOWEST : 0) * time, total)
    const next = streaming || behind > 0.01 ? Math.floor(at + 0.001) : total
    if (next !== goal.shown) show(next)

    // The room for them
    follow(height, full, 14, time)
    const calm = Math.abs(height.at - full) < 0.3 && Math.abs(height.speed) < 4
    rest = calm && whole ? rest + 1 : 0
    // The buttons come right after the last word, and need room too
    if (rest > 3) {
      room.removeAttribute("style")
      stone.style.opacity = "0"
      keepUp()
      frame = 0
      return
    }
    room.style.height = `${height.at.toFixed(2)}px`
    keepUp()

    // The stone
    if (spot) {
      const far = Math.abs(spot.x - across.at) > 120
      if (far || !(Math.abs(spot.y - line) < 3)) {
        // On the next line or in the next column it comes up there, instead of flying across the text
        line = spot.y
        across.at = spot.x
        across.speed = 0
        if (!still)
          stone.animate(
            { opacity: [0, 1], scale: [0.4, 1] },
            { duration: 220, easing: "ease-out" }
          )
      } else follow(across, spot.x, 26, time)
      stone.style.opacity = "1"
      stone.style.translate = `${across.at.toFixed(2)}px ${line.toFixed(2)}px`
    } else leave()
    frame = requestAnimationFrame(run)
  }

  // While nothing happens, only its size is kept in mind: a new answer in its place starts out from there
  let width = room.offsetWidth
  const sizes = new ResizeObserver(() => {
    if (frame) return
    height.at = room.offsetHeight
    if (room.offsetWidth === width) return
    width = room.offsetWidth
    // The lines break elsewhere now. Left where it was, the stone would make the page wider than the window
    const spot = goal && !goal.whole ? spotOf(content) : null
    stone.style.translate = spot ? `${spot.x}px ${spot.y}px` : ""
  })
  sizes.observe(room)

  /** The words are there at once, and so is the end. Who was at the end before they came stays there. */
  function jump(follows: boolean) {
    const scroller = follows ? scrollerOf(room) : null
    if (!scroller) return
    const most = scroller.scrollHeight - scroller.clientHeight
    if (scroller.scrollTop > Math.min(end < 0 ? most : end, most) - 6)
      atEnd = true
    else if (scroller.scrollTop < scrolled - 1) atEnd = false
    if (atEnd) scroller.scrollTop = most
    scrolled = scroller.scrollTop
    end = most
  }

  function leave() {
    if (stone.style.opacity !== "1") return
    stone.style.opacity = "0"
    if (!still)
      stone.animate(
        { opacity: [1, 0], scale: [1, 0.2] },
        { duration: 240, easing: "ease-in" }
      )
  }

  return {
    to(next: Goal) {
      const now = performance.now()
      if (goal && next.total > goal.total) {
        const gap = Math.min((now - came) / 1000, 1.2)
        pace = Math.max(pace + (gap - pace) * 0.35, 0.2)
        came = now
      }
      if (!goal || next.total < goal.total)
        at = Math.min(next.shown, next.total)
      goal = next
      if (still) {
        if (next.shown !== next.total) show(next.total)
        const spot = next.whole ? null : spotOf(content)
        stone.style.opacity = spot ? "1" : "0"
        if (spot) stone.style.translate = `${spot.x}px ${spot.y}px`
        jump(next.follows)
        return
      }
      if (frame) return
      room.style.height = `${height.at}px`
      room.style.overflow = "clip"
      room.style.overflowClipMargin = "4px"
      // Cut off exactly below, while the ring around a link at the side has room
      room.style.clipPath = "inset(-4px -4px 0)"
      before = now
      frame = requestAnimationFrame(run)
    },
    stop() {
      sizes.disconnect()
      cancelAnimationFrame(frame)
      frame = 0
      room.removeAttribute("style")
    },
  }
}

/** Where the next word will begin, seen from the corner of the answer. */
function spotOf(content: HTMLElement) {
  const base = content.getBoundingClientRect()
  const words = content.lastElementChild?.querySelectorAll(
    "[data-word]:not([data-held] *)"
  )
  const last = words?.[words.length - 1]
  const rtl = getComputedStyle(last ?? content).direction === "rtl"
  const box = last && [...last.getClientRects()].at(-1)
  const size = 8
  if (!box) {
    const line = parseFloat(getComputedStyle(content).lineHeight) || 24
    return { x: rtl ? base.width - size : 0, y: (line - size) / 2 }
  }
  const x = rtl
    ? Math.max(box.left - base.left - size - 3, 0)
    : Math.min(box.right - base.left + 3, base.width - size)
  return { x, y: box.top - base.top + (box.height - size) / 2 }
}

/** What scrolls when there is too much: a box around it, or the page. */
function scrollerOf(element: HTMLElement) {
  let parent = element.parentElement
  while (parent && parent !== document.body) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent
    parent = parent.parentElement
  }
  return document.scrollingElement
}

type Around = {
  level: number
  renderCode: AnswerProps["renderCode"]
  renderLink: AnswerProps["renderLink"]
}

/** One part of the answer. As long as nothing in it changes, it is not drawn again. */
const Top = React.memo(
  function Top({
    piece,
    left,
    ...around
  }: Around & { piece: Piece; left: number }) {
    return draw([piece], left, around)
  },
  (one, other) =>
    one.level === other.level &&
    one.renderCode === other.renderCode &&
    one.renderLink === other.renderLink &&
    isBlock(one.piece) &&
    isBlock(other.piece) &&
    one.piece.kind === other.piece.kind &&
    one.piece.raw === other.piece.raw &&
    Math.min(one.left, one.piece.words) ===
      Math.min(other.left, other.piece.words)
)

/** Draws as many words as are left, and whatever they lie in. */
function draw(
  pieces: Piece[],
  left: number,
  around: Around
): React.ReactNode[] {
  const drawn: React.ReactNode[] = []
  pieces.forEach((piece, index) => {
    if (left <= 0) return
    if (isBlock(piece)) {
      drawn.push(
        <React.Fragment key={index}>
          {frame(piece, left, around)}
        </React.Fragment>
      )
      left -= piece.words
    } else {
      const next = pieces[index + 1]
      drawn.push(
        <One
          key={index}
          // The number of a source stays with the word it belongs to, and never starts a line
          word={
            piece.kind === "word" &&
            around.renderLink &&
            next?.kind === "link" &&
            /^[\s[\]()\d]+$/.test(textOf(next.pieces))
              ? { ...piece, text: piece.text.replace(/ $/, "\u00a0") }
              : piece
          }
        />
      )
      left -= 1
    }
  })
  return drawn
}

function One({ word }: { word: Word }) {
  switch (word.kind) {
    case "word":
      return <span data-word="">{word.text}</span>
    case "snippet":
      return (
        <code
          data-word=""
          className="mystic-badge rounded-(--mystic-radius-key) box-decoration-clone px-1.25 py-0.5 font-mono text-[0.875em]"
        >
          {word.text}
        </code>
      )
    case "task":
      return (
        <span
          data-word=""
          role="img"
          aria-label={word.checked ? "Done" : "Not done"}
          className="mystic-mark absolute start-0 top-[calc((1lh-1rem)/2)] grid size-4 place-items-center rounded-[5px]"
        >
          {word.checked ? <CheckIcon className="size-3.5" /> : null}
        </span>
      )
    case "line":
      return (
        <hr
          data-word=""
          className="my-6 h-px border-0 bg-mystic-ink/10 first:mt-0"
        />
      )
    case "break":
      return <br />
  }
}

function textOf(pieces: Piece[]): string {
  return pieces
    .map((piece) =>
      isBlock(piece) ? textOf(piece.pieces) : "text" in piece ? piece.text : ""
    )
    .join("")
}

const space =
  "mt-4 first:mt-0 group-data-[size=sm]/answer:mt-3 group-data-[size=sm]/answer:first:mt-0"

function frame(block: Block, left: number, around: Around): React.ReactNode {
  const inside = () => draw(block.pieces, left, around)
  switch (block.kind) {
    case "paragraph":
      return (
        <p
          dir="auto"
          className={cn(
            space,
            "group-data-even/answer:text-pretty in-[li]:mt-2 in-[li]:first:mt-0"
          )}
        >
          {inside()}
        </p>
      )
    case "heading": {
      const Heading = `h${Math.min(around.level + block.depth - 1, 6)}` as "h3"
      return (
        <Heading
          dir="auto"
          className={cn(
            "mt-7 font-semibold first:mt-0 group-data-even/answer:text-balance [&+*]:mt-2 group-data-[size=sm]/answer:mt-4 group-data-[size=sm]/answer:text-sm/5.5",
            block.depth === 1 && "text-xl/7 tracking-tight",
            block.depth === 2 && "text-lg/7 tracking-tight"
          )}
        >
          {inside()}
        </Heading>
      )
    }
    case "list": {
      const List = block.start === null ? "ul" : "ol"
      return (
        <List
          start={block.start ?? undefined}
          className={cn(
            space,
            "grid grid-cols-[minmax(0,1fr)] gap-1.5 in-[li]:mt-1.5",
            block.start === null ? "list-disc" : "list-decimal"
          )}
        >
          {inside()}
        </List>
      )
    }
    case "item":
      return (
        <li
          dir="auto"
          className="relative ms-6 ps-0.5 marker:text-mystic-mute marker:tabular-nums has-[>p>[role=img]]:list-none"
        >
          {inside()}
        </li>
      )
    case "quote":
      return (
        <blockquote
          dir="auto"
          className={cn(
            space,
            "border-s-2 border-mystic-ink/12 ps-4 text-mystic-mute"
          )}
        >
          {inside()}
        </blockquote>
      )
    case "strong":
      return <strong className="font-semibold">{inside()}</strong>
    case "em":
      return <em>{inside()}</em>
    case "del":
      return <del className="text-mystic-mute">{inside()}</del>
    case "link": {
      const own = around.renderLink?.({
        href: block.href,
        text: textOf(block.pieces),
        children: inside(),
      })
      if (own) return own
      return (
        <a
          href={block.href}
          {...(/^https?:/i.test(block.href)
            ? { target: "_blank", rel: "noopener noreferrer" }
            : undefined)}
          className="rounded-(--mystic-radius-key) outline-offset-2 outline-(--mystic-ring) transition-colors duration-200 focus-visible:outline-2 [&_[data-word]]:underline [&_[data-word]]:decoration-mystic-mute/50 [&_[data-word]]:underline-offset-4 [&_[data-word]]:transition-[text-decoration-color] [&_[data-word]]:duration-200 hover:[&_[data-word]]:decoration-current"
        >
          {inside()}
        </a>
      )
    }
    case "code":
      return (
        <CodeBlock block={block} left={left} renderCode={around.renderCode} />
      )
    case "table":
      return <TableBlock block={block} left={left} around={around} />
    default:
      return inside()
  }
}

/** Code lies in a well of its own, with its language and a button that copies it. */
function CodeBlock({
  block,
  left,
  renderCode,
}: {
  block: Extract<Block, { kind: "code" }>
  left: number
  renderCode: AnswerProps["renderCode"]
}) {
  const words = splitWords(block.code) as { text: string }[]
  const soFar = words.slice(0, left)

  return (
    <div
      dir="ltr"
      data-code=""
      className="mystic-well mt-4 rounded-(--mystic-radius-control) text-left first:mt-0 [&+*]:mt-4"
    >
      <div className="flex h-(--mystic-height-control) items-center justify-between ps-(--mystic-pad) pe-2">
        <span className="text-xs/4 text-mystic-mute">
          {block.language || "text"}
        </span>
        <CopyButton text={block.code} label="Copy code" />
      </div>
      <Sideways className="pb-(--mystic-pad)">
        <pre className="w-max min-w-full px-(--mystic-pad) font-mono text-[0.8125rem]/5">
          <code>
            {renderCode
              ? renderCode(
                  soFar.map(({ text }) => text).join(""),
                  block.language
                )
              : soFar.map(({ text }, index) => (
                  <span key={index} data-word="">
                    {text}
                  </span>
                ))}
          </code>
        </pre>
      </Sideways>
    </div>
  )
}

/** All words are in it from the start, so no column changes its width while they come. */
function TableBlock({
  block,
  left,
  around,
}: {
  block: Extract<Block, { kind: "table" }>
  left: number
  around: Around
}) {
  const pieces = block.pieces.filter(isBlock)
  const starts = startsOf(pieces)
  const rows = pieces.map((row, index) => ({
    row,
    start: left - starts[index],
  }))
  const line = ({ row, start }: (typeof rows)[number], Cell: "th" | "td") => {
    let rest = start
    return row.pieces.filter(isBlock).map((cell, index) => {
      const own = rest
      rest -= cell.words
      return (
        <Cell
          key={index}
          dir="auto"
          scope={Cell === "th" ? "col" : undefined}
          style={{ textAlign: (block.align[index] ?? "start") as "start" }}
          className={cn(
            "min-w-20 py-2 pe-6 align-top text-sm/5 font-normal last:pe-0",
            Cell === "th" && "text-mystic-mute"
          )}
        >
          <div className="grid">
            <div className="col-start-1 row-start-1">
              {draw(cell.pieces, own, around)}
            </div>
            {own < cell.words ? (
              // What has not come yet already holds its place
              <div
                data-held=""
                aria-hidden="true"
                className="invisible col-start-1 row-start-1"
              >
                {draw(cell.pieces, cell.words, around)}
              </div>
            ) : null}
          </div>
        </Cell>
      )
    })
  }
  const [head, ...body] = rows

  return (
    <Sideways className={space}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-mystic-ink/10">{line(head, "th")}</tr>
        </thead>
        <tbody>
          {body.map((row, index) => (
            <tr
              key={index}
              style={{ visibility: row.start > 0 ? undefined : "collapse" }}
              className="border-b border-mystic-ink/6 last:border-0"
            >
              {line(row, "td")}
            </tr>
          ))}
        </tbody>
      </table>
    </Sideways>
  )
}

/** Something wider than the answer scrolls by itself, and dissolves where it goes on. */
function Sideways({ className, children }: React.ComponentProps<"div">) {
  const row = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = row.current
    if (!element?.firstElementChild) return
    const observer = new ResizeObserver(() => {
      fadeSides(element)
      // Only what scrolls takes the keyboard
      if (element.scrollWidth > element.clientWidth + 1) element.tabIndex = 0
      else element.removeAttribute("tabindex")
    })
    observer.observe(element)
    // With its padding, which another density changes
    observer.observe(element.firstElementChild, { box: "border-box" })
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={row}
      onScroll={(event) => fadeSides(event.currentTarget)}
      className={cn(
        "overflow-x-auto overscroll-x-contain rounded-(--mystic-radius-key) mystic-fade-sides outline-0 outline-offset-2 outline-(--mystic-ring) [scrollbar-width:none] focus-visible:outline-2",
        className
      )}
    >
      {children}
    </div>
  )
}

export { Answer, type AnswerLink, type AnswerProps }
