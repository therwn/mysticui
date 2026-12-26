"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { RollingNumber } from "@/components/mystic/rolling-number"

type LiveNumberProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  /** How it reads: options for a number, or your own words, such as `(n) => `${n} online``. */
  format?: Intl.NumberFormatOptions | ((value: number) => string)
  /** The language of the number. Without it, the one of the page. */
  locale?: string
  /** Reads every change out loud. Only for a number that changes now and then, and that people wait for. */
  announce?: boolean
}

/** A number that changes while someone looks at it. Digits roll to the new value, and what stands beside it makes room. */
function LiveNumber({
  value,
  format,
  locale,
  announce,
  className,
  ...props
}: LiveNumberProps) {
  const language = useLanguage(locale)
  const text =
    typeof format === "function"
      ? format(value)
      : new Intl.NumberFormat(language, format).format(value)

  return (
    <span
      data-slot="live-number"
      className={cn("relative inline-flex tabular-nums", className)}
      {...props}
    >
      {/* Digit by digit it would be read as single numbers */}
      <span role={announce ? "status" : undefined} className="sr-only">
        {text}
      </span>
      <span aria-hidden="true" className="inline-flex">
        <RollingNumber value={value}>{text}</RollingNumber>
      </span>
    </span>
  )
}

export { LiveNumber, type LiveNumberProps }
