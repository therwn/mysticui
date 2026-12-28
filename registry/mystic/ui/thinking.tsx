"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { follow, type Part } from "@/lib/mystic-glide"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { Answer } from "@/components/mystic/answer"
import { ChevronDownIcon } from "@/components/mystic/icons"
import { fadeEdges, ScrollBar } from "@/components/mystic/list"

type ThinkingStep = {
  /** What it does or did, in a few words. */
  label: string
  /** A second, quieter line: what it found, for example. */
  detail?: React.ReactNode
}

type ThinkingProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** It is still at it. When this ends, everything folds into one line. */
  active: boolean
  /** The steps so far. While active, the last one is what it does now. */
  steps?: readonly ThinkingStep[]
  /** The thoughts themselves as they come, as Markdown. */
  text?: string
  label?: string
  /** What the line says when it is done. */
  doneLabel?: string | ((seconds: number | null) => string)
  /** How long it took, for one that is loaded again. Otherwise it counts by itself. */
  seconds?: number
  /** To hold it yourself. Without it, it is open while active, and stays as the reader left it. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const tookSo = (seconds: number | null) =>
  seconds === null
    ? "Thought about it"
    : `Thought for ${seconds} ${seconds === 1 ? "second" : "seconds"}`

/** What an assistant does before it answers. Its steps fold into one line when it is done. */
function Thinking({
  active,
  steps = [],
  text = "",
  label = "Thinking",
  doneLabel = tookSo,
  seconds,
  open: held,
  onOpenChange,
  className,
  ...props
}: ThinkingProps) {
  const id = React.useId()
  const measured = useSeconds(active)
  const [chosen, setChosen] = React.useState<boolean | null>(null)
  // It waits a moment before it folds, so the last step can still be seen
  const [lingers, setLingers] = React.useState(active)
  if (active && !lingers) {
    setLingers(true)
    setChosen(null)
  }
  React.useEffect(() => {
    if (active || !lingers) return
    const timer = window.setTimeout(() => setLingers(false), 550)
    return () => window.clearTimeout(timer)
  }, [active, lingers])

  const filled = steps.length > 0 || text.length > 0
  const open = filled && (held ?? chosen ?? lingers)
  const took = seconds ?? measured
  const done = typeof doneLabel === "string" ? doneLabel : doneLabel(took)
  // Closed, the line says what it is doing now
  const line = active ? (!open && steps.at(-1)?.label) || label : done

  const { room, content } = useRoom(open)
  const list = React.useRef<HTMLOListElement>(null)
  useNewSteps(list, steps.length, open)

  const face = (
    <>
      <span
        aria-hidden="true"
        data-active={active ? "" : undefined}
        className="mystic-orbit relative z-1 block size-4.5 shrink-0"
      >
        {[0, 1, 2].map((turn) => (
          <span
            key={turn}
            style={{ "--turn": turn } as React.CSSProperties}
            className="mystic-orbit-stone"
          />
        ))}
      </span>
      <Turning text={line} />
    </>
  )
  const row =
    "group/line -mx-1 flex h-(--mystic-height-small) max-w-full items-center gap-3 rounded-(--mystic-radius-small) px-1 text-start font-medium transition-colors duration-250"

  return (
    <div
      data-slot="thinking"
      className={cn("w-full text-start text-sm/5", className)}
      {...props}
    >
      {filled ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setChosen(!open)
            onOpenChange?.(!open)
          }}
          className={cn(
            row,
            "relative cursor-pointer outline-0 outline-(--mystic-ring) [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:z-1 pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]",
            !active && !open && "text-mystic-mute"
          )}
        >
          {face}
          <ChevronDownIcon
            className={cn(
              "-ms-2 text-mystic-mute transition-[rotate,color] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-hover/line:text-mystic-ink motion-reduce:transition-none",
              open && "rotate-180"
            )}
          />
        </button>
      ) : (
        <div className={cn(row, !active && "text-mystic-mute")}>{face}</div>
      )}
      <span role="status" className="sr-only">
        {active ? label : done}
      </span>

      <div
        ref={room}
        id={id}
        inert={!open}
        data-open={open ? "" : undefined}
        // Cut off exactly below. Above, the stones go on into the line
        className="group/room not-data-open:not-data-moving:invisible not-data-open:not-data-moving:h-0 not-data-open:not-data-moving:overflow-clip data-moving:overflow-clip data-moving:[clip-path:inset(-2rem_-4px_0)] data-moving:[overflow-clip-margin:2rem]"
      >
        <div ref={content} className="flow-root">
          {steps.length ? (
            <ol ref={list}>
              {steps.map((step, index) => {
                const last = index === steps.length - 1
                const now = active && last
                return (
                  <li
                    key={index}
                    className="relative grid grid-cols-[1.125rem_minmax(0,1fr)] gap-x-3 py-(--mystic-pad-row)"
                  >
                    <span aria-hidden="true" className="mystic-fold">
                      <span
                        data-thread=""
                        className="absolute start-[calc(0.5625rem-0.5px)] top-0 h-[calc(var(--mystic-pad-row)+0.125rem)] w-px origin-top bg-mystic-ink/14"
                      />
                      <span
                        className={cn(
                          "absolute start-[calc(0.5625rem-0.5px)] top-[calc(var(--mystic-pad-row)+1.125rem)] bottom-0 w-px origin-top bg-mystic-ink/14 transition-[scale] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
                          last && !text && "scale-y-0"
                        )}
                      />
                    </span>
                    <span
                      data-stone=""
                      aria-hidden="true"
                      className="mystic-gather absolute start-1.25 top-[calc(var(--mystic-pad-row)+0.375rem)] size-2"
                    >
                      <span
                        className={cn(
                          "block size-2 rounded-full bg-current transition-[scale,opacity] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none forced-colors:bg-[CanvasText]",
                          now ? "mystic-breathing-stone" : "scale-75 opacity-45"
                        )}
                      />
                    </span>
                    <span
                      data-words=""
                      className={cn(
                        "mystic-fold col-start-2 text-pretty wrap-anywhere transition-colors duration-350",
                        !now && "text-mystic-mute"
                      )}
                    >
                      {step.label}
                      {step.detail ? (
                        <span className="block text-[0.8125rem]/5 text-mystic-mute">
                          {step.detail}
                        </span>
                      ) : null}
                    </span>
                  </li>
                )
              })}
            </ol>
          ) : null}
          {text ? (
            <div className="mystic-fold ps-7.5 py-(--mystic-pad-row)">
              <Thoughts text={text} active={active} open={open} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Counts how long it was active, from the moment it is on the page. */
function useSeconds(active: boolean) {
  const [seconds, setSeconds] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!active) return
    const start = performance.now()
    return () =>
      setSeconds(Math.max(1, Math.round((performance.now() - start) / 1000)))
  }, [active])
  return seconds
}

