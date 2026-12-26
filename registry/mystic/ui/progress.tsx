"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { FieldMessage } from "@/components/mystic/field"
import {
  arriving,
  Line,
  Stones,
  Upload,
} from "@/components/mystic/progress-shapes"
import { RollingNumber } from "@/components/mystic/rolling-number"
import { StatusIcon } from "@/components/mystic/status-icon"

type ProgressStatus = "idle" | "success" | "error"

type ProgressShape = "line" | "upload" | "stones"

type ProgressProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "className"
> & {
  /** What is being done. */
  label: React.ReactNode
  /** How far it is. null while nobody can tell. */
  value: number | null
  /** The value at which it is done. */
  max?: number
  /** How the value reads, such as "12 of 40 files". Without it, a percentage. */
  format?: (value: number, max: number) => string
  /** The language of the percentage. Without it, the one of the page. */
  locale?: string
  /** One line below: what is happening now, or what went wrong. Makes its own room. */
  message?: React.ReactNode
  status?: ProgressStatus
  /** A thin line, a row of its own for an upload, or a small square of stones beside the words. */
  shape?: ProgressShape
  /** Applies to the whole row, for example its width. */
  className?: string
}

function Progress({
  label,
  value,
  max = 100,
  format,
  locale: givenLocale,
  message,
  status = "idle",
  shape = "line",
  className,
  ...props
}: ProgressProps) {
  const locale = useLanguage(givenLocale)
  const known = value === null ? null : Math.min(Math.max(value, 0), max)
  // A finished task is full, whatever the last value was
  const share =
    status === "success" ? 1 : known === null ? null : max > 0 ? known / max : 0
  const words = known !== null && format ? format(known, max) : undefined
  const beside = shape === "stones"

  const digits = (text: string | null | undefined) =>
    known === null || !text ? null : (
      <RollingNumber value={known}>{text}</RollingNumber>
    )

  const frame = {
    "data-slot": "progress",
    "data-status": status === "idle" ? undefined : status,
    "data-shape": shape,
  }
  const task = {
    value: share === null ? null : share * 100,
    locale,
    "aria-valuetext": words,
    ...props,
  }

  if (shape === "upload") {
    return (
      <Field.Root
        {...frame}
        className={cn("group/progress text-start", className)}
      >
        <Upload share={share} status={status}>
          <ProgressPrimitive.Root
            className="relative flex min-w-0 flex-1 items-center gap-3 py-[calc(0.375rem+var(--mystic-half))] pe-4"
            {...task}
          >
            <div className="min-w-0 flex-1">
              {/* One line of a fixed height each: whatever is written in it, the row keeps its height */}
              <ProgressPrimitive.Label className="block truncate text-sm/5">
                {label}
              </ProgressPrimitive.Label>
              <SecondLine status={status} message={message}>
                {digits(words)}
              </SecondLine>
            </div>
            <ProgressPrimitive.Value className="flex h-5 shrink-0 text-sm/5 text-mystic-mute">
              {(percent) => digits(percent)}
            </ProgressPrimitive.Value>
          </ProgressPrimitive.Root>
        </Upload>
        {/* What is inside a progress bar is not read out, so the message is here once more */}
        <Field.Description
          render={<div />}
          aria-live="polite"
          className="sr-only"
        >
          {message}
        </Field.Description>
      </Field.Root>
    )
  }

  return (
    <Field.Root
      {...frame}
      className={cn(
        "group/progress text-start",
        beside && "flex items-center gap-3 py-2",
        className
      )}
    >
      {beside ? <Stones share={share} status={status} /> : null}
      <div className={beside ? "min-w-0 flex-1" : undefined}>
        <ProgressPrimitive.Root
          className={beside ? undefined : "grid gap-2 py-2"}
          {...task}
        >
          <div className="flex items-center justify-between gap-4 text-sm/5">
            <ProgressPrimitive.Label className="min-w-0 text-pretty wrap-anywhere">
              {label}
            </ProgressPrimitive.Label>
            <span className="flex h-5 shrink-0 items-center text-mystic-mute">
              {status === "idle" || beside ? (
                <ProgressPrimitive.Value className="flex">
                  {(percent) => digits(words ?? percent)}
                </ProgressPrimitive.Value>
              ) : (
                <StatusIcon status={status} className={arriving} />
              )}
            </span>
          </div>
          {beside ? null : <Line share={share} status={status} />}
        </ProgressPrimitive.Root>
        {/* Not inside the progress bar: a screen reader takes that as one thing and skips what is in it */}
        <FieldMessage
          status={status}
          className={cn("px-0 pt-0", !beside && "pb-1")}
        >
          {message}
        </FieldMessage>
      </div>
    </Field.Root>
  )
}

/** Under the label of an upload: how far it is, or the message as long as there is one. */
function SecondLine({
  status,
  message,
  children,
}: {
  status: ProgressStatus
  message: React.ReactNode
  children: React.ReactNode
}) {
  const now = message
    ? typeof message === "string"
      ? message
      : "message"
    : "value"
  const [first, setFirst] = React.useState<string | null>(now)
  if (first !== null && first !== now) setFirst(null)
  if (!message && !children) return null

  return (
    <div
      key={now}
      className={cn(
        "text-xs/4 text-mystic-mute",
        !message && "flex h-4 overflow-clip",
        // While it runs, nothing that is written here can change the height. What went wrong is never cut off
        message && (status === "idle" ? "truncate" : "wrap-anywhere"),
        message && status === "error" && "text-mystic-error",
        message && status === "success" && "text-mystic-success",
        first === null && "mystic-swap-in"
      )}
    >
      {message || children}
    </div>
  )
}

export { Progress, type ProgressProps, type ProgressShape, type ProgressStatus }
