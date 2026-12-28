"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  contrastOf,
  hexOf,
  partsOf,
  readableOn,
  readColor,
  shadeFrom,
  shadeOf,
  tonesOf,
  writeColor,
  type ColorFormat,
  type ColorPart,
  type Shade,
} from "@/lib/mystic-colors"
import { prefersReducedMotion, shake, springTo } from "@/lib/mystic-motion"
import { useTyping } from "@/lib/mystic-typing"
import { Button } from "@/components/mystic/button"
import { CopyButton } from "@/components/mystic/copy-button"
import { PipetteIcon } from "@/components/mystic/icons"
import { RollingNumber } from "@/components/mystic/rolling-number"
import { ToggleGroup } from "@/components/mystic/toggle-group"

type ColorSwatch = { value: string; label: string }

type ColorToolsProps = {
  /** Colors that are one press away, such as those of the brand. The label is read out. */
  swatches?: readonly ColorSwatch[]
  /** Adds a track that makes the color see-through. */
  opacity?: boolean
  /** How the numbers of `detailed` are written at first. The value stays a hex text. */
  format?: ColorFormat
  /** What the color lies on, such as "#ffffff". Says whether a text in it can be read there, and helps if not. */
  contrastWith?: string
  /** Keeps the last seven colors in this browser, and shows them. */
  recents?: boolean
  /** `basic` has the shades and the swatches. `detailed` adds the numbers, the tones, a copy button and the way back. */
  variant?: "basic" | "detailed"
  /** Words and names, for another language. */
  texts?: Partial<typeof english>
}

type ColorPanelProps = ColorToolsProps & {
  /** Names it for screen readers, such as "Color of the frame". */
  label: string
  /** "#3b82f6", in small letters. With `opacity` also "#3b82f680". Null while nothing is chosen. */
  value?: string | null
  defaultValue?: string | null
  /** Called all the way while something is dragged. */
  onValueChange?: (value: string) => void
  /** Called once, when it is let go or typed. Save here. */
  onValueCommitted?: (value: string) => void
  className?: string
}

const english = {
  shade: "Shade",
  shadeText: (strength: number, light: number) =>
    `Saturation ${strength}%, brightness ${light}%`,
  hue: "Hue",
  opacity: "Opacity",
  swatches: "Suggested colors",
  recents: "Last used",
  pick: "Pick a color from the screen",
  before: (color: string) => `Back to ${color}`,
  format: "Format",
  copy: "Copy the color",
  tones: "Tones, from light to dark",
  /** The numbers of rgb, hsl and oklch, by their letter. */
  parts: {
    R: "Red",
    G: "Green",
    B: "Blue",
    H: "Hue",
    S: "Saturation",
    L: "Lightness",
    C: "Chroma",
    A: "Opacity",
  } as Record<string, string>,
  readable: "Easy to read",
  large: "Only for large text",
  unreadable: "Hard to read",
  fix: "Fix",
}

/** Where it starts while nothing has been chosen. */
const firstColor = "#3b82f6"

/** The color itself: what is given or remembered, and the place on the shades that belongs to it. */
function useColor({
  value,
  defaultValue = null,
  opacity,
  onValueChange,
  onValueCommitted,
}: Pick<
  ColorPanelProps,
  "value" | "defaultValue" | "opacity" | "onValueChange" | "onValueCommitted"
>) {
  const [inner, setInner] = React.useState(defaultValue)
  const given = value === undefined ? inner : value
  const current = React.useMemo(() => {
    const read = given === null ? null : readColor(given)
    return opacity ? read : (read?.slice(0, 7) ?? null)
  }, [given, opacity])

  // Black has no strength and gray has no hue, so what was set on the way there is remembered
  const [shade, setShade] = React.useState(() => shadeOf(current ?? firstColor))
  if (current && hexOf(shade) !== current) setShade(shadeOf(current, shade.h))
  // What has been told, but not yet as the last word
  const open = React.useRef<string>(null)

  function change(next: Shade) {
    setShade(next)
    const hex = hexOf(next)
    if (hex === current && (open.current ?? hex) === hex) return
    open.current = hex
    setInner(hex)
    onValueChange?.(hex)
  }

  function commit() {
    if (open.current) onValueCommitted?.(open.current)
    open.current = null
  }

  /** Someone chose exactly this one. */
  function take(hex: string) {
    change(shadeOf(opacity ? hex : hex.slice(0, 7), shade.h))
    commit()
  }

  return {
    current,
    shade,
    change,
    commit,
    take,
    reset: () => setInner(defaultValue),
  }
}

