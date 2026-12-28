"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { FieldMessage, useFormReset } from "@/components/mystic/field"

type SliderRange = [from: number, to: number]

// A literal such as 25 becomes a number again
type Settled<Value> = Value extends number ? number : SliderRange

type SliderProps<Value extends number | SliderRange> = {
  /** What is being set. */
  label: React.ReactNode
  /** A pair, such as [200, 800], makes it a range with two thumbs. */
  value?: Value
  defaultValue?: Value
  /** Called for every step on the way. */
  onValueChange?: (value: Settled<Value>) => void
  /** Called once, when it is let go. Save here. */
  onValueCommitted?: (value: Settled<Value>) => void
  min?: number
  max?: number
  step?: number
  /** Where the fill begins, for a value that goes to both sides: 0 between -100 and 100. Not for a range. */
  origin?: number
  /** How the value reads: options for a number, or your own words. */
  format?: Intl.NumberFormatOptions | ((value: number) => string)
  /** The language of the numbers. Without it, the one of the page. */
  locale?: string
  /** One line below: help, or what the value means. Makes its own room. */
  message?: React.ReactNode
  /** The names of the two thumbs of a range, for screen readers. */
  thumbLabels?: [from: string, to: string]
  name?: string
  id?: string
  disabled?: boolean
  /** Applies to the whole row, for example its width. */
  className?: string
}

function Slider<Value extends number | SliderRange = number>({
  label,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  origin,
  format,
  locale: givenLocale,
  message,
  thumbLabels = ["From", "To"],
  name,
  id,
  disabled,
  className,
}: SliderProps<Value>) {
  const locale = useLanguage(givenLocale)
  const root = React.useRef<HTMLDivElement>(null)
  const start = (defaultValue ?? min) as Settled<Value>
  const [inner, setInner] = React.useState(start)
  useFormReset(root, () => setInner(start))
  const current = value ?? inner
  const range = Array.isArray(current)
  const words = typeof format === "function" ? format : undefined
  const middle =
    origin === undefined || range ? undefined : (origin - min) / (max - min)
  const sharesOf = (values: number | readonly number[]) =>
    [values].flat().map((one) => (max > min ? (one - min) / (max - min) : 0))
  const {
    track,
    start: spots,
    hold,
    drag,
    change,
    release,
  } = useSpots(sharesOf(current), max > min ? step / (max - min) : 1)

  return (
    <Field.Root
      ref={root}
      data-slot="slider"
      name={name}
      disabled={disabled}
      className={cn("text-start", className)}
    >
      <SliderPrimitive.Root
        id={id}
        value={current}
        onValueChange={(next) => {
          change(sharesOf(next as Settled<Value>))
          setInner(next as Settled<Value>)
          onValueChange?.(next as Settled<Value>)
        }}
        onValueCommitted={(next) => onValueCommitted?.(next as Settled<Value>)}
        min={min}
        max={max}
        step={step}
        largeStep={Math.max(step, Math.round((max - min) / 10 / step) * step)}
        format={words ? undefined : (format as Intl.NumberFormatOptions)}
        locale={locale}
        className="pt-(--mystic-pad-row) transition-opacity duration-250 data-disabled:opacity-42"
      >
        <div className="flex items-baseline justify-between gap-4 text-sm/5">
          <SliderPrimitive.Label className="min-w-0 text-pretty wrap-anywhere">
            {label}
          </SliderPrimitive.Label>
          <SliderPrimitive.Value className="shrink-0 text-mystic-mute tabular-nums">
            {(texts, values) =>
              values
                .map((one, index) => words?.(one) ?? texts[index])
                .join(" – ")
            }
          </SliderPrimitive.Value>
        </div>
        <SliderPrimitive.Control
          // In a drawer, a drag on it moves the slider and not the drawer
          data-base-ui-swipe-ignore=""
          onPointerDown={disabled ? undefined : hold}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
          // The middle of a thumb stops 10px before the end of the track, so the thumb stays on it
          className="flex h-[calc(2.25rem+var(--mystic-step))] cursor-pointer touch-none items-center px-2.5 select-none [-webkit-tap-highlight-color:transparent] in-data-disabled:cursor-not-allowed pointer-coarse:h-11"
        >
          <SliderPrimitive.Track
            ref={track}
            style={spots}
            className="relative h-2 w-full"
          >
            <span className="mystic-well absolute inset-x-[-0.625rem] inset-y-0 rounded-sm [--mystic-well:var(--mystic-track)] contrast-more:shadow-[inset_0_0_0_1.5px_var(--mystic-mute)] forced-colors:border" />
            {middle === undefined ? null : (
              <span
                className="absolute inset-y-0 -ms-px w-0.5 bg-mystic-ink/25"
                style={{ insetInlineStart: `${middle * 100}%` }}
              />
            )}
            <span
              data-slot="slider-fill"
              className="absolute inset-y-0 rounded-sm bg-mystic-ink forced-colors:bg-[Highlight]"
              style={
                range
                  ? {
                      insetInlineStart: `calc(${spot(0)} * 100%)`,
                      width: `calc((${spot(1)} - ${spot(0)}) * 100%)`,
                    }
                  : middle !== undefined
                    ? {
                        insetInlineStart: `calc(min(${spot(0)}, ${middle}) * 100%)`,
                        width: `calc(max(${spot(0)} - ${middle}, ${middle} - ${spot(0)}) * 100%)`,
                      }
                    : {
                        insetInlineStart: "-0.625rem",
                        width: `calc(${spot(0)} * 100% + 0.625rem)`,
                      }
              }
            />
            <Thumb
              label={range ? thumbLabels[0] : undefined}
              words={words}
              index={0}
            />
            {range ? (
              <Thumb label={thumbLabels[1]} words={words} index={1} />
            ) : null}
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
      <FieldMessage status="idle" className="px-0 pt-0 pb-1">
        {message}
      </FieldMessage>
    </Field.Root>
  )
}

