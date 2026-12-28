"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  mysticEmojis,
  withTone,
  type Emoji,
  type EmojiGroup,
} from "@/lib/mystic-emojis"
import { useTyping } from "@/lib/mystic-typing"
import { fitOf, wordsOf } from "@/lib/mystic-words"
import { Button } from "@/components/mystic/button"
import { SearchIcon, SmileIcon } from "@/components/mystic/icons"
import { ScrollBar } from "@/components/mystic/list"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/mystic/popover"

type EmojiPanelProps = {
  /** The sign that was chosen, such as "👍". */
  onSelect: (sign: string) => void
  /** Groups of signs with their names, for another language or signs of your own. Keep it stable. */
  groups?: readonly EmojiGroup[]
  /** In the empty search. */
  label?: string
  /** Over those that were chosen last in this browser. */
  recentLabel?: string
  empty?: string
  toneLabel?: string
  className?: string
}

type EmojiPickerProps = EmojiPanelProps & {
  /** The name of the button. */
  buttonLabel?: string
  variant?: "secondary" | "ghost"
  size?: "sm" | "md"
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
  /** Stays open for more than one. */
  keepOpen?: boolean
  disabled?: boolean
}

const COLUMNS = 8
/** How far the chosen sign stays from the top and the bottom of the list. */
const EDGE = 8
const RECENT = "mystic-emojis"
const TONE = "mystic-emoji-tone"

const load = (name: string) => {
  try {
    return localStorage.getItem(name) ?? ""
  } catch {
    return ""
  }
}
const save = (name: string, value: string) => {
  try {
    localStorage.setItem(name, value)
  } catch {
    // Without storage it is only gone until the next visit
  }
}