/** The tools of ColorPicker without the field, for the side of an editor. */
function ColorPanel({
  label,
  value,
  defaultValue,
  onValueChange,
  onValueCommitted,
  className,
  format = "hex",
  ...tools
}: ColorPanelProps) {
  const color = useColor({
    value,
    defaultValue,
    opacity: tools.opacity,
    onValueChange,
    onValueCommitted,
  })
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="color-panel"
      className={cn("w-full min-w-60 text-start", className)}
    >
      <ColorTools {...tools} format={format} color={color} />
    </div>
  )
}

/** Everything that changes the color. ColorPicker shows it in its sheet, and ColorPanel on the page. */
function ColorTools({
  color: { current, shade, change, commit, take },
  swatches = [],
  opacity = false,
  format: firstFormat = "rgb",
  contrastWith,
  recents = false,
  variant = "basic",
  texts,
}: ColorToolsProps & { color: ReturnType<typeof useColor> }) {
  const words = { ...english, ...texts }
  const detailed = variant === "detailed"
  const [format, setFormat] = React.useState(firstFormat)
  const [before] = React.useState(current)
  const used = useRecents(recents, before, current)
  const canPick = React.useSyncExternalStore(
    () => () => {},
    () => "EyeDropper" in window,
    () => false
  )
  const pure = `hsl(${shade.h} 100% 50%)`
  const solid = hexOf({ ...shade, a: 1 })
  const ground = contrastWith ? readColor(contrastWith) : null

  async function pick() {
    try {
      const Dropper = (window as unknown as DropperWindow).EyeDropper
      const { sRGBHex } = await new Dropper().open()
      const hex = readColor(sRGBHex)
      if (hex) take(hex)
    } catch {
      // Escape
    }
  }

  const rowOf = (label: string, row: readonly ColorSwatch[]) =>
    row.length ? (
      <Swatches
        label={label}
        swatches={row}
        chosen={row.findIndex((one) => readColor(one.value) === current)}
        onPick={(hex) => {
          const read = readColor(hex)
          if (read) take(read)
        }}
      />
    ) : null

  return (
    <>
      <div data-slot="color-picker-item">
        <Ground
          label={words.shade}
          x={shade.s}
          y={1 - shade.v}
          color={solid}
          valueText={words.shadeText(
            Math.round(shade.s * 100),
            Math.round(shade.v * 100)
          )}
          onMove={(s, y) => change({ ...shade, s, v: 1 - y })}
          onDone={commit}
          className="h-40"
          ground={{
            backgroundImage: `linear-gradient(to top, #000 .625rem, transparent calc(100% - .625rem)), linear-gradient(to right, #fff .625rem, transparent calc(100% - .625rem))`,
            backgroundColor: pure,
          }}
        />
      </div>
      <div
        data-slot="color-picker-item"
        className="mt-2 flex items-center gap-2"
      >
        {canPick ? (
          <button
            type="button"
            aria-label={words.pick}
            onClick={pick}
            className="relative grid size-(--mystic-height-small) shrink-0 cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:inset-[calc(var(--mystic-half)-.375rem)]"
          >
            <PipetteIcon />
          </button>
        ) : null}
        <div className="grid min-w-0 flex-1 gap-2">
          <Ground
            label={words.hue}
            x={shade.h / 360}
            color={pure}
            valueText={`${Math.round(shade.h)}°`}
            steps={360}
            // The two ends of the track are the same red
            onMove={(x) => change({ ...shade, h: Math.min(x * 360, 359.9) })}
            onDone={commit}
            ground={rainbow}
          />
          {opacity ? (
            <Ground
              label={words.opacity}
              x={shade.a}
              color={hexOf(shade)}
              valueText={`${Math.round(shade.a * 100)}%`}
              onMove={(a) => change({ ...shade, a })}
              onDone={commit}
              clear
              ground={{
                backgroundImage: `linear-gradient(to right, transparent .625rem, ${solid} calc(100% - .625rem))`,
              }}
            />
          ) : null}
        </div>
        {!detailed || !before ? null : (
          <Before
            label={words.before(before)}
            before={before}
            now={hexOf(shade)}
            onBack={() => take(before)}
          />
        )}
      </div>
      {!detailed ? null : (
        <>
          <div data-slot="color-picker-item" className="mt-2">
            <ToggleGroup
              fullWidth
              label={words.format}
              options={formats}
              value={format}
              onValueChange={setFormat}
            />
          </div>
          <div
            data-slot="color-picker-item"
            className="mt-2 flex items-center gap-2"
          >
            <div
              dir="ltr"
              className="mystic-well flex h-(--mystic-height-button) min-w-0 flex-1 rounded-(--mystic-radius-button) p-1"
            >
              {format === "hex" ? (
                <Code label="Hex" value={hexOf(shade)} onTake={take} />
              ) : (
                <Numbers
                  key={format}
                  format={format}
                  shade={shade}
                  opacity={opacity}
                  names={words.parts}
                  onChange={change}
                  onDone={commit}
                />
              )}
            </div>
            <CopyButton
              text={() => writeColor(shade, format)}
              label={words.copy}
            />
          </div>
          <Tones
            label={words.tones}
            color={solid}
            onPick={(hex) => {
              change({ ...shadeOf(hex, shade.h), a: shade.a })
              commit()
            }}
          />
        </>
      )}
      {ground ? (
        <Contrast
          color={hexOf(shade)}
          ground={ground}
          words={words}
          onFix={() => {
            change(shadeOf(readableOn(solid, ground), shade.h))
            commit()
          }}
        />
      ) : null}
      {rowOf(words.swatches, swatches)}
      {rowOf(words.recents, used)}
    </>
  )
}

