"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import {
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { FieldMessage, useStatusMotion } from "@/components/mystic/field"

/* What Checkbox, RadioGroup, ChoiceCards and Switch share. Not used on its own. */

type ChoiceStatus = "idle" | "error"

type ChoiceOption<Value extends string = string> = {
  value: Value
  label: React.ReactNode
  /** A second, quieter line. */
  description?: React.ReactNode
  disabled?: boolean
}

/** One control with its words. All of it can be pressed, the space between included. */
function ChoiceRow({
  label,
  description,
  disabled,
  side = "start",
  children,
}: {
  label: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  /** Marks stand before the words. A switch stands at the end, so that a list of them lines up. */
  side?: "start" | "end"
  /** The control itself. */
  children: React.ReactNode
}) {
  return (
    <div
      data-slot="choice-row"
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group/choice relative grid py-(--mystic-pad-row) transition-opacity duration-250 data-disabled:opacity-42",
        side === "start"
          ? "grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 pointer-coarse:py-3"
          : "min-h-[calc(2.75rem+var(--mystic-step))] grid-cols-[minmax(0,1fr)_2.75rem] items-center gap-x-4"
      )}
    >
      {children}
      <div className={cn("row-start-1", side === "start" && "col-start-2")}>
        {/* The label covers the row. A link inside it stays above that cover */}
        <Field.Label className="block cursor-pointer text-sm/5 text-pretty wrap-anywhere select-none [-webkit-tap-highlight-color:transparent] group-data-disabled/choice:cursor-not-allowed after:absolute after:inset-0 [&_a]:relative [&_a]:z-1">
          {label}
        </Field.Label>
        {description ? (
          <Field.Description className="text-[0.8125rem]/5 text-pretty wrap-anywhere text-mystic-mute">
            {description}
          </Field.Description>
        ) : null}
      </div>
    </div>
  )
}

/** Holds one row or a group of them, with the message below. Shakes on an error. */
function Choice({
  status = "idle",
  message,
  messageClassName,
  children,
}: {
  status?: "idle" | "loading" | "error"
  message?: React.ReactNode
  messageClassName?: string
  children: React.ReactNode
}) {
  const element = React.useRef<HTMLDivElement>(null)
  useStatusMotion(element, status)

  return (
    <>
      <div
        ref={element}
        data-slot="choice"
        data-status={status === "idle" ? undefined : status}
      >
        {children}
      </div>
      <FieldMessage
        status={status}
        className={cn("px-0 pt-0 pb-1", messageClassName)}
      >
        {message}
      </FieldMessage>
    </>
  )
}

/** The name of a group. Small and quiet, like the raised label of a field. */
const choiceLegend = "pb-1 text-[0.8125rem]/5 wrap-anywhere text-mystic-mute"

/** What fills a mark: a primary plate without a tray of its own. */
const markFill =
  "mystic-inlay mystic-plate pointer-events-none absolute inset-0 grid place-items-center rounded-[inherit]"

/** The lines inside a mark. They are drawn, --reach later if it is set, and taken back a little faster. */
const markLine = (drawn: boolean) =>
  cn(
    "motion-reduce:transition-none [stroke-dasharray:1]",
    drawn
      ? "opacity-100 [stroke-dashoffset:0] [transition:stroke-dashoffset_calc(.32s*var(--mystic-icons,1))_calc(var(--reach,0s)+.09s)_ease-out,opacity_.05s_calc(var(--reach,0s)+.09s)]"
      : "opacity-0 [stroke-dashoffset:1] [transition:stroke-dashoffset_calc(.2s*var(--mystic-icons,1))_ease-out,opacity_.05s_calc(.15s*var(--mystic-icons,1))]"
  )

/** The check of a Checkbox, and of a Switch with `tick`. Other lines go in as children. */
function Check({
  drawn,
  children,
}: {
  drawn: boolean
  children?: React.ReactNode
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5 fill-none stroke-current stroke-[2.25] [stroke-linecap:round] [stroke-linejoin:round]"
    >
      <path
        d="m7 12.4 3.4 3.4L17 8.6"
        pathLength={1}
        className={markLine(drawn)}
      />
      {children}
    </svg>
  )
}

/**
 * There is one peg for the whole group. It moves from hole to hole, and springs in the first time.
 */
function usePeg(
  group: React.RefObject<HTMLDivElement | null>,
  value: string | null
) {
  const last = React.useRef({ value, hole: null as Element | null })
  const seen = React.useRef<DOMRect>(null)
  const moving = React.useRef<Animation>(null)
  const find = () =>
    group.current?.querySelector("[data-slot=radio-peg]") ?? null

  React.useLayoutEffect(() => {
    const peg = group.current?.querySelector("[data-slot=radio-peg]")
    const from = last.current
    const start = seen.current ?? from.hole?.getBoundingClientRect()
    last.current = { value, hole: peg?.parentElement ?? null }
    seen.current = null
    if (!peg || from.value === value || prefersReducedMotion()) return

    if (from.value !== null && start) {
      const speed = speedOf(moving.current)
      moving.current?.cancel()
      const to = peg.getBoundingClientRect()
      moving.current = springOn(
        springTo(peg, {
          translate: [`${start.x - to.x}px ${start.y - to.y}px`, "0px 0px"],
        }),
        speed
      )
    } else {
      springTo(peg, {
        scale: [0.5, 1],
        opacity: [0, 1],
      })
    }
  }, [group, value])

  /** Call it right before the value changes: the peg may still be on its way from the last change. */
  return () => {
    seen.current = find()?.getBoundingClientRect() ?? null
  }
}

export {
  Check,
  Choice,
  choiceLegend,
  ChoiceRow,
  markFill,
  markLine,
  usePeg,
  type ChoiceOption,
  type ChoiceStatus,
}