type Spots = React.CSSProperties & Record<`--mystic-spot-${number}`, number>

/** Where a thumb is, from 0 to 1. The thumb and the end of the fill both read it, so they cannot drift apart. */
function spot(index: number) {
  return `clamp(0, var(--mystic-spot-${index}) + var(--mystic-lag-${index}), 1)`
}

/**
 * Keeps the spots. Under the finger a thumb is exactly where the finger is, also between two steps.
 * Everything else, such as a press further away, a key or letting go, is a jump: the spot is there at
 * once, and what is still missing on the screen is the lag, which goes to zero on the spring.
 */
function useSpots(shares: number[], step: number) {
  const track = React.useRef<HTMLDivElement>(null)
  // Only for the first paint. From then on the spots are written here, or a render would undo the drag
  const [start] = React.useState(
    () =>
      Object.fromEntries(
        shares.map((share, index) => [`--mystic-spot-${index}`, share])
      ) as Spots
  )
  const targets = React.useRef(shares)
  const lags = React.useRef<Animation[]>([])
  const wanted = React.useRef(shares)
  const held = React.useRef<{
    index: number
    offset: number
    share: number
    refused: boolean
  }>(null)

  function put(index: number, share: number, glides: boolean) {
    const element = track.current
    if (!element || targets.current[index] === share) return
    if (glides && !prefersReducedMotion()) {
      const style = getComputedStyle(element)
      const now =
        Number(style.getPropertyValue(`--mystic-spot-${index}`)) +
        Number(style.getPropertyValue(`--mystic-lag-${index}`))
      lags.current[index]?.cancel()
      lags.current[index] = springTo(element, {
        [`--mystic-lag-${index}`]: [now - share, 0],
      })
    }
    targets.current[index] = share
    element.style.setProperty(`--mystic-spot-${index}`, String(share))
  }

  /** Never further from the value than half a step, whatever the finger does. */
  function follow() {
    const hold = held.current
    if (!hold) return
    const value = wanted.current[hold.index]
    const share = Math.min(
      Math.max(hold.share, value - step / 2, 0),
      value + step / 2,
      1
    )
    put(hold.index, share, false)
    // One that is pushed along goes with it
    wanted.current.forEach((other, index) => {
      if (index !== hold.index)
        put(index, other === value ? share : other, other !== value)
    })
  }

  function shareAt(x: number) {
    const box = track.current!.getBoundingClientRect()
    const share = (x - box.left) / box.width
    return getComputedStyle(track.current!).direction === "rtl"
      ? 1 - share
      : share
  }

  const key = shares.join()
  React.useLayoutEffect(() => {
    const next = key.split(",").map(Number)
    if (held.current) {
      // The owner of the value may have its own limits
      held.current.refused =
        next[held.current.index] !== wanted.current[held.current.index]
    }
    wanted.current = next
    if (held.current) follow()
    else next.forEach((share, index) => put(index, share, true))
  })

  return {
    track,
    start,
    hold(event: React.PointerEvent) {
      if (event.button !== 0 || !track.current) return
      const middles = [
        ...track.current.querySelectorAll("[data-slot=slider-thumb]"),
      ].map((thumb) => {
        const box = thumb.getBoundingClientRect()
        return box.left + box.width / 2
      })
      const own = (event.target as Element).closest<HTMLElement>(
        "[data-slot=slider-thumb]"
      )
      const away = middles.map((middle) => Math.abs(event.clientX - middle))
      const index = own
        ? Number(own.dataset.index)
        : away.lastIndexOf(Math.min(...away))
      const offset = own ? middles[index] - event.clientX : 0
      const share = Math.min(Math.max(shareAt(event.clientX + offset), 0), 1)
      held.current = { index, offset, share, refused: false }
      if (!own) put(index, share, true)
    },
    drag(event: React.PointerEvent) {
      const hold = held.current
      if (!hold) return
      hold.share = Math.min(
        Math.max(shareAt(event.clientX + hold.offset), 0),
        1
      )
      follow()
    },
    change(next: number[]) {
      if (!held.current || held.current.refused) return
      wanted.current = next
      follow()
    },
    release() {
      if (!held.current) return
      held.current = null
      wanted.current.forEach((share, index) => put(index, share, true))
    },
  }
}

function Thumb({
  label,
  words,
  index,
}: {
  label: string | undefined
  words: ((value: number) => string) | undefined
  index: number
}) {
  return (
    <SliderPrimitive.Thumb
      data-slot="slider-thumb"
      index={index}
      style={{ insetInlineStart: `calc(${spot(index)} * 100%)` }}
      aria-label={label}
      // Without this, a range adds English words of its own to the value
      getAriaValueText={(text, value) => words?.(value) ?? text}
      className={cn(
        "mystic-knob size-5 rounded-(--mystic-radius-key) outline-0 outline-offset-2 outline-(--mystic-ring) transition-[scale] duration-(--mystic-duration) ease-mystic [--mystic-edge:var(--mystic-grip-edge)] [--mystic-knob:var(--mystic-grip)] has-focus-visible:outline-2 motion-reduce:transition-none",
        "active:scale-115 data-dragging:scale-115"
      )}
    />
  )
}

export { Slider, type SliderProps, type SliderRange }