const formats = [
  { value: "hex", label: "HEX" },
  { value: "rgb", label: "RGB" },
  { value: "hsl", label: "HSL" },
  { value: "oklch", label: "OKLCH" },
] as const

/* The last colors of this browser, the newest first. Read once, and told to everyone who shows them */
const place = "mystic-colors"
const none: readonly string[] = []
let kept: readonly string[] | undefined

function readRecents() {
  if (kept) return kept
  try {
    const read: unknown = JSON.parse(localStorage.getItem(place) ?? "[]")
    kept = Array.isArray(read)
      ? read.filter((one) => typeof one === "string" && readColor(one) === one)
      : none
  } catch {
    // Storage that is turned off
    kept = none
  }
  return kept
}

/** A color is added when the tools go away, so nothing moves while they are open. */
function useRecents(on: boolean, before: string | null, now: string | null) {
  const [shown] = React.useState(() =>
    on && typeof window !== "undefined" ? readRecents() : none
  )
  const leave = React.useEffectEvent(() => {
    if (!on || !now || now === before) return
    kept = [now, ...readRecents().filter((one) => one !== now)].slice(0, 7)
    try {
      localStorage.setItem(place, JSON.stringify(kept))
    } catch {
      // It is still known until the page is left
    }
  })
  React.useEffect(() => () => leave(), [])
  return shown.map((value) => ({ value, label: value }))
}

/** What it was when the tools opened, beside what it is now. A press goes back. */
function Before({
  label,
  before,
  now,
  onBack,
}: {
  label: string
  before: string
  now: string
  onBack: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={before === now || undefined}
      onClick={() => {
        if (before !== now) onBack()
      }}
      className="mystic-spectrum relative flex size-(--mystic-height-small) shrink-0 cursor-pointer rounded-(--mystic-radius-small) outline-0 outline-offset-2 outline-(--mystic-ring) transition-[scale] duration-(--mystic-duration-fast) ease-mystic [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 active:not-aria-disabled:scale-92 aria-disabled:cursor-default motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:inset-[calc(var(--mystic-half)-.375rem)]"
    >
      {[before, now].map((color, index) => (
        <span
          key={index}
          style={{ "--mystic-swatch": color } as React.CSSProperties}
          className="mystic-swatch h-full flex-1 shadow-none! first:rounded-s-[inherit] last:rounded-e-[inherit]"
        />
      ))}
    </button>
  )
}

/** Around the input. On touch it takes the press above and below it too. */
const cell =
  "relative flex-1 pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:inset-y-[calc(var(--mystic-half)-.375rem)]"

const cellInput =
  "absolute inset-0 size-full rounded-(--mystic-radius-small) bg-transparent text-[0.8125rem]/4 tabular-nums caret-mystic-ink outline-0 outline-(--mystic-ring) selection:bg-mystic-ink/15 focus-visible:outline-[1.5px] pointer-coarse:text-base/4"

