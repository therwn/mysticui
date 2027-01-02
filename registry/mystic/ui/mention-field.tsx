"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"
import { mentionPieces, mentionsIn } from "@/lib/mystic-mentions"
import {
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { fitOf, litPieces, wordsOf } from "@/lib/mystic-words"
import {
  optionHint,
  optionRow,
  type FieldOption,
} from "@/components/mystic/field-sheet"
import { fadeEdges, Highlight, ScrollBar } from "@/components/mystic/list"
import { GrowingSheet, useJoinedRef } from "@/components/mystic/popup"
import { Textarea, type TextareaProps } from "@/components/mystic/textarea"

type MentionOption = FieldOption & {
  /** An Avatar of the size `xs`, or an icon. */
  icon?: React.ReactNode
  /** With `tone="own"`: any color of CSS, such as that of a label. Without one, the name gets its own. */
  color?: string
}

/** Gray, the blue of the theme, or for each name a color of its own. */
type MentionTone = "neutral" | "accent" | "own"

type MentionFieldProps = Omit<
  TextareaProps,
  "behind" | "onValueChange" | "value" | "defaultValue"
> & {
  /** Who or what can be mentioned. The label stands in the text, so no two of them are the same. */
  options: readonly MentionOption[]
  /** Plain text. A mention is the sign and the label in it, such as "Thanks @Ada Lovelace". */
  value?: string
  defaultValue?: string
  /** `mentions` holds the `value` of everyone who is in the text, each once. */
  onValueChange?: (value: string, mentions: string[]) => void
  /** What has been typed after the sign. For options that come from a server: load them, and pass them as `options`. */
  onSearch?: (query: string) => void
  /** The sign that starts a mention. */
  trigger?: string
  /** The color of the names in the text. `own` gives each of them another one, always the same for the same name. */
  tone?: MentionTone
  /** Names the list for screen readers. */
  listLabel?: string
}

/** Where a mention is being written: the place of the sign, and what follows it up to the caret. */
type Writing = { at: number; query: string }

/** A Textarea that knows people. After an @ it shows who is meant, and marks the name in the text. */
function MentionField({
  options,
  value,
  defaultValue = "",
  onValueChange,
  onSearch,
  trigger = "@",
  tone = "neutral",
  listLabel = "People to mention",
  onKeyDown,
  onSelect,
  onScroll,
  onBlur,
  disabled,
  limit,
  className,
  ref,
  ...props
}: MentionFieldProps) {
  const id = React.useId()
  const [field, setField] = React.useState<HTMLTextAreaElement | null>(null)
  const joined = useJoinedRef<HTMLTextAreaElement>(setField, ref)
  const marks = React.useRef<HTMLDivElement>(null)
  const point = React.useRef<HTMLSpanElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const text = value ?? inner

  const [writing, setWriting] = React.useState<Writing | null>(null)
  /** The place of a sign that Escape was pressed on. It stays quiet until it is gone. */
  const [quiet, setQuiet] = React.useState<number | null>(null)
  const [at, setAt] = React.useState(0)
  const [scope, setScope] = React.useState<Scope>({})

  // Who has been mentioned stays known, also when the options are those of another search
  const [known, setKnown] = React.useState<readonly MentionOption[]>(options)
  const added = options.filter(
    (option) => !known.some((one) => one.value === option.value)
  )
  if (added.length) setKnown([...known, ...added])

  const query = writing?.query ?? ""
  const found = React.useMemo(() => {
    const words = wordsOf(query)
    const fits = options.map((option) => ({
      option,
      fit: words.length ? fitOf(words, option.label) : 1,
    }))
    return fits
      .filter(({ fit }) => fit > 0)
      .sort((a, b) => b.fit - a.fit)
      .map(({ option }) => option)
  }, [options, query])
  const open =
    writing !== null &&
    writing.at !== quiet &&
    found.length > 0 &&
    !disabled &&
    // The whole name is there already
    !(found.length === 1 && found[0].label === query.trimEnd())
  const active = Math.min(at, found.length - 1)

  // The rows stay while the list closes
  const [shown, setShown] = React.useState({ found, query })
  if (open && (shown.found !== found || shown.query !== query))
    setShown({ found, query })
  const [place, setPlace] = React.useState(0)
  if (open && writing.at !== place) setPlace(writing.at)

  const search = React.useEffectEvent((query: string) => onSearch?.(query))
  const asked = writing ? writing.query : null
  React.useEffect(() => {
    if (asked !== null) search(asked)
  }, [asked])

  /** Looks for a sign in front of the caret. */
  function read(element: HTMLTextAreaElement) {
    const { selectionStart: caret, selectionEnd, value } = element
    const before = value.slice(0, caret)
    const sign = before.lastIndexOf(trigger)
    const query = before.slice(sign + trigger.length)
    const next =
      caret === selectionEnd &&
      sign >= 0 &&
      // Not in the middle of a word, as in an address
      !/[\p{L}\p{N}]$/u.test(before.slice(0, sign)) &&
      // A name can have a few words, but a sentence is none
      !/^\s|\n|(\s\S*){4}/.test(query)
        ? { at: sign, query }
        : null
    if (!next || next.at !== quiet) setQuiet(null)
    if (next?.at === writing?.at && next?.query === writing?.query) return
    if (!writing || next?.at !== writing.at) setScope(scopeOf(element))
    if (next?.query !== writing?.query) setAt(0)
    setWriting(next)
  }

  function change(text: string) {
    setInner(text)
    onValueChange?.(text, mentionsIn(text, known, trigger))
  }

  /** Writes as if it had been typed, so that undo takes it back. */
  function write(from: number, to: number, words: string) {
    if (!field) return
    field.focus({ preventScroll: true })
    field.setSelectionRange(from, to)
    const typed = words
      ? document.execCommand("insertText", false, words)
      : document.execCommand("delete")
    if (typed) return
    field.setRangeText(words, from, to, "end")
    field.dispatchEvent(new Event("input", { bubbles: true }))
  }

  function choose(option: MentionOption) {
    if (!field || !writing || option.disabled) return
    const end = writing.at + trigger.length + writing.query.length
    const space = /^\s/.test(text.slice(end)) ? "" : " "
    write(writing.at, end, `${trigger}${option.label}${space}`)
    if (!space)
      field.setSelectionRange(
        field.selectionStart + 1,
        field.selectionStart + 1
      )
    // What follows the name does not ask for another one
    setQuiet(writing.at)
    setWriting(null)
  }

  function press(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    const { key, currentTarget: element } = event
    if (open) {
      const step = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0
      if (step) {
        event.preventDefault()
        let next = active
        do next = (next + step + found.length) % found.length
        while (found[next].disabled && next !== active)
        return setAt(next)
      }
      if ((key === "Enter" || key === "Tab") && !event.shiftKey) {
        event.preventDefault()
        return choose(found[active])
      }
      if (key === "Escape") {
        // Only the list closes, not the dialog around the field
        event.preventDefault()
        event.stopPropagation()
        return setQuiet(writing.at)
      }
    }
    const { selectionStart: caret, selectionEnd } = element
    if (key !== "Backspace" || caret !== selectionEnd) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    // A name goes as a whole, as it has come
    let end = 0
    for (const piece of mentionPieces(text, known, trigger)) {
      end += piece.text.length
      if (end !== caret || !piece.option) continue
      event.preventDefault()
      return write(caret - piece.text.length, caret, "")
    }
  }

  const follow = () => {
    if (marks.current && field) marks.current.scrollTop = field.scrollTop
  }
  // What is typed on the last line scrolls the field, and the marks go along
  React.useLayoutEffect(follow)

  /** A field can only have one color of text. With several, the words below it are the ones that are seen. */
  const colored = tone !== "neutral"

  return (
    <>
      <Textarea
        {...props}
        ref={joined}
        className={cn(
          // Not -webkit-text-fill-color: words with a mistake in them would be drawn on top all the same
          colored && "[&_textarea]:text-transparent!",
          className
        )}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        limit={limit}
        onValueChange={change}
        aria-autocomplete="list"
        aria-controls={open ? `${id}-list` : undefined}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onKeyDown={press}
        onSelect={(event) => {
          onSelect?.(event)
          read(event.currentTarget)
        }}
        onScroll={(event) => {
          onScroll?.(event)
          follow()
        }}
        onBlur={(event) => {
          onBlur?.(event)
          setWriting(null)
        }}
        behind={
          <div
            ref={marks}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 top-[calc(1.125rem+var(--mystic-half))] bottom-0 overflow-hidden px-(--mystic-pad) pt-1 break-words whitespace-pre-wrap select-none group-data-status/field:pe-[calc(2.625rem+var(--mystic-half))]",
              !colored && "text-transparent",
              // It goes out at the same places as the words of the field
              limit === undefined
                ? "pb-[calc(0.875rem+var(--mystic-half))] [mask-image:linear-gradient(transparent,#000_8px)]"
                : "pb-8 [mask-image:linear-gradient(transparent,#000_8px,#000_calc(100%-32px),transparent_calc(100%-24px))]"
            )}
          >
            <Marks
              text={text}
              known={known}
              trigger={trigger}
              tone={tone}
              place={place}
              pointRef={point}
            />
            &#8203;
          </div>
        }
      />
      <PopoverPrimitive.Root
        open={open}
        onOpenChange={(next, details) => {
          // Pressing into the text moves the caret, and that says whether it stays
          if (!next && details.reason === "outside-press") return
          if (!next && writing) setQuiet(writing.at)
        }}
      >
        <PopoverPrimitive.Portal
          data-surface={scope.surface}
          data-density={scope.density}
          data-icons={scope.icons}
          className={cn("absolute inset-x-0 top-0 z-50", scope.theme)}
        >
          <PopoverPrimitive.Positioner
            anchor={point}
            align="start"
            sideOffset={8}
            alignOffset={-12}
            collisionPadding={8}
            className="z-50 outline-none"
          >
            <PopoverPrimitive.Popup
              data-slot="mention-list"
              role="presentation"
              initialFocus={false}
              finalFocus={false}
              className="relative w-64 max-w-(--available-width) origin-(--transform-origin) text-mystic-ink outline-none"
            >
              <GrowingSheet
                open={open}
                trigger={null}
                atPoint
                rows="[role=option]"
                className="rounded-(--mystic-radius-control)"
              >
                <Rows
                  id={id}
                  label={listLabel}
                  found={shown.found}
                  query={shown.query}
                  active={active}
                  onAim={setAt}
                  onPick={choose}
                />
              </GrowingSheet>
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </>
  )
}

