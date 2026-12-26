"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { useMemory } from "@/lib/mystic-memory"
import { prefersReducedMotion, springOf } from "@/lib/mystic-motion"
import { clickedJustNow } from "@/lib/mystic-origin"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { Button } from "@/components/mystic/button"
import { CloseIcon } from "@/components/mystic/icons"
import { RollingNumber } from "@/components/mystic/rolling-number"

type TourSide = "top" | "bottom" | "start" | "end"

type TourStep = {
  /**
   * What the step is about: a selector, or a function that finds it. Without one, or when it is not on the page,
   * the card stands in the middle.
   */
  target?: string | (() => Element | null)
  title: React.ReactNode
  /** One or two sentences. */
  text?: React.ReactNode
  /** Where the card goes if there is room. It finds another place by itself. */
  side?: TourSide
}

type TourProps = {
  steps: readonly TourStep[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** When it was seen to the end, and not closed before. */
  onFinish?: () => void
  /** The step that is shown, from 0. For analytics, or to open something on the page for a step. */
  onStepChange?: (index: number) => void
  /** A name. Once it was seen or closed, it does not open again in this browser. */
  remember?: string
  /** The words of the card, for another language. */
  texts?: Partial<typeof english>
}

const english = {
  next: "Next",
  back: "Back",
  done: "Done",
  close: "Close the tour",
  count: (step: number, all: number) => `${step} of ${all}`,
}

/** Goes through a page one thing at a time. The light slides from one to the next, and the card goes along. */
function Tour({
  steps,
  open: ownOpen,
  defaultOpen = false,
  onOpenChange,
  onFinish,
  onStepChange,
  remember,
  texts,
}: TourProps) {
  const words = { ...english, ...texts }
  const [seen, setSeen] = useMemory(remember && `mystic-tour:${remember}`)
  const [inner, setInner] = React.useState(defaultOpen)
  const open = (ownOpen ?? inner) && !seen && steps.length > 0
  const [index, setIndex] = React.useState(0)
  /** The words that are leaving, while the next ones come. */
  const [last, setLast] = React.useState(0)
  const [scope, setScope] = React.useState<Scope>({})
  const [wasOpen, setWasOpen] = React.useState(false)
  const next = React.useRef<HTMLButtonElement>(null)

  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setIndex(0)
      setLast(0)
      const step = steps[0]
      setScope(scopeOf(clickedJustNow() ?? targetOf(step)))
    }
  }
  // The steps can get fewer while it is open
  const at = Math.min(index, steps.length - 1)

  function close() {
    setSeen()
    setInner(false)
    onOpenChange?.(false)
  }

  function go(to: number) {
    if (to < 0) return
    if (to >= steps.length) {
      close()
      return onFinish?.()
    }
    setLast(at)
    setIndex(to)
    onStepChange?.(to)
    // Back is gone on the first step, and with it the focus
    if (to === 0) next.current?.focus({ preventScroll: true })
  }

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      // The page stays as it is and can be scrolled, only the keyboard belongs to the card
      modal="trap-focus"
      // A press beside it is too easily made to throw away the rest
      disablePointerDismissal
    >
      <DialogPrimitive.Portal
        data-surface={scope.surface}
        data-density={scope.density}
        data-icons={scope.icons}
        className={scope.theme}
      >
        <DialogPrimitive.Backdrop
          data-slot="tour-backdrop"
          forceRender
          className="fixed inset-0 z-50 bg-(--mystic-backdrop) transition-opacity duration-350 data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
        />
        <DialogPrimitive.Viewport className="fixed inset-0 z-50 overflow-clip data-ending-style:pointer-events-none">
          <DialogPrimitive.Popup
            data-slot="tour"
            initialFocus={next}
            onKeyDown={(event) => {
              const rtl =
                getComputedStyle(event.currentTarget).direction === "rtl"
              const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
              if (!step) return
              event.preventDefault()
              const to = at + (rtl ? -step : step)
              // Only a press on the button ends it
              if (to < steps.length) go(to)
            }}
            className="mystic-sheet absolute top-0 left-0 flex w-[min(20rem,calc(100%-1.5rem))] flex-col justify-between overflow-clip rounded-(--mystic-radius-toast) text-start text-sm/5 text-mystic-ink [transition:opacity_.2s_ease] outline-none data-ending-style:opacity-0 data-starting-style:opacity-0"
          >
            <div data-tour-text="" aria-live="polite" className="relative">
              {steps.map((step, number) => {
                const here = number === at
                if (!here && number !== last) return null
                return (
                  <div
                    key={number}
                    inert={!here}
                    className={cn(
                      "ps-(--mystic-pad) pe-12 pt-(--mystic-pad) transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0",
                      !here && "absolute inset-x-0 top-0 opacity-0"
                    )}
                  >
                    {here ? (
                      <DialogPrimitive.Title className={heading}>
                        {step.title}
                      </DialogPrimitive.Title>
                    ) : (
                      <h2 className={heading}>{step.title}</h2>
                    )}
                    {step.text ? (
                      <div className="pt-1 text-pretty text-mystic-mute">
                        {step.text}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
            <div
              data-tour-buttons=""
              className="flex shrink-0 items-center gap-2 ps-(--mystic-pad) pe-3 pt-4 pb-3"
            >
              <span className="me-auto text-[0.8125rem]/5 text-mystic-mute">
                <RollingNumber value={at + 1}>
                  {words.count(at + 1, steps.length)}
                </RollingNumber>
              </span>
              {at > 0 ? (
                <Button
                  size="sm"
                  variant="ghost"
                  className="transition-opacity duration-200 starting:opacity-0"
                  onClick={() => go(at - 1)}
                >
                  {words.back}
                </Button>
              ) : null}
              <Button ref={next} size="sm" onClick={() => go(at + 1)}>
                {at === steps.length - 1 ? words.done : words.next}
              </Button>
            </div>
            <DialogPrimitive.Close
              render={
                <Button
                  size="sm"
                  variant="ghost"
                  icon={<CloseIcon />}
                  aria-label={words.close}
                />
              }
              className="absolute end-2 top-2"
            />
            <Light step={steps[at]} index={at} />
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

const heading = "font-semibold text-pretty wrap-anywhere"

type Box = { x: number; y: number; w: number; h: number; r: number }

/** Room around what is shown, between it and the card, and between the card and the window. */
const AROUND = 6
const GAP = 12
const EDGE = 12

/**
 * Cuts the light into the backdrop and carries the card. Both read the same number, so they arrive together. What
 * is shown may be on the move itself, because the page is still scrolling: the way there is always measured to where
 * it is now.
 */
function Light({ step, index }: { step: TourStep; index: number }) {
  const mark = React.useRef<HTMLSpanElement>(null)
  const now = React.useRef<{ hole: Box; card: Box }>(null)
  const current = React.useEffectEvent(() => step)

  React.useLayoutEffect(() => {
    const card = mark.current?.closest<HTMLElement>("[data-slot=tour]")
    const view = card?.parentElement
    const backdrop = view?.parentElement?.querySelector<HTMLElement>(
      "[data-slot=tour-backdrop]"
    )
    const text = card?.querySelector<HTMLElement>("[data-tour-text]")
    const buttons = card?.querySelector<HTMLElement>("[data-tour-buttons]")
    if (!view || !card || !backdrop || !text || !buttons) return
    const step = current()
    const rtl = getComputedStyle(card).direction === "rtl"
    const target = targetOf(step)
    const still = prefersReducedMotion()
    const spring = springOf(card)
    const first = !now.current
    let from = now.current
    let clock = first || still ? null : card.animate(null, spring)

    const size = () => ({
      w: card.offsetWidth,
      h: text.offsetHeight + buttons.offsetHeight,
    })
    const room = () => ({ w: view.clientWidth, h: view.clientHeight })
    let side = pick(
      afterScroll(boxAround(target, room()), target, room()),
      size(),
      room(),
      step.side,
      rtl
    )
    bring(target, still)

    let frame = 0
    let calm = 0
    let shown = ""
    const run = () => {
      frame = requestAnimationFrame(run)
      const window = room()
      const hole = boxAround(target, window)
      const wanted = size()
      const key = [hole.x, hole.y, hole.w, hole.h, wanted.h, window.w].join()
      const progress = clock?.effect?.getComputedTiming().progress ?? 1
      const moves = clock !== null && progress < 1
      calm = !moves && key === shown ? calm + 1 : 0
      if (!moves && calm > 1 && calm !== 12) return
      // After somebody has scrolled there may be no room any more where it stands
      if (!moves && calm === 12) {
        const better = pick(hole, wanted, window, step.side, rtl)
        if (better === side) return
        side = better
        from = now.current
        clock = still ? null : card.animate(null, spring)
      }
      shown = key
      const to = { hole, card: place(hole, wanted, window, side, rtl) }
      const part = clock ? (clock.effect?.getComputedTiming().progress ?? 1) : 1
      now.current =
        from && part !== 1
          ? {
              hole: mix(from.hole, to.hole, part),
              card: mix(from.card, to.card, part),
            }
          : to
      paint(card, backdrop, now.current)
    }
    // It opens around the thing, wide enough to be seen closing in on it
    if (first) {
      const window = room()
      const hole = boxAround(target, window)
      const wide = target ? 48 : 0
      const at = place(hole, size(), window, side, rtl)
      from = {
        hole: {
          x: hole.x - wide,
          y: hole.y - wide,
          w: hole.w + wide * 2,
          h: hole.h + wide * 2,
          r: hole.r + wide,
        },
        card: { ...at, y: at.y + (side === "top" ? -16 : 16) },
      }
      clock = still ? null : card.animate(null, spring)
    }
    run()
    return () => {
      cancelAnimationFrame(frame)
      clock?.cancel()
    }
  }, [index])

  return <span ref={mark} hidden />
}

function paint(
  card: HTMLElement,
  backdrop: HTMLElement,
  { hole, card: box }: { hole: Box; card: Box }
) {
  card.style.translate = `${box.x}px ${box.y}px`
  card.style.height = `${box.h}px`
  const { x, y } = hole
  const w = Math.max(hole.w, 0)
  const h = Math.max(hole.h, 0)
  const r = Math.max(Math.min(hole.r, w / 2, h / 2), 0)
  const turn = (x: number, y: number) => `a${r} ${r} 0 0 1 ${x} ${y}`
  // Far larger than the window, so it also covers it while the browser bar of a phone goes away
  backdrop.style.clipPath = `path(evenodd, "M-99 -99H9999V9999H-99Z M${x + r} ${y}h${w - 2 * r}${turn(r, r)}v${h - 2 * r}${turn(-r, r)}h${2 * r - w}${turn(-r, -r)}v${2 * r - h}${turn(r, -r)}Z")`
}

const mix = (from: Box, to: Box, at: number): Box => ({
  x: from.x + (to.x - from.x) * at,
  y: from.y + (to.y - from.y) * at,
  w: from.w + (to.w - from.w) * at,
  h: from.h + (to.h - from.h) * at,
  r: from.r + (to.r - from.r) * at,
})

function targetOf({ target }: TourStep) {
  if (!target || typeof document === "undefined") return null
  const found =
    typeof target === "string" ? document.querySelector(target) : target()
  // What is not shown on this screen has no place
  return found?.getClientRects().length ? found : null
}

type Size = { w: number; h: number }

/** What is shown, with a little room around it. Nothing at all is a point in the middle. */
function boxAround(target: Element | null, window: Size): Box {
  if (!target?.isConnected)
    return { x: window.w / 2, y: window.h / 2, w: 0, h: 0, r: 0 }
  const { left, top, width, height } = target.getBoundingClientRect()
  const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 6
  return {
    x: left - AROUND,
    y: top - AROUND,
    w: width + AROUND * 2,
    h: height + AROUND * 2,
    r: Math.min(radius, width / 2, height / 2) + AROUND,
  }
}

const inSight = (box: Box, window: Size) =>
  box.y >= 64 && box.y + box.h <= window.h - 64

function bring(target: Element | null, still: boolean) {
  if (!target) return
  const window = {
    w: document.documentElement.clientWidth,
    h: document.documentElement.clientHeight,
  }
  const box = boxAround(target, window)
  target.scrollIntoView({
    // What is taller than the window is shown from its top
    block: inSight(box, window)
      ? "nearest"
      : box.h > window.h - 128
        ? "start"
        : "center",
    inline: "nearest",
    behavior: still ? "auto" : "smooth",
  })
}

/** Where it will be when the page has scrolled, to choose the side once. */
function afterScroll(box: Box, target: Element | null, window: Size): Box {
  if (!target || inSight(box, window)) return box
  const page = document.scrollingElement
  if (!page) return box
  const wanted = page.scrollTop + box.y + box.h / 2 - window.h / 2
  const most = page.scrollHeight - page.clientHeight
  const top = Math.min(Math.max(wanted, 0), most)
  return { ...box, y: box.y + page.scrollTop - top }
}

function pick(
  hole: Box,
  card: Size,
  window: Size,
  wanted: TourSide = "bottom",
  rtl: boolean
): TourSide | "none" {
  if (!hole.w) return "none"
  const left = hole.x - GAP - card.w >= EDGE
  const right = hole.x + hole.w + GAP + card.w <= window.w - EDGE
  const fits: Record<TourSide, boolean> = {
    top: hole.y - GAP - card.h >= EDGE,
    bottom: hole.y + hole.h + GAP + card.h <= window.h - EDGE,
    start: rtl ? right : left,
    end: rtl ? left : right,
  }
  const order: TourSide[] = [wanted, "bottom", "top", "end", "start"]
  return order.find((side) => fits[side]) ?? "none"
}

function place(
  hole: Box,
  card: Size,
  window: Size,
  side: TourSide | "none",
  rtl: boolean
): Box {
  const most = { x: window.w - EDGE - card.w, y: window.h - EDGE - card.h }
  let x = hole.x + hole.w / 2 - card.w / 2
  let y = hole.y + hole.h / 2 - card.h / 2
  if (side === "top") y = hole.y - GAP - card.h
  if (side === "bottom") y = hole.y + hole.h + GAP
  if (side === "start" || side === "end") {
    x = (side === "end") !== rtl ? hole.x + hole.w + GAP : hole.x - GAP - card.w
    // Beside something tall, it starts where that starts
    y = hole.h > card.h ? hole.y : y
  }
  // It fills the window, so the card lies on its lower end
  if (side === "none" && hole.w) y = most.y
  return {
    x: Math.max(Math.min(x, most.x), EDGE),
    y: Math.max(Math.min(y, most.y), EDGE),
    w: card.w,
    h: card.h,
    r: 0,
  }
}

export { Tour, type TourProps, type TourSide, type TourStep }
