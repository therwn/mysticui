"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  arrivalOf,
  goWith,
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { ChevronDownIcon, type IconProps } from "@/components/mystic/icons"
import { fadeEdges } from "@/components/mystic/list"

/* What Select, Combobox and DatePicker share: a field that grows into its own list. Not used on its own. */

type FieldOption<Value extends string = string> = {
  value: Value
  /** What the row and the closed field say. Typing finds it. */
  label: string
  /** A second, quieter line. */
  description?: React.ReactNode
  disabled?: boolean
}

/** The row that was chosen, so its label can travel to the field. */
type Picked = { value: string; text: Element; from: DOMRect }

/** The arrow at the end of the field. It turns over while the list is open. */
function FieldArrow({
  open,
  className,
  ...props
}: IconProps & { open: boolean }) {
  return (
    <ChevronDownIcon
      className={cn(
        "absolute top-[calc(0.9375rem+var(--mystic-half))] end-(--mystic-pad) text-mystic-mute transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic motion-reduce:transition-none",
        open && "rotate-180 starting:rotate-0",
        className
      )}
      {...props}
    />
  )
}

/** One line makes a 36px row, 40px on touch. Two lines make a 52px row. Goes with <OptionFace>. */
const optionRow = (option: FieldOption) =>
  cn(
    "group/item relative grid cursor-pointer grid-cols-[minmax(0,1fr)_1.125rem] items-center gap-x-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) py-(--mystic-pad-row) text-sm/5 outline-none pointer-coarse:min-h-11 select-none data-disabled:cursor-not-allowed data-disabled:opacity-42",
    option.description && "py-[calc(0.375rem+var(--mystic-half))]"
  )

/** The second line of a row. A little closer to the ink on the highlight, to stay readable there. */
const optionHint =
  "text-[0.8125rem]/5 text-mystic-mute transition-colors duration-200 group-data-highlighted/item:text-[color-mix(in_srgb,var(--mystic-mute)_80%,var(--mystic-ink))]"

/** The scrolling part between the field and the bottom of the sheet. */
const optionList =
  "relative max-h-[min(calc(20rem+2*var(--mystic-step)),calc(var(--available-height,100vh)-var(--mystic-height-control)))] scroll-py-8 overflow-y-auto overscroll-contain px-1 pb-1 outline-none data-bar:pe-3 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] group-data-[side=top]/popup:pt-1 group-data-[side=top]/popup:pb-0"

/**
 * The field itself becomes the list. The sheet starts exactly over the closed field and grows
 * out of it. On the way back, the chosen label travels from its row to its place in the field.
 *
 * Used inside the popup. The parts are found by their data-slot: <slot>-control in the field, and
 * <slot>-sheet, -face, -value, -list and -item in the popup.
 */