/**
 * Opens and closes on one number, from 0 to 1. The steps read it too: their stones run up into the line as the
 * room closes, and fall back to their places as it opens. It can turn around at any moment.
 */
function useRoom(open: boolean) {
  const room = React.useRef<HTMLDivElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const share = React.useRef<Part>({ at: open ? 1 : 0, speed: 0 })
  const first = React.useRef(true)

  React.useLayoutEffect(() => {
    const [outer, inner] = [room.current, content.current]
    if (!outer || !inner) return
    const goal = open ? 1 : 0
    if (first.current || prefersReducedMotion()) {
      first.current = false
      share.current = { at: goal, speed: 0 }
      return
    }
    const part = share.current
    outer.setAttribute("data-moving", "")
    // How far each stone has to go, to the middle of the line above
    const line = outer.parentElement!.firstElementChild!
    const middle = line.getBoundingClientRect()
    const top = inner.getBoundingClientRect().top
    for (const stone of inner.querySelectorAll<HTMLElement>("[data-stone]")) {
      const row = stone.parentElement!
      const way = row.getBoundingClientRect().top + stone.offsetTop + 4 - top
      stone.style.setProperty(
        "--way",
        `${way + top - middle.top - middle.height / 2}px`
      )
    }
    let frame = 0
    let before = performance.now()
    const run = (now: number) => {
      const full = inner.offsetHeight
      follow(part, goal, 13, Math.min(Math.max(now - before, 0) / 1000, 0.05))
      before = now
      if (Math.abs(part.at - goal) < 0.002 && Math.abs(part.speed) < 0.02) {
        part.at = goal
        part.speed = 0
        outer.removeAttribute("data-moving")
        outer.removeAttribute("style")
        return
      }
      outer.style.height = `${(part.at * full).toFixed(2)}px`
      outer.style.setProperty("--open", part.at.toFixed(4))
      frame = requestAnimationFrame(run)
    }
    outer.style.height = `${part.at * inner.offsetHeight}px`
    outer.style.setProperty("--open", `${part.at}`)
    frame = requestAnimationFrame(run)
    return () => cancelAnimationFrame(frame)
  }, [open])

  return { room, content }
}