/** A button that opens all emojis. */
function EmojiPicker({
  buttonLabel = "Add an emoji",
  variant = "ghost",
  size = "md",
  side = "bottom",
  align = "start",
  keepOpen = false,
  disabled,
  onSelect,
  ...panel
}: EmojiPickerProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant={variant}
            size={size}
            icon={<SmileIcon />}
            aria-label={buttonLabel}
            disabled={disabled}
          />
        }
      />
      <PopoverContent
        side={side}
        align={align}
        aria-label={buttonLabel}
        className="w-auto"
      >
        <EmojiPanel
          {...panel}
          onSelect={(sign) => {
            onSelect(sign)
            if (!keepOpen) setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

type Cell = { emoji: Emoji; id: string }

/** The search and the signs, to lie somewhere else than in a popover. */
function EmojiPanel({
  onSelect,
  groups = mysticEmojis(),
  label = "Search emojis",
  recentLabel = "Last used",
  empty = "No emoji with this name",
  toneLabel = "Skin tone",
  className,
}: EmojiPanelProps) {
  const ids = React.useId()
  const field = React.useRef<HTMLInputElement>(null)
  useTyping(field)
  const list = React.useRef<HTMLDivElement>(null)
  const patch = React.useRef<HTMLSpanElement>(null)
  const [query, setQuery] = React.useState("")
  const [at, setAt] = React.useState(0)
  const [byKeys, setByKeys] = React.useState(true)
  const [toneNow, setTone] = React.useState<number>()
  const [recentNow, setRecent] = React.useState<string>()
  // The server knows neither, and those of this visit stay where they are until it is opened again
  const here = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
  if (here && recentNow === undefined) {
    setRecent(load(RECENT))
    setTone(Number(load(TONE)) || 0)
  }
  const tone = toneNow ?? 0
  const [toning, setToning] = React.useState(false)

  const shown = React.useMemo(() => {
    const words = wordsOf(query)
    const all = groups.flatMap(({ emojis }) => emojis)
    if (words.length) {
      const found = all
        .map((emoji) => ({
          emoji,
          fit: fitOf(words, emoji.name, emoji.words),
        }))
        .filter(({ fit }) => fit > 0)
        .sort((a, b) => b.fit - a.fit)
        .map(({ emoji }) => emoji)
      return found.length ? [{ name: "", emojis: found }] : []
    }
    const last = (recentNow ?? "")
      .split(" ")
      .flatMap((sign) => all.find((emoji) => emoji.sign === sign) ?? [])
    return last.length
      ? [{ name: recentLabel, emojis: last }, ...groups]
      : [...groups]
  }, [groups, query, recentNow, recentLabel])

  const starts = shown.reduce<number[]>(
    (sums, { emojis }) => [...sums, sums[sums.length - 1] + emojis.length],
    [0]
  )
  const cells: Cell[] = shown.flatMap(({ emojis }, group) =>
    emojis.map((emoji) => ({ emoji, id: `${group}/${emoji.sign}` }))
  )
  const current: Cell | undefined = cells[Math.min(at, cells.length - 1)]

  // One patch goes from sign to sign, down and across
  React.useLayoutEffect(() => {
    const element = patch.current
    const cell = list.current?.querySelector<HTMLElement>("[data-highlighted]")
    if (!element) return
    if (!cell) {
      element.style.opacity = "0"
      return
    }
    const place = () => {
      // A group that is not drawn yet counts as the place its signs lie in, so offsetTop would begin there
      const [one, all] = [cell, list.current!].map((part) =>
        part.getBoundingClientRect()
      )
      const scale = all.width / list.current!.offsetWidth || 1
      const down = (one.top - all.top) / scale + list.current!.scrollTop
      element.style.translate = `${(one.left - all.left) / scale}px ${down}px`
    }
    if (getComputedStyle(element).opacity === "0") {
      element.style.transition = "none"
      place()
      void element.offsetWidth
      element.style.transition = ""
    } else place()
    element.style.opacity = "1"
    const box = list.current
    if (!byKeys || !box) return
    // Only the list moves. scrollIntoView takes the page along, also when it opens with the panel in it
    const frame = box.getBoundingClientRect()
    const { top, bottom } = cell.getBoundingClientRect()
    if (top < frame.top + EDGE) box.scrollTop += top - frame.top - EDGE
    else if (bottom > frame.bottom - EDGE)
      box.scrollTop += bottom - frame.bottom + EDGE
  }, [current?.id, byKeys, shown])

  function choose({ emoji }: Cell) {
    save(
      RECENT,
      [emoji.sign, ...load(RECENT).split(" ")]
        .filter((sign, index, all) => sign && all.indexOf(sign) === index)
        .slice(0, 2 * COLUMNS)
        .join(" ")
    )
    onSelect(withTone(emoji, tone))
  }

  /** Up and down keep their column, also from one group to the next. */
  function step(way: 1 | -1) {
    const here = Math.min(at, cells.length - 1)
    const group = starts.findLastIndex((start) => start <= here)
    const inside = here - starts[group]
    const column = inside % COLUMNS
    const size = shown[group].emojis.length
    const next = inside + way * COLUMNS
    if (next >= 0 && next < size) return here + way * COLUMNS
    if (way > 0) {
      // Into the last row, if it is a short one
      if (Math.floor(inside / COLUMNS) < Math.floor((size - 1) / COLUMNS))
        return starts[group] + size - 1
      if (!shown[group + 1]) return here
      return (
        starts[group + 1] + Math.min(column, shown[group + 1].emojis.length - 1)
      )
    }
    const above = shown[group - 1]?.emojis.length
    if (!above) return here
    const row = Math.floor((above - 1) / COLUMNS) * COLUMNS
    return starts[group - 1] + Math.min(row + column, above - 1)
  }

  const move = (next: number) => {
    setByKeys(true)
    setAt(Math.min(Math.max(next, 0), cells.length - 1))
  }

  return (
    <div
      data-slot="emoji-panel"
      className={cn("w-[18.5rem] max-w-full text-sm/5", className)}
    >
      {/* A label, because on touch it takes the press just above and below the field too */}
      <label className="mystic-well relative block h-(--mystic-height-button) rounded-(--mystic-radius-button) text-mystic-mute transition-colors duration-200 focus-within:text-mystic-ink pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:inset-y-[calc(var(--mystic-half)-.125rem)]">
        <SearchIcon className="pointer-events-none absolute start-(--mystic-pad-small) top-1/2 -translate-y-1/2" />
        <input
          ref={field}
          role="combobox"
          aria-label={label}
          aria-expanded="true"
          aria-controls={`${ids}-list`}
          aria-activedescendant={current ? `${ids}-${current.id}` : undefined}
          placeholder={label}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setAt(0)
            if (list.current) list.current.scrollTop = 0
          }}
          onKeyDown={(event) => {
            const { key } = event
            const rtl =
              getComputedStyle(event.currentTarget).direction === "rtl"
            if (key === "ArrowDown") move(step(1))
            else if (key === "ArrowUp") move(step(-1))
            else if (key === (rtl ? "ArrowLeft" : "ArrowRight")) move(at + 1)
            else if (key === (rtl ? "ArrowRight" : "ArrowLeft")) move(at - 1)
            else if (key === "Enter") {
              if (current) choose(current)
            } else return
            event.preventDefault()
          }}
          // On touch the text is 16px, or iOS zooms the page in
          className="absolute inset-0 size-full rounded-[inherit] bg-transparent ps-[calc(2.625rem+var(--mystic-half))] pe-(--mystic-pad-small) text-sm/5 text-mystic-ink caret-mystic-ink outline-0 outline-offset-2 outline-(--mystic-ring) placeholder:text-mystic-mute focus-visible:outline-2 pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none]"
        />
      </label>
      <div className="relative mt-1">
        <div
          ref={list}
          id={`${ids}-list`}
          role="listbox"
          aria-label={label}
          className="relative h-60 overflow-y-auto overscroll-contain pe-1 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none]"
        >
          <span
            ref={patch}
            aria-hidden="true"
            data-slot="list-highlight"
            className="mystic-highlight pointer-events-none absolute top-0 left-0 size-9 rounded-(--mystic-radius-small) opacity-0 [transition:translate_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.15s_ease] motion-reduce:transition-none"
          />
          {shown.map((group, index) => (
            <div
              key={group.name}
              role="group"
              aria-label={group.name || undefined}
              // What is far below is not drawn until it comes near
              className="[contain-intrinsic-size:auto_20rem] [content-visibility:auto]"
            >
              {group.name ? (
                <div
                  aria-hidden="true"
                  className="px-(--mystic-pad-row) pt-3 pb-1 text-[0.8125rem]/5 text-mystic-mute"
                >
                  {group.name}
                </div>
              ) : (
                <div className="h-2" />
              )}
              <div className="grid grid-cols-[repeat(8,2.25rem)]">
                {group.emojis.map((emoji, place) => {
                  const number = starts[index] + place
                  const cell = { emoji, id: `${index}/${emoji.sign}` }
                  const on = cell.id === current?.id
                  return (
                    <div
                      key={emoji.sign}
                      id={`${ids}-${cell.id}`}
                      role="option"
                      aria-label={emoji.name}
                      aria-selected={on}
                      data-highlighted={on ? "" : undefined}
                      onPointerMove={(event) => {
                        if (on || event.pointerType !== "mouse") return
                        setByKeys(false)
                        setAt(number)
                      }}
                      // The search keeps the keyboard
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => choose(cell)}
                      className="mystic-emoji grid size-9 cursor-pointer place-items-center text-xl/none select-none active:scale-88"
                    >
                      {withTone(emoji, tone)}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
          {cells.length ? null : (
            <p
              role="status"
              className="grid h-full place-items-center text-mystic-mute"
            >
              {empty}
            </p>
          )}
        </div>
        <ScrollBar className="-end-2" />
      </div>
      <div className="mt-2 flex h-9 items-center justify-between gap-2">
        {toning ? null : (
          <span className="flex min-w-0 items-center gap-2 ps-(--mystic-pad-row)">
            <span aria-hidden="true" className="mystic-emoji text-xl/none">
              {current ? withTone(current.emoji, tone) : null}
            </span>
            <span
              aria-hidden="true"
              className="truncate text-[0.8125rem]/5 text-mystic-mute first-letter:uppercase"
            >
              {current?.emoji.name}
            </span>
          </span>
        )}
        <span
          role={toning ? "radiogroup" : undefined}
          aria-label={toning ? toneLabel : undefined}
          className={cn("flex shrink-0", toning && "flex-1 justify-between")}
        >
          {(toning ? [0, 1, 2, 3, 4, 5] : [tone]).map((one) => (
            <button
              key={toning ? one : "open"}
              type="button"
              role={toning ? "radio" : undefined}
              aria-checked={toning ? one === tone : undefined}
              aria-label={toning ? `${toneLabel} ${one + 1}` : toneLabel}
              autoFocus={toning && one === tone}
              onClick={() => {
                if (toning) {
                  setTone(one)
                  save(TONE, String(one))
                }
                setToning(!toning)
              }}
              className={cn(
                "mystic-emoji relative grid size-9 cursor-pointer place-items-center rounded-(--mystic-radius-small) text-lg/none outline-0 outline-(--mystic-ring) transition-colors duration-200 hover:bg-(--mystic-ghost-hover) focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1",
                toning && one === tone && "mystic-highlight",
                toning && "mystic-swap-in"
              )}
            >
              {withTone({ sign: "✋", toned: true }, one)}
            </button>
          ))}
        </span>
      </div>
    </div>
  )
}

export { EmojiPanel, EmojiPicker, type EmojiPanelProps, type EmojiPickerProps }