function useFieldSheet({
  slot,
  rootRef,
  popupRef,
  pickedRef,
  open,
  value,
  searches = false,
  onGone,
}: {
  slot: string
  rootRef: React.RefObject<HTMLDivElement | null>
  popupRef: React.RefObject<HTMLDivElement | null>
  pickedRef: React.RefObject<Picked | null>
  open: boolean
  value: string | undefined
  /** The rows change while it is open. Call what this returns each time they do. */
  searches?: boolean
  /** It has arrived in the field, and can leave the page. */
  onGone: () => void
}) {
  const wasOpen = React.useRef(false)
  const gone = React.useEffectEvent(onGone)
  const moving = React.useRef<Animation[]>([])
  const frame = React.useRef(0)
  const settled = React.useRef(0)

  // The sheet covers the field for as long as it is on the page
  React.useLayoutEffect(() => {
    const control = rootRef.current?.querySelector(
      `[data-slot=${slot}-control]`
    )
    control?.setAttribute("data-covered", "")
    return () => control?.removeAttribute("data-covered")
  }, [slot, rootRef])

  // A lower window or another density hides more of the rows, or less
  React.useEffect(() => {
    const list = popupRef.current?.querySelector<HTMLElement>(
      `[data-slot=${slot}-list]`
    )
    if (!list) return
    const observer = new ResizeObserver(() => fadeEdges(list))
    observer.observe(list)
    return () => observer.disconnect()
  }, [slot, popupRef])

  React.useLayoutEffect(() => {
    const element = popupRef.current
    if (!element || wasOpen.current === open) return
    wasOpen.current = open
    cancelAnimationFrame(frame.current)

    const part = (name: string) =>
      element.querySelector<HTMLElement>(`[data-slot=${slot}-${name}]`)!
    const sheet = part("sheet")
    const face = part("face")
    const list = part("list")
    // The sheet cuts its rows straight. While its edge moves over the highlight,
    // the highlight would stick out of the round corners, so it comes last and leaves first
    const highlight = list.querySelector("[data-slot=list-highlight]")

    const showChosen = () => {
      const chosen = list.querySelector<HTMLElement>("[data-selected]")
      if (chosen) {
        list.scrollTop =
          chosen.offsetTop - (list.clientHeight - chosen.offsetHeight) / 2
      } else {
        const start = list.querySelector<HTMLElement>("[data-start]")
        if (start) list.scrollTop = start.offsetTop
      }
      fadeEdges(list)
    }
    if (open) pickedRef.current = null
    // The keyboard goes on from the field at once, not after the motion
    else if (element.contains(document.activeElement)) {
      rootRef.current
        ?.querySelector<HTMLElement>("[role=combobox]")
        ?.focus({ preventScroll: true })
    }
    if (prefersReducedMotion()) {
      if (open) frame.current = requestAnimationFrame(showChosen)
      return
    }

    // Wherever an unfinished motion has left it
    const from =
      open && !moving.current.length ? face.offsetHeight : sheet.offsetHeight
    // A narrow field also grows wider, where its sheet needs more room than it has
    const narrow =
      rootRef.current?.querySelector<HTMLElement>(`[data-slot=${slot}-control]`)
        ?.offsetWidth ?? face.offsetWidth
    const widthFrom =
      open && !moving.current.length ? narrow : sheet.offsetWidth
    const widths = (from: number, to: number) =>
      element.offsetWidth > narrow + 1
        ? { width: [`${from}px`, `${to}px`] }
        : null
    const measure = () => {
      sheet.style.height = sheet.style.width = ""
      const full = sheet.offsetHeight
      // The popup keeps its full size while the sheet moves inside it, so it never jumps sides
      hold(element, full)
      settled.current = full
      return full
    }
    const speed = speedOf(...moving.current)
    moving.current.forEach((animation) => animation.cancel())
    moving.current = []
    measure()

    if (open) {
      sheet.style.height = `${from}px`
      sheet.style.width = `${widthFrom}px`
      // By the next frame it is known whether the list opens down or up
      frame.current = requestAnimationFrame(() => {
        if (!element.isConnected) return
        const full = measure()
        showChosen()
        const up = element.dataset.side === "top"
        const rows = [...list.children].filter(
          (row): row is HTMLElement =>
            row instanceof HTMLElement &&
            row.dataset.slot === `${slot}-item` &&
            row.offsetTop + row.offsetHeight > list.scrollTop &&
            row.offsetTop < list.scrollTop + list.clientHeight
        )
        const grow = springOn(
          springTo(sheet, {
            height: [`${from}px`, `${full}px`],
            ...widths(widthFrom, element.offsetWidth),
          }),
          speed
        )
        grow.onfinish = () => {
          // The rows of a Select stay the same, so it can follow the window again
          if (!searches) element.style.height = ""
          moving.current = []
        }
        const mark = highlight?.animate([{ opacity: 0 }, {}], {
          duration: 160,
          delay: 230,
          easing: "ease",
          fill: "backwards",
        })
        const stretch = widths(widthFrom, element.offsetWidth)
        moving.current = [
          grow,
          ...(stretch ? [goWith(springTo(face, stretch), grow)] : []),
          ...(mark ? [mark] : []),
          ...rows.map((row, index) =>
            springTo(
              row,
              {
                opacity: [0, 1],
                transform: [`translateY(${up ? 14 : -14}px)`, "none"],
              },
              { delay: (up ? rows.length - 1 - index : index) * 32 }
            )
          ),
        ]
      })
      return
    }

    const home = face.offsetHeight
    // The list is gone early, and the sheet fades into the field once it has arrived
    const shrink = springOn(
      springTo(
        sheet,
        {
          height: [`${from}px`, `${home}px`],
          ...widths(widthFrom, narrow),
        },
        { fill: "both" }
      ),
      speed
    )
    const leave = element.animate(
      { opacity: [1, 0] },
      {
        duration: 180,
        delay: Math.max(400, arrivalOf(shrink) + 90),
        easing: "ease",
        fill: "both",
      }
    )
    leave.onfinish = () => gone()
    moving.current = [
      leave,
      shrink,
      list.animate({ opacity: [1, 0] }, { duration: 130, fill: "forwards" }),
    ]
    const stretch = widths(widthFrom, narrow)
    if (stretch)
      moving.current.push(
        goWith(springTo(face, stretch, { fill: "both" }), shrink)
      )
    const mark = highlight?.animate(
      { opacity: 0 },
      { duration: 50, easing: "ease-out", fill: "forwards" }
    )
    if (mark) moving.current.push(mark)
    if (pickedRef.current && pickedRef.current.value === value) {
      const label = part("value")
      const { text, from: start } = pickedRef.current
      const end = label.getBoundingClientRect()
      const x = start.left - end.left
      const y = start.top + start.height / 2 - end.top - end.height / 2
      moving.current.push(
        // It is the same label on the move, not a second one
        text.animate({ opacity: 0 }, { duration: 0, fill: "forwards" }),
        springTo(label, { transform: [`translate(${x}px, ${y}px)`, "none"] })
      )
    }
    pickedRef.current = null
  }, [slot, rootRef, popupRef, pickedRef, open, value, searches])

  // The sheet follows the rows on the spring
  return React.useCallback(() => {
    const element = popupRef.current
    const sheet = element?.querySelector<HTMLElement>(
      `[data-slot=${slot}-sheet]`
    )
    if (!element || !sheet || !wasOpen.current || prefersReducedMotion()) return
    cancelAnimationFrame(frame.current)
    // At rest the sheet has the size of the new rows already, so the old one is remembered
    const from = sheet.getAnimations().length
      ? sheet.getBoundingClientRect().height
      : settled.current
    const speed = speedOf(...moving.current)
    moving.current.forEach((animation) => animation.cancel())
    moving.current = []
    sheet.style.height = ""
    const full = sheet.offsetHeight
    hold(element, full)
    settled.current = full
    if (Math.abs(from - full) < 1) return
    moving.current = [
      springOn(springTo(sheet, { height: [`${from}px`, `${full}px`] }), speed),
    ]
  }, [slot, popupRef])
}

/** The page behind the sheet is out of reach, so Tab goes round inside it. Escape leaves. */
function stayInside(event: React.KeyboardEvent<HTMLElement>) {
  if (event.key !== "Tab" || event.defaultPrevented) return
  const stops = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(
      "button, input, a[href], [tabindex]"
    ),
  ].filter(
    (stop) =>
      stop.tabIndex >= 0 &&
      !stop.matches(":disabled, [aria-hidden=true], [data-base-ui-focus-guard]")
  )
  const [first, last] = [stops[0], stops[stops.length - 1]]
  if (event.target !== (event.shiftKey ? first : last)) return
  event.preventDefault()
  ;(event.shiftKey ? last : first).focus()
}

/** Room for the tallest the sheet has been. Around the sheet it is empty, and lets every press through. */
function hold(popup: HTMLElement, height: number) {
  popup.style.height = `${Math.max(parseFloat(popup.style.height) || 0, height)}px`
}

export {
  FieldArrow,
  optionHint,
  optionList,
  optionRow,
  stayInside,
  useFieldSheet,
  type FieldOption,
  type Picked,
}