/** The same text once more, seen by nobody, with a patch below every name. It draws itself along the name. */
function Marks({
  text,
  known,
  trigger,
  tone,
  place,
  pointRef,
}: {
  text: string
  known: readonly MentionOption[]
  trigger: string
  tone: MentionTone
  /** The sign that the list belongs to. */
  place: number
  pointRef: React.RefObject<HTMLSpanElement | null>
}) {
  const pieces = mentionPieces(text, known, trigger)
  const starts = pieces.map((_, index) =>
    pieces.slice(0, index).reduce((sum, piece) => sum + piece.text.length, 0)
  )
  const counts = new Map<string, number>()
  return pieces.map((piece, index) => {
    const here = place - starts[index]
    const point = here >= 0 && here < piece.text.length
    const words = point ? (
      <>
        {piece.text.slice(0, here)}
        <span ref={pointRef}>{piece.text.slice(here, here + 1)}</span>
        {piece.text.slice(here + 1)}
      </>
    ) : (
      piece.text
    )
    if (!piece.option)
      return <React.Fragment key={index}>{words}</React.Fragment>
    // The second Ada stays the second Ada, wherever the text around her goes
    const count = counts.get(piece.option.value) ?? 0
    counts.set(piece.option.value, count + 1)
    return (
      <span
        key={`${piece.option.value}-${count}`}
        {...markOf(piece.option, tone)}
        className="mystic-mention transition-[background-size,color] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none rtl:bg-right starting:bg-[length:0%_100%]"
      >
        {words}
      </span>
    )
  })
}