/** The hex text, for the tools without a field above them. */
function Code({
  label,
  value,
  onTake,
}: {
  label: string
  value: string
  onTake: (hex: string) => void
}) {
  const field = React.useRef<HTMLInputElement>(null)
  useTyping(field, true)
  const [draft, setDraft] = React.useState<string | null>(null)
  const settle = () => {
    const hex = draft && readColor(draft)
    if (hex && hex !== value) onTake(hex)
    setDraft(null)
    return Boolean(hex) || !draft
  }
  return (
    <label className={cell}>
      <input
        ref={field}
        aria-label={label}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        value={draft ?? value.toUpperCase()}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          const text = event.target.value
          setDraft(text)
          if (/^#?([\da-f]{6}|[\da-f]{8})$/i.test(text.trim()))
            onTake(readColor(text)!)
        }}
        onBlur={settle}
        onKeyDown={(event) => {
          if (event.key === "Escape" && draft !== null) {
            event.stopPropagation()
            setDraft(null)
          }
          if (event.key !== "Enter") return
          event.preventDefault()
          if (!settle() && !prefersReducedMotion()) shake(event.currentTarget)
        }}
        className={cn(
          cellInput,
          "px-2 font-mono [font-variant-ligatures:none] [font-kerning:none]"
        )}
      />
    </label>
  )
}

/** One field for each number of the color, and one behind the other they are the code. */
function Numbers({
  format,
  shade,
  opacity,
  names,
  onChange,
  onDone,
}: {
  format: Exclude<ColorFormat, "hex">
  shade: Shade
  opacity: boolean
  names: Record<string, string>
  onChange: (shade: Shade) => void
  onDone: () => void
}) {
  // White has no saturation left. As long as someone is at the numbers, those that were set stay
  const [set, setSet] = React.useState<{ hex: string; numbers: number[] }>()
  const parts = partsOf(shade, format, opacity)
  const numbers =
    set?.hex === hexOf(shade) ? set.numbers : parts.map(({ value }) => value)

  return parts.map((part, index) => (
    <NumberCell
      key={part.sign}
      label={names[part.sign] ?? part.sign}
      part={{ ...part, value: numbers[index] }}
      onChange={(value) => {
        const next = numbers.map((old, at) => (at === index ? value : old))
        const color = shadeFrom(next, format, shade)
        setSet({ hex: hexOf(color), numbers: next })
        onChange(color)
      }}
      onDone={() => {
        setSet(undefined)
        onDone()
      }}
    />
  ))
}

/** Typed, stepped with the arrow keys, or pulled at its letter. */
function NumberCell({
  label,
  part: { sign, value, max, digits },
  onChange,
  onDone,
}: {
  label: string
  part: ColorPart
  onChange: (value: number) => void
  onDone: () => void
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const pulled = React.useRef<{ x: number; value: number }>(null)
  const text = value.toFixed(digits)
  const step = digits === 3 ? 0.005 : 1
  const move = (to: number) => {
    const next = Number(Math.min(Math.max(to, 0), max).toFixed(digits))
    if (next !== value) onChange(next)
  }

  return (
    <label className={cn("group/cell min-w-0", cell)}>
      <input
        role="spinbutton"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        inputMode="decimal"
        autoComplete="off"
        value={draft ?? text}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          setDraft(event.target.value)
          const typed = event.target.value.trim().replace(",", ".")
          if (/^\d*\.?\d+$/.test(typed)) move(Number(typed))
        }}
        onBlur={() => {
          setDraft(null)
          onDone()
        }}
        onKeyDown={(event) => {
          const { key } = event
          if (key === "Escape" && draft !== null) {
            event.stopPropagation()
            setDraft(null)
          } else if (key === "Enter") {
            event.preventDefault()
            setDraft(null)
            onDone()
          } else if (key === "ArrowUp" || key === "ArrowDown") {
            event.preventDefault()
            setDraft(null)
            const far = event.shiftKey ? 10 * step : step
            move(value + (key === "ArrowUp" ? far : -far))
          }
        }}
        className={cn(
          cellInput,
          "px-1.5 pt-3",
          // The digits that are seen roll. While someone types, it is the text itself
          draft === null && "text-transparent selection:text-transparent"
        )}
      />
      {draft === null ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute start-1.5 bottom-0.5 text-[0.8125rem]/4 pointer-coarse:text-base/4"
        >
          <RollingNumber value={value}>{text}</RollingNumber>
        </span>
      ) : null}
      <span
        aria-hidden="true"
        // It is there to be pulled, and does not lead into the field
        onClick={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (event.button) return
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
          pulled.current = { x: event.clientX, value }
        }}
        onPointerMove={(event) => {
          const from = pulled.current
          if (!from) return
          setDraft(null)
          const way = event.clientX - from.x
          move(from.value + way * (digits === 3 ? 0.002 : digits ? 0.5 : 1))
        }}
        onPointerUp={() => {
          if (pulled.current) onDone()
          pulled.current = null
        }}
        onPointerCancel={() => {
          pulled.current = null
        }}
        className="absolute inset-x-0 top-0 h-3.5 cursor-ew-resize touch-none px-1.5 pt-0.5 text-[0.625rem]/3 font-medium text-mystic-mute select-none"
      >
        {sign}
      </span>
    </label>
  )
}