/** A new step makes its own room, and its stone comes down out of the one before it. */
function useNewSteps(
  list: React.RefObject<HTMLOListElement | null>,
  count: number,
  open: boolean
) {
  const known = React.useRef(count)
  React.useLayoutEffect(() => {
    const before = known.current
    known.current = count
    if (count <= before || !open || prefersReducedMotion()) return
    // The room opens for the first time, and all that is in it comes along
    if (list.current?.closest("[data-moving]")) return
    for (const row of [...(list.current?.children ?? [])].slice(before)) {
      const stone = row.querySelector<HTMLElement>("[data-stone]")
      const last = row.previousElementSibling
      if (!(row instanceof HTMLElement) || !stone) continue
      const way = last instanceof HTMLElement ? last.offsetHeight : 34
      springTo(row, { height: ["0px", `${row.offsetHeight}px`] })
      springTo(stone.firstElementChild!, { translate: [`0 -${way}px`, "0 0"] })
      springTo(row.querySelector("[data-thread]")!, { scale: ["1 0", "1 1"] })
      row
        .querySelector("[data-words]")
        ?.animate(
          { opacity: [0, 1] },
          { duration: 320, delay: 120, fill: "backwards", easing: "ease" }
        )
    }
  }, [list, count, open])
}

/** While they come, a low window shows the last lines. Whoever opens it later gets all of them. */
function Thoughts({
  text,
  active,
  open,
}: {
  text: string
  active: boolean
  open: boolean
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const [low, setLow] = React.useState(active)
  if (active && !low) setLow(true)
  React.useEffect(() => {
    if (open || active || !low) return
    const timer = window.setTimeout(() => setLow(false), 600)
    return () => window.clearTimeout(timer)
  }, [open, active, low])

  return (
    <div className="relative">
      <div
        ref={box}
        tabIndex={low && !active ? 0 : undefined}
        onScroll={(event) => fadeEdges(event.currentTarget)}
        className={cn(
          low &&
            "max-h-33 overflow-y-auto overscroll-contain rounded-(--mystic-radius-key) outline-0 outline-offset-2 outline-(--mystic-ring) [mask-image:linear-gradient(transparent,#000_var(--above,0px))] [scrollbar-width:none] focus-visible:outline-2"
        )}
      >
        <Answer
          size="sm"
          text={text}
          streaming={active}
          copyable={false}
          follow
          className="text-mystic-mute"
        />
      </div>
      {low ? <ScrollBar quiet /> : null}
    </div>
  )
}

/** A line whose words change: the old ones leave upward, the new ones rise, and what is beside them moves along. */
function Turning({ text }: { text: string }) {
  const box = React.useRef<HTMLSpanElement>(null)
  const width = React.useRef(0)
  const [shown, setShown] = React.useState(text)
  const [old, setOld] = React.useState<string | null>(null)
  if (shown !== text) {
    setOld(shown)
    setShown(text)
  }

  React.useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    const from = width.current
    element.getAnimations().forEach((animation) => animation.cancel())
    const to = element.offsetWidth
    width.current = to
    if (!from || Math.abs(from - to) < 1 || prefersReducedMotion()) return
    const motion = springTo(element, {
      width: [`${from}px`, `${to}px`],
      // No dots at the end of words that will have room in a moment
      "--cut": ["visible", "visible"],
    })
    return () => {
      width.current = element.offsetWidth
      motion.cancel()
    }
  }, [shown])

  return (
    <span ref={box} className="relative min-w-0">
      <span
        key={shown}
        onAnimationEnd={() => setOld(null)}
        className={cn(
          "block [overflow:var(--cut,clip)] text-ellipsis whitespace-nowrap",
          old !== null && "mystic-roll-in"
        )}
      >
        {shown}
      </span>
      {old === null ? null : (
        <span
          key={`old-${old}`}
          aria-hidden="true"
          className="mystic-roll-out absolute start-0 top-0 whitespace-nowrap"
        >
          {old}
        </span>
      )}
    </span>
  )
}

export { Thinking, type ThinkingProps, type ThinkingStep }
