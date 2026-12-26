"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, shake, springTo } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { HeartMark } from "@/components/mystic/marks"
import { RollingNumber } from "@/components/mystic/rolling-number"

type LikeButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "children" | "icon" | "status" | "variant" | "onClick" | "aria-pressed"
> & {
  liked?: boolean
  defaultLiked?: boolean
  /** May return a promise. If that fails, the like is taken back. */
  onLikedChange?: (liked: boolean) => void | Promise<unknown>
  /** How many others like it, without the person who looks at it. Without it there is only the heart. */
  count?: number
  /** What is liked, for screen readers. */
  label?: string
  variant?: "secondary" | "ghost"
  /** The language of the number. Without it, that of the page. */
  locale?: string
}

/** A small thank you. The heart fills, beats once and lets a little one go. */
function LikeButton({
  liked,
  defaultLiked = false,
  onLikedChange,
  count,
  label = "Like",
  variant = "secondary",
  size = "sm",
  locale,
  className,
  ...props
}: LikeButtonProps) {
  const language = useLanguage(locale)
  const [inner, setInner] = React.useState(defaultLiked)
  const current = liked ?? inner
  const heart = React.useRef<HTMLSpanElement>(null)
  const small = React.useRef<HTMLSpanElement>(null)

  function thank() {
    const [big, little] = [heart.current, small.current]
    if (!big || !little || prefersReducedMotion()) return
    springTo(big, { scale: [0.7, 1.14, 1] })
    little.getAnimations().forEach((animation) => animation.cancel())
    // Not straight up: a little to one side, and never quite the same way
    const side = Math.random() * 10 - 5
    little.animate(
      {
        translate: ["0 0", `${side}px -14px`, `${side * 0.4}px -28px`],
        scale: [0.3, 0.62, 0.5],
        rotate: ["0deg", `${side * 2.4}deg`, `${side * -1.4}deg`],
        opacity: [0, 1, 0],
      },
      { duration: 900, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)", delay: 60 }
    )
  }

  async function change() {
    const next = !current
    setInner(next)
    if (next) thank()
    try {
      await onLikedChange?.(next)
    } catch {
      setInner(!next)
      if (heart.current && !prefersReducedMotion()) shake(heart.current)
    }
  }

  const total = count === undefined ? undefined : count + (current ? 1 : 0)
  const words =
    total === undefined
      ? undefined
      : new Intl.NumberFormat(language, {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(total)

  return (
    <Button
      data-slot="like-button"
      variant={variant}
      size={size}
      aria-pressed={current}
      aria-label={words ? `${label}, ${words}` : label}
      onClick={change}
      icon={
        <span
          className={cn(
            "relative block transition-colors duration-250",
            current && "text-mystic-error"
          )}
        >
          <span ref={heart} className="block">
            <HeartMark full={current} />
          </span>
          <span
            ref={small}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 text-mystic-error opacity-0"
          >
            <HeartMark full />
          </span>
        </span>
      }
      className={className}
      {...props}
    >
      {words && total !== undefined ? (
        <RollingNumber value={total}>{words}</RollingNumber>
      ) : undefined}
    </Button>
  )
}

export { LikeButton, type LikeButtonProps }