/** The color from almost white to almost black. A dot slides to the one it is. */
function Tones({
  label,
  color,
  onPick,
}: {
  label: string
  color: string
  onPick: (hex: string) => void
}) {
  // They belong to the color that came from elsewhere. Going through them does not change them
  const [tones, setTones] = React.useState(() => tonesOf(color))
  if (!tones.includes(color)) setTones(tonesOf(color))
  const chosen = Math.max(tones.indexOf(color), 0)

  return (
    <div
      dir="ltr"
      role="group"
      aria-label={label}
      data-slot="color-picker-item"
      className="mystic-spectrum relative mt-2 flex h-7 rounded-(--mystic-radius-small) pointer-coarse:h-9"
      onKeyDown={(event) => {
        const to = {
          ArrowRight: chosen + 1,
          ArrowUp: chosen + 1,
          ArrowLeft: chosen - 1,
          ArrowDown: chosen - 1,
          Home: 0,
          End: tones.length - 1,
        }[event.key]
        if (to === undefined) return
        event.preventDefault()
        if (!tones[to]) return
        onPick(tones[to])
        event.currentTarget.querySelectorAll("button")[to].focus()
      }}
    >
      {tones.map((tone, index) => (
        <button
          key={index}
          type="button"
          tabIndex={index === chosen ? 0 : -1}
          aria-label={tone}
          aria-pressed={index === chosen}
          onClick={() => onPick(tone)}
          style={{ backgroundColor: tone }}
          className="min-w-0 flex-1 cursor-pointer outline-0 outline-offset-2 outline-(--mystic-ring) [-webkit-tap-highlight-color:transparent] first:rounded-s-[inherit] nth-last-2:rounded-e-[inherit] focus-visible:z-1 focus-visible:outline-2"
        />
      ))}
      <span
        aria-hidden="true"
        style={{
          width: `${100 / tones.length}%`,
          translate: `${chosen * 100}% 0`,
          color: chosen < 5 ? "#000" : "#fff",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-2 grid place-items-center transition-[translate,color] duration-(--mystic-duration-fast) ease-mystic motion-reduce:transition-none"
      >
        <span className="size-1.5 rounded-full bg-current" />
      </span>
    </div>
  )
}

/** Says whether a text in this color can be read on its ground. Four and a half to one is enough, for large letters three. */
function Contrast({
  color,
  ground,
  words,
  onFix,
}: {
  color: string
  ground: string
  words: typeof english
  onFix: () => void
}) {
  // Rounded down: 4.48 is not enough, and must not look like it
  const ratio = Math.floor(contrastOf(color, ground) * 10) / 10
  const enough = ratio >= 4.5
  return (
    <div data-slot="color-picker-item" className="mt-3 flex items-center gap-3">
      <span
        aria-hidden="true"
        style={{ "--mystic-swatch": ground, color } as React.CSSProperties}
        className="mystic-swatch grid size-9 shrink-0 place-items-center rounded-(--mystic-radius-small) text-sm/5 font-semibold"
      >
        Aa
      </span>
      <span className="grid min-w-0 flex-1">
        <span className="text-[0.8125rem]/5 font-medium">
          <RollingNumber
            value={ratio}
          >{`${ratio.toFixed(1)} : 1`}</RollingNumber>
        </span>
        <span className="truncate text-xs/4 text-mystic-mute">
          {enough
            ? words.readable
            : ratio >= 3
              ? words.large
              : words.unreadable}
        </span>
      </span>
      <Button
        size="sm"
        variant="secondary"
        disabled={enough}
        focusableWhenDisabled
        onClick={onFix}
      >
        {words.fix}
      </Button>
    </div>
  )
}

type DropperWindow = {
  EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> }
}

/**
 * Six steps from one color to the next, each on top of the longer ones. As a single gradient with
 * seven colors, Chrome took 300ms to prepare it, and stood still the first time the sheet opened.
 */
const rainbow: React.CSSProperties = {
  backgroundColor: "hsl(0 100% 50%)",
  backgroundImage: Array.from(
    { length: 6 },
    (_, step) =>
      `linear-gradient(to right, hsl(${step * 60} 100% 50%) calc(100% - (100% - .625rem) / ${step + 1}), hsl(${(step + 1) * 60} 100% 50%))`
  ).join(", "),
  backgroundSize: Array.from(
    { length: 6 },
    (_, step) => `calc(.625rem + (100% - 1.25rem) * ${step + 1} / 6) 100%`
  ).join(", "),
  backgroundRepeat: "no-repeat",
}

/** A ground of colors with a thumb on it, in one direction or in two. Under the finger the thumb is exactly where the finger is. */
function Ground({
  label,
  x,
  y,
  color,
  valueText,
  steps = 100,
  clear = false,
  ground,
  onMove,
  onDone,
  className,
}: {
  label: string
  /** From 0 to 1. */
  x: number
  y?: number
  color: string
  valueText: string
  steps?: number
  /** Something shines through, so it lies on squares. */
  clear?: boolean
  ground: React.CSSProperties
  onMove: (x: number, y: number) => void
  onDone: () => void
  className?: string
}) {
  const area = React.useRef<HTMLDivElement>(null)
  const thumb = React.useRef<HTMLDivElement>(null)
  const held = React.useRef<{ x: number; y: number; moved: boolean }>(null)
  const seen = React.useRef<{ left: number; top: number }>(null)
  const flat = y === undefined

  // A press further away, a key or a swatch: the thumb is there at once, and glides the rest of the way
  React.useLayoutEffect(() => {
    const element = thumb.current
    if (!element) return
    const { offsetLeft: left, offsetTop: top } = element
    const was = seen.current
    seen.current = { left, top }
    if (!was || held.current?.moved || prefersReducedMotion()) return
    if (was.left === left && was.top === top) return
    const [dx = 0, dy = 0] = getComputedStyle(element)
      .translate.split(" ")
      .map((part) => parseFloat(part) || 0)
    element.getAnimations().forEach((animation) => {
      if (animation.id === "glide") animation.cancel()
    })
    springTo(
      element,
      {
        translate: [
          `${was.left + dx - left}px ${was.top + dy - top}px`,
          "0px 0px",
        ],
      },
      { id: "glide" }
    )
  }, [x, y])

  function aim(event: React.PointerEvent, offset: { x: number; y: number }) {
    const box = area.current!.getBoundingClientRect()
    const share = (at: number, start: number, length: number) =>
      Math.min(Math.max((at - start) / length, 0), 1)
    onMove(
      share(event.clientX + offset.x, box.left, box.width),
      flat ? 0 : share(event.clientY + offset.y, box.top, box.height)
    )
  }

  return (
    <div
      dir="ltr"
      data-base-ui-swipe-ignore=""
      onPointerDown={(event) => {
        if (event.button) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const box = thumb.current!.getBoundingClientRect()
        const own = thumb.current!.contains(event.target as Node)
        const offset = {
          x: own ? box.left + box.width / 2 - event.clientX : 0,
          y: own ? box.top + box.height / 2 - event.clientY : 0,
        }
        held.current = { ...offset, moved: false }
        if (!own) aim(event, offset)
        thumb.current!.focus({ preventScroll: true })
        // The browser would take the keyboard away again
        event.preventDefault()
      }}
      onPointerMove={(event) => {
        const hold = held.current
        if (!hold) return
        hold.moved = true
        aim(event, hold)
      }}
      onPointerUp={() => {
        if (held.current) onDone()
        held.current = null
      }}
      onPointerCancel={() => {
        held.current = null
      }}
      className={cn(
        "relative cursor-pointer touch-none select-none [-webkit-tap-highlight-color:transparent]",
        flat &&
          "flex h-6 items-center pointer-coarse:h-9 pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-1",
        className
      )}
    >
      <div
        className={cn(
          "mystic-spectrum absolute inset-x-0",
          flat
            ? "h-3 rounded-sm"
            : "inset-y-0 rounded-(--mystic-radius-button)",
          clear && "mystic-squares"
        )}
      >
        <div className="size-full rounded-[inherit]" style={ground} />
      </div>
      {/* The middle of the thumb stops 10px before the end, so it stays on the ground */}
      <div
        ref={area}
        className={cn("absolute inset-x-2.5", flat ? "h-0" : "inset-y-2.5")}
      >
        <div
          ref={thumb}
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={steps}
          aria-valuenow={Math.round(x * steps)}
          aria-valuetext={valueText}
          data-slot="color-picker-thumb"
          onKeyDown={(event) => {
            const far = (event.shiftKey ? 10 : 1) / steps
            const kept = (at: number) => Math.min(Math.max(at, 0), 1)
            const next = {
              ArrowRight: [x + far, y ?? 0],
              ArrowLeft: [x - far, y ?? 0],
              ArrowUp: flat ? [x + far, 0] : [x, y - far],
              ArrowDown: flat ? [x - far, 0] : [x, y + far],
              Home: [0, y ?? 0],
              End: [1, y ?? 0],
            }[event.key]
            if (!next) return
            event.preventDefault()
            onMove(kept(next[0]), kept(next[1]))
          }}
          onKeyUp={(event) => {
            if (/^(Arrow|Home|End)/.test(event.key)) onDone()
          }}
          style={
            {
              left: `calc(${x * 100}% - .625rem)`,
              top: `calc(${(y ?? 0) * 100}% - .625rem)`,
              "--mystic-swatch": color,
            } as React.CSSProperties
          }
          className={cn(
            "mystic-spot absolute size-5 rounded-(--mystic-radius-key) outline-0 outline-offset-2 outline-(--mystic-ring) transition-[scale] duration-(--mystic-duration) ease-mystic focus-visible:outline-2 active:scale-115 motion-reduce:transition-none"
          )}
        />
      </div>
    </div>
  )
}

/** The ring slides from one to the next. */
function Swatches({
  label,
  swatches,
  chosen,
  onPick,
}: {
  label: string
  swatches: readonly { value: string; label: string }[]
  chosen: number
  onPick: (value: string) => void
}) {
  const row = React.useRef<HTMLDivElement>(null)
  const ring = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const [list, mark] = [row.current, ring.current]
    if (!list || !mark) return
    const place = (glides: boolean) => {
      const target = list.querySelectorAll("button")[chosen]
      if (target) {
        if (!glides || getComputedStyle(mark).opacity === "0")
          mark.style.transition = "opacity .18s"
        mark.style.translate = `${target.offsetLeft}px ${target.offsetTop}px`
        void mark.offsetWidth
        mark.style.transition = ""
      }
      mark.style.opacity = target ? "1" : "0"
    }
    place(true)
    const observer = new ResizeObserver(() => place(false))
    observer.observe(list)
    return () => observer.disconnect()
  }, [chosen])

  return (
    <div
      ref={row}
      data-slot="color-picker-item"
      role="group"
      aria-label={label}
      className="relative mt-3 flex flex-wrap gap-2 px-1 pb-1"
    >
      {swatches.map((one) => (
        <button
          key={one.value}
          type="button"
          aria-label={one.label}
          aria-pressed={swatches[chosen] === one}
          onClick={() => onPick(one.value)}
          style={{ "--mystic-swatch": one.value } as React.CSSProperties}
          className="mystic-swatch size-6 cursor-pointer rounded-(--mystic-radius-key) outline-0 outline-offset-2 outline-(--mystic-ring) transition-[scale] duration-(--mystic-duration-fast) ease-mystic [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 active:scale-90 motion-reduce:transition-none pointer-coarse:relative pointer-coarse:size-9 pointer-coarse:after:absolute pointer-coarse:after:-inset-1"
        />
      ))}
      <span
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none absolute -top-0.75 -left-0.75 size-7.5 rounded-[calc(var(--mystic-radius-key)+3px)] border-[1.5px] border-mystic-ink opacity-0 transition-[translate,opacity] duration-(--mystic-duration-fast) ease-mystic motion-reduce:transition-none pointer-coarse:size-10.5"
      />
    </div>
  )
}

export {
  ColorPanel,
  ColorTools,
  firstColor,
  useColor,
  type ColorPanelProps,
  type ColorSwatch,
  type ColorToolsProps,
}
