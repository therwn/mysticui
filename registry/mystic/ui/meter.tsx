"use client"

import * as React from "react"
import { Meter as MeterPrimitive } from "@base-ui/react/meter"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { RollingNumber } from "@/components/mystic/rolling-number"

type MeterTone = "neutral" | "success" | "warning" | "error"

type MeterPart = {
  label: string
  value: number
  /** How its value reads below the bar, such as "12 GB". */
  text?: string
}

type MeterProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue"
> & {
  /** What is measured. */
  label: React.ReactNode
  /** How much of it is there. Without it, all `parts` together. */
  value?: number
  max?: number
  /** What it is made of, the largest first. Up to five, each with its name below the bar. */
  parts?: readonly MeterPart[]
  /** How the value reads, such as "38 of 50 GB". Without it, a percentage. */
  text?: string
  /** You say what the value means: at 90% a disk is a problem, and a battery is fine. */
  tone?: MeterTone
  /** One quiet line below: what to do about it. */
  message?: React.ReactNode
  /** The language of the percentage. Without it, the one of the page. */
  locale?: string
}

/* From dark to light, so they can be told apart without a color */
const shades = [
  "bg-mystic-ink",
  "bg-mystic-ink/55",
  "bg-mystic-ink/32",
  "bg-mystic-ink/18",
  "bg-mystic-ink/10",
]

const tones: Record<MeterTone, string> = {
  neutral: "bg-mystic-ink",
  success: "bg-mystic-success",
  warning: "bg-mystic-warning",
  error: "bg-mystic-error",
}

/** How full something is. It does not run anywhere: for work that goes on there is Progress. */
function Meter({
  label,
  value: given,
  max = 100,
  parts,
  text: words,
  tone = "neutral",
  message,
  locale,
  className,
  ...props
}: MeterProps) {
  const language = useLanguage(locale)
  const value =
    given ?? parts?.reduce((sum, part) => sum + Math.max(part.value, 0), 0) ?? 0
  const share = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0
  const text =
    words ??
    new Intl.NumberFormat(language, {
      style: "percent",
      maximumFractionDigits: 0,
    }).format(share)
  // More than fits is drawn as full, and every part keeps its share of that
  const whole = Math.max(max, value)
  const fills = parts
    ? parts.slice(0, shades.length).map((part, index) => ({
        key: part.label,
        size: whole > 0 ? Math.max(part.value, 0) / whole : 0,
        color: shades[index],
      }))
    : [{ key: "value", size: share, color: tones[tone] }]

  return (
    <MeterPrimitive.Root
      data-slot="meter"
      value={Math.min(Math.max(value, 0), max)}
      max={max}
      getAriaValueText={() => text}
      className={cn("grid gap-2 text-start text-sm/5", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-4">
        <MeterPrimitive.Label className="min-w-0 text-pretty wrap-anywhere">
          {label}
        </MeterPrimitive.Label>
        <span
          aria-hidden="true"
          className={cn(
            "flex h-5 shrink-0 text-mystic-mute transition-colors duration-250",
            tone === "warning" && "text-mystic-warning",
            tone === "error" && "text-mystic-error",
            tone === "success" && "text-mystic-success"
          )}
        >
          <RollingNumber value={value}>{text}</RollingNumber>
        </span>
      </div>
      <MeterPrimitive.Track className="mystic-well flex h-2 gap-0.5 overflow-clip rounded-[4px] [--mystic-well:var(--mystic-track)] contrast-more:shadow-[inset_0_0_0_1px_var(--mystic-mute)] forced-colors:border">
        {fills.map(({ key, size, color }) => (
          <span
            key={key}
            // When one gets longer, it pushes those after it along
            style={{ width: `${size * 100}%` }}
            className={cn(
              "h-full shrink-0 rounded-[2px] first:rounded-s-[4px] last:rounded-e-[4px] [transition:width_var(--mystic-duration)_var(--mystic-ease),background-color_.28s_ease] motion-reduce:transition-none forced-colors:bg-[Highlight]",
              color
            )}
          />
        ))}
      </MeterPrimitive.Track>
      {parts ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]/5">
          {parts.slice(0, shades.length).map((part, index) => (
            <li key={part.label} className="flex items-center">
              <span
                aria-hidden="true"
                className={cn(
                  "me-2 size-2 shrink-0 rounded-[3px] forced-colors:hidden",
                  shades[index]
                )}
              />
              {part.label}
              {part.text ? (
                <bdi className="ms-1.5 text-mystic-mute tabular-nums">
                  {part.text}
                </bdi>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {message ? (
        <p className="text-[0.8125rem]/5 text-pretty text-mystic-mute">
          {message}
        </p>
      ) : null}
    </MeterPrimitive.Root>
  )
}

export { Meter, type MeterPart, type MeterProps, type MeterTone }