/** Far enough from each other to be told apart, and none of them the red of an error. */
const hues = [258, 155, 335, 55, 195, 300]

function markOf(option: MentionOption, tone: MentionTone) {
  const sum = [...option.label].reduce(
    (sum, sign) => (sum * 55 + sign.codePointAt(0)!) % 9973,
    7
  )
  const color = option.color ?? `oklch(0.62 0.15 ${hues[sum % hues.length]})`
  return {
    "data-slot": "mention",
    "data-tone": tone,
    style:
      tone === "own"
        ? ({ "--mention": color } as React.CSSProperties)
        : undefined,
  }
}

/** The same text where it is only read, with the same marks. */
function MentionText({
  children,
  options,
  trigger = "@",
  tone = "neutral",
  className,
  ...props
}: Omit<React.ComponentProps<"p">, "children"> & {
  children: string
  options: readonly MentionOption[]
  trigger?: string
  tone?: MentionTone
}) {
  return (
    <p
      data-slot="mention-text"
      className={cn("break-words whitespace-pre-wrap", className)}
      {...props}
    >
      {mentionPieces(children, options, trigger).map((piece, index) =>
        piece.option ? (
          <span
            key={index}
            {...markOf(piece.option, tone)}
            // In a text from right to left, the @ stays in front of a Latin name
            dir="auto"
            className="mystic-mention"
          >
            {piece.text}
          </span>
        ) : (
          piece.text
        )
      )}
    </p>
  )
}

function Rows({
  id,
  label,
  found,
  query,
  active,
  onAim,
  onPick,
}: {
  id: string
  label: string
  found: readonly MentionOption[]
  query: string
  active: number
  onAim: (index: number) => void
  onPick: (option: MentionOption) => void
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const list = React.useRef<HTMLDivElement>(null)
  const height = React.useRef(0)
  const words = wordsOf(query)

  // Fewer rows close the sheet on the spring
  React.useLayoutEffect(() => {
    const [element, rows] = [box.current, list.current]
    if (!element || !rows) return
    fadeEdges(rows)
    const moving = element
      .getAnimations()
      .find((animation) => animation.id === "fit")
    const from = moving ? element.offsetHeight : height.current
    const speed = speedOf(moving)
    moving?.cancel()
    const to = element.offsetHeight
    height.current = to
    if (!from || Math.abs(from - to) < 1 || prefersReducedMotion()) return
    springOn(
      springTo(element, { height: [`${from}px`, `${to}px`] }, { id: "fit" }),
      speed
    )
  }, [found])

  React.useEffect(() => {
    list.current
      ?.querySelector("[data-highlighted]")
      ?.scrollIntoView({ block: "nearest" })
  }, [active])

  return (
    <div ref={box} className="relative overflow-clip">
      <div
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        // The keyboard stays in the text
        onPointerDown={(event) => event.preventDefault()}
        onMouseDown={(event) => event.preventDefault()}
        onScroll={(event) => fadeEdges(event.currentTarget)}
        className="relative max-h-[min(15rem,var(--available-height,100vh))] scroll-py-1 overflow-y-auto overscroll-contain p-1 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] data-bar:pe-3"
      >
        <Highlight item={`${found[active]?.value} ${found.length}`} />
        {found.map((option, index) => (
          <div
            key={option.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === active}
            aria-disabled={option.disabled || undefined}
            data-disabled={option.disabled ? "" : undefined}
            data-highlighted={index === active ? "" : undefined}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse" && !option.disabled)
                onAim(index)
            }}
            onClick={() => onPick(option)}
            className={cn(optionRow(option), "flex gap-x-3")}
          >
            {option.icon ? (
              <span className="flex shrink-0">{option.icon}</span>
            ) : null}
            <span className="grid min-w-0 flex-1">
              <span className="truncate">
                {litPieces(words, option.label).map((piece, index) => (
                  <span
                    key={index}
                    className={piece.lit ? "font-medium" : undefined}
                  >
                    {piece.text}
                  </span>
                ))}
              </span>
              {option.description ? (
                <span className={cn(optionHint, "truncate")}>
                  {option.description}
                </span>
              ) : null}
            </span>
          </div>
        ))}
      </div>
      <ScrollBar />
    </div>
  )
}

export {
  MentionField,
  MentionText,
  type MentionFieldProps,
  type MentionOption,
  type MentionTone,
}
