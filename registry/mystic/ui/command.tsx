"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Autocomplete } from "@base-ui/react/autocomplete"

import { cn } from "@/lib/utils"
import {
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { useTyping } from "@/lib/mystic-typing"
import { fitOf, litPieces, wordsOf } from "@/lib/mystic-words"
import { Button } from "@/components/mystic/button"
import { Dialog, DialogTrigger, DialogWindow } from "@/components/mystic/dialog"
import { ChevronRightIcon, SearchIcon } from "@/components/mystic/icons"
import { Kbd } from "@/components/mystic/kbd"
import { fadeEdges, Highlight, ScrollBar } from "@/components/mystic/list"
import { useJoinedRef } from "@/components/mystic/popup"
import { StatusIcon } from "@/components/mystic/status-icon"

type CommandItem = {
  /** What it does, or where it leads. Plain text, as it is searched. */
  label: string
  /** Only needed when two rows of a group have the same label. */
  id?: string
  icon?: React.ReactNode
  /** A few quiet words at the end of the row. Searched too. */
  hint?: string
  /** Other words that find it. Not shown. */
  keywords?: string
  /** Shown at the end of the row, such as "Ctrl S". Reacting to the keys is up to you. */
  shortcut?: string
  /** Goes to another page. */
  href?: string
  /** Runs once the window has let go of the keyboard, so it can open a dialog or move the focus. */
  onSelect?: () => void
  /** A list of its own that opens in place. Its rows are also found from the first list. */
  items?: readonly CommandItem[]
  /** What to type in that list. */
  placeholder?: string
  /** `danger` is for what destroys something. */
  variant?: "default" | "danger"
  disabled?: boolean
}

type CommandGroup = {
  label?: string
  items: readonly CommandItem[]
}

type CommandProps = {
  /** Names the window, and stands in the empty search. */
  label: string
  groups: readonly CommandGroup[]
  /** Replaces the label in the empty search. */
  placeholder?: string
  /** Shown when nothing fits. */
  empty?: React.ReactNode
  /** The letter that opens and closes it, with ⌘ on a Mac and Ctrl elsewhere. null for none. */
  hotkey?: string | null
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** What is typed in the first list, for rows that come from a server. */
  onQueryChange?: (query: string) => void
  /** false when `groups` holds only what fits already. */
  filter?: boolean
  /** More rows are on their way. */
  loading?: boolean
  /** The Link of a framework, for the rows with an address. */
  link?: React.ElementType
  /** Names the button that leads out of the list of a row. */
  backLabel?: (label: string) => string
  /** CommandTrigger, or whatever holds it. */
  children?: React.ReactNode
  /** Applies to the window, for example its width. */
  className?: string
}

type Row = CommandItem & {
  key: string
  /** The row whose list it is from, when it was found from outside. */
  under?: string
}

type Section = { key: string; label?: string; rows: Row[] }

const CommandContext = React.createContext<{
  label: string
  hotkey: string | null
  setTrigger: (trigger: HTMLElement | null) => void
}>({ label: "", hotkey: null, setTrigger: () => {} })

/** Everything there is to do or to open, behind one search. */
function Command({
  label,
  groups,
  placeholder = label,
  empty = "Nothing found",
  hotkey = "k",
  open: ownOpen,
  defaultOpen = false,
  onOpenChange,
  onQueryChange,
  filter = true,
  loading = false,
  link = "a",
  backLabel = (label) => `Leave ${label}`,
  children,
  className,
}: CommandProps) {
  const [inner, setInner] = React.useState(defaultOpen)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const [path, setPath] = React.useState<Row[]>([])
  const [query, setQuery] = React.useState("")
  const open = ownOpen ?? inner
  const here = path.at(-1)

  function type(next: string) {
    setQuery(next)
    if (path.length === 0) onQueryChange?.(next)
  }
  function go(next: Row[]) {
    setPath(next)
    setQuery("")
    if (query && path.length === 0) onQueryChange?.("")
  }
  function change(next: boolean) {
    // It starts from the beginning, but does not change on its way out
    if (next) go([])
    setInner(next)
    onOpenChange?.(next)
  }

  const press = React.useEffectEvent((event: KeyboardEvent) => {
    const held = isMac() ? event.metaKey : event.ctrlKey
    if (event.key.toLowerCase() !== hotkey?.toLowerCase() || !held) return
    if (event.shiftKey || event.altKey || event.defaultPrevented) return
    // Not over another window that waits for an answer
    if (!open && document.querySelector("[data-slot=dialog][data-open]")) return
    event.preventDefault()
    if (!event.repeat) change(!open)
  })
  React.useEffect(() => {
    if (!hotkey) return
    const onKeyDown = (event: KeyboardEvent) => press(event)
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [hotkey])

  const sections = React.useMemo(
    () =>
      sectionsOf(
        here ? [{ items: here.items ?? [] }] : groups,
        filter || here ? wordsOf(query) : [],
        path.map((row) => row.key).join("/")
      ),
    [groups, here, path, query, filter]
  )
  const context = React.useMemo(
    () => ({ label, hotkey, setTrigger }),
    [label, hotkey]
  )

  return (
    <Dialog
      open={open}
      onOpenChange={(next, details) => {
        if (!next && details.reason === "escape-key" && here) {
          // One step at a time
          details.cancel()
          go(path.slice(0, -1))
          return
        }
        change(next)
      }}
    >
      <CommandContext value={context}>{children}</CommandContext>
      <DialogWindow
        aria-label={label}
        from={trigger}
        className={cn("max-w-140", className)}
        contentClassName="p-(--mystic-pad-row)"
        viewportClassName="items-start pt-4 sm:pt-[14dvh]"
      >
        <Palette
          label={label}
          placeholder={here ? (here.placeholder ?? here.label) : placeholder}
          empty={empty}
          sections={sections}
          words={wordsOf(query)}
          query={query}
          onQueryChange={type}
          here={here}
          loading={loading}
          link={link}
          backLabel={backLabel}
          onBack={() => go(path.slice(0, -1))}
          onEnter={(row) => go([...path, row])}
          onClose={() => change(false)}
        />
      </DialogWindow>
    </Dialog>
  )
}

/** A secondary Button with the label and the keys, or whatever you pass as `render`. */
function CommandTrigger({
  render = <Button variant="secondary" icon={<SearchIcon />} />,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof DialogTrigger> & {
  ref?: React.Ref<HTMLElement>
}) {
  const { label, hotkey, setTrigger } = React.useContext(CommandContext)
  const joined = useJoinedRef(setTrigger, ref)
  return (
    <DialogTrigger
      render={render}
      aria-keyshortcuts={
        hotkey
          ? `Control+${hotkey.toUpperCase()} Meta+${hotkey.toUpperCase()}`
          : undefined
      }
      {...props}
      ref={joined as React.Ref<HTMLButtonElement>}
    >
      {children ?? (
        <>
          {label}
          <CommandKeys className="ms-2" />
        </>
      )}
    </DialogTrigger>
  )
}

/** The keys that open it, as they are written on the keyboard at hand. Not shown on touch. */
function CommandKeys({ className }: { className?: string }) {
  const { hotkey } = React.useContext(CommandContext)
  if (!hotkey) return null
  return (
    <Kbd
      aria-hidden="true"
      keys={`mod+${hotkey}`}
      className={cn("pointer-coarse:hidden", className)}
    />
  )
}

type PaletteProps = {
  label: string
  placeholder: string
  empty: React.ReactNode
  sections: Section[]
  words: string[]
  query: string
  onQueryChange: (query: string) => void
  here: Row | undefined
  loading: boolean
  link: React.ElementType
  backLabel: (label: string) => string
  onBack: () => void
  onEnter: (row: Row) => void
  onClose: () => void
}

function Palette({
  label,
  placeholder,
  empty,
  sections,
  words,
  query,
  onQueryChange,
  here,
  loading,
  link: Link,
  backLabel,
  onBack,
  onEnter,
  onClose,
}: PaletteProps) {
  const input = React.useRef<HTMLInputElement>(null)
  useTyping(input)
  const list = React.useRef<HTMLDivElement>(null)
  const room = React.useRef<HTMLDivElement>(null)
  const level = React.useRef<HTMLButtonElement>(null)
  /** Where the words of the row were that has just been entered. */
  const entered = React.useRef<DOMRect | null>(null)
  const [highlighted, setHighlighted] = React.useState<string>()

  const rows = sections.flatMap((section) => section.rows)
  const state = `${here?.key ?? ""}\n${query}\n${rows.map((row) => row.key).join("\n")}`
  useRoom(room, list, state)
  useTravel(list, here?.key, state)

  React.useLayoutEffect(() => {
    const from = entered.current
    entered.current = null
    const chip = level.current
    const words = chip?.querySelector("[data-words]")
    if (!from || !chip || !words || prefersReducedMotion()) return
    const to = words.getBoundingClientRect()
    springTo(chip, {
      translate: [`${from.left - to.left}px ${from.top - to.top}px`, "0 0"],
    })
  }, [here])

  function choose(row: Row, event: React.MouseEvent<HTMLElement>) {
    if (row.items) {
      entered.current =
        event.currentTarget
          .querySelector("[data-words]")
          ?.getBoundingClientRect() ?? null
      onEnter(row)
      input.current?.focus({ preventScroll: true })
      return
    }
    // A page in a new tab leaves this one as it is
    if (row.href && (event.metaKey || event.ctrlKey || event.shiftKey)) return
    flushSync(onClose)
    row.onSelect?.()
  }

  return (
    <Autocomplete.Root
      open
      inline
      items={rows.map((row) => row.key)}
      filter={null}
      autoHighlight="always"
      keepHighlight
      value={query}
      onValueChange={(next, details) => {
        // Choosing a row would write it into the search
        if (details.reason !== "item-press") onQueryChange(next)
      }}
      onItemHighlighted={(key) => setHighlighted(key as string | undefined)}
    >
      <div
        data-slot="command-search"
        className="mystic-well relative z-10 flex h-(--mystic-height-control) items-center rounded-(--mystic-radius-control) forced-colors:border"
      >
        {here ? (
          <button
            ref={level}
            type="button"
            aria-label={backLabel(here.label)}
            onClick={() => {
              onBack()
              input.current?.focus({ preventScroll: true })
            }}
            className="mystic-knob ms-2 flex h-(--mystic-height-small) max-w-1/2 shrink-0 cursor-pointer items-center gap-2 rounded-(--mystic-radius-small) px-2.5 text-sm/5 outline-0 outline-(--mystic-ring) select-none focus-visible:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5"
          >
            {here.icon}
            <span data-words="" className="truncate">
              {here.label}
            </span>
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="mystic-swap-in relative ms-(--mystic-pad) size-4.5 shrink-0 text-mystic-mute"
          >
            <SearchIcon
              className={cn(
                "absolute inset-0 transition-[opacity,scale] duration-280 motion-reduce:transition-none",
                loading && "scale-75 opacity-0"
              )}
            />
            <StatusIcon
              status="loading"
              className={cn(
                "absolute inset-0 transition-opacity duration-280",
                !loading && "opacity-0 [&_*]:[animation-play-state:paused]!"
              )}
            />
          </span>
        )}
        <Autocomplete.Input
          ref={input}
          data-slot="command-input"
          aria-label={here ? here.label : label}
          placeholder={placeholder}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          // On touch the text is 16px, or iOS zooms the page in
          className="h-full min-w-0 flex-1 bg-transparent selection:bg-mystic-ink/15 px-(--mystic-pad-small) text-sm/5 text-inherit caret-mystic-ink outline-none placeholder:text-mystic-mute placeholder:opacity-100 pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none]"
          onKeyDown={(event) => {
            if (event.key === "Backspace" && here && !query) {
              event.preventDefault()
              onBack()
            }
          }}
        />
      </div>

      {/* As high as the longest list so far. Typing never makes the window jump */}
      <div
        ref={room}
        data-slot="command-room"
        className="relative mt-1 min-h-32 max-h-[min(22rem,calc(100dvh-7rem))] transition-[height] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none"
      >
        <Autocomplete.Empty className="pointer-events-none absolute inset-0 text-sm/5 text-mystic-mute">
          {loading ? null : (
            <p className="mystic-swap-in grid h-full place-items-center px-6 text-center text-pretty">
              {empty}
            </p>
          )}
        </Autocomplete.Empty>
        <Autocomplete.List
          ref={list}
          data-slot="command-list"
          aria-label={here ? here.label : label}
          onScroll={(event) => fadeEdges(event.currentTarget)}
          className="relative max-h-[min(22rem,calc(100dvh-7rem))] scroll-py-8 overflow-y-auto overscroll-contain p-1 outline-none data-bar:pe-3 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] data-empty:p-0"
        >
          <Highlight item={`${highlighted}/${state}`} />
          {sections.map((section) => (
            <Autocomplete.Group key={section.key} className="group/section">
              {section.label ? (
                <Autocomplete.GroupLabel
                  data-row={`label/${section.key}`}
                  className="px-(--mystic-pad-small) pt-(--mystic-pad-row) pb-1 text-[0.8125rem]/5 text-mystic-mute select-none"
                >
                  {section.label}
                </Autocomplete.GroupLabel>
              ) : null}
              {section.rows.map((row) => (
                <Autocomplete.Item
                  key={row.key}
                  value={row.key}
                  data-slot="command-item"
                  data-row={row.key}
                  data-icon={row.icon ? "" : undefined}
                  disabled={row.disabled}
                  aria-haspopup={row.items ? "listbox" : undefined}
                  render={
                    row.href && !row.disabled ? (
                      <Link href={row.href} />
                    ) : undefined
                  }
                  onClick={(event) => choose(row, event)}
                  className={cn(
                    "group/item relative flex cursor-pointer items-center gap-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) py-(--mystic-pad-row) text-sm/5 text-mystic-ink outline-none select-none [-webkit-tap-highlight-color:transparent] data-disabled:cursor-not-allowed data-disabled:opacity-42 group-has-data-icon/section:not-data-icon:ps-[calc(2.625rem+var(--mystic-half))] pointer-coarse:min-h-11 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
                    row.variant === "danger" && "text-(--mystic-danger-ink)"
                  )}
                >
                  {row.icon}
                  <span data-words="" className="min-w-0 truncate">
                    <Lit words={words} label={row.label} />
                  </span>
                  <span className="ms-auto flex shrink-0 items-center gap-2 ps-3 text-[0.8125rem]/5 text-mystic-mute">
                    {row.under ?? row.hint}
                    {row.shortcut ? (
                      <kbd className="font-sans">{row.shortcut}</kbd>
                    ) : null}
                    {row.items ? (
                      <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
                    ) : null}
                  </span>
                </Autocomplete.Item>
              ))}
            </Autocomplete.Group>
          ))}
        </Autocomplete.List>
        <ScrollBar />
      </div>
    </Autocomplete.Root>
  )
}

/** What was typed stands out in the label, and the rest steps back. */
function Lit({ words, label }: { words: string[]; label: string }) {
  const pieces = words.length ? litPieces(words, label) : []
  if (!pieces.some((piece) => piece.lit)) return label
  return pieces.map((piece, index) => (
    <span
      key={index}
      className={
        piece.lit
          ? undefined
          : "text-[color-mix(in_srgb,currentColor_62%,transparent)]"
      }
    >
      {piece.text}
    </span>
  ))
}

const isMac = () => /mac|iphone|ipad/i.test(navigator.platform)

/** All rows as they are, or what fits what was typed, the best first. */
function sectionsOf(
  groups: readonly CommandGroup[],
  words: string[],
  path: string
): Section[] {
  const rowOf = (
    item: CommandItem,
    group: number,
    under?: CommandItem
  ): Row => ({
    ...item,
    key: [path, group, under?.id ?? under?.label, item.id ?? item.label]
      .filter((part) => part !== undefined && part !== "")
      .join("/"),
    icon: item.icon ?? under?.icon,
    under: under?.label,
  })
  const sections = groups.map((group, index) => {
    const own = group.items.map((item) => ({ row: rowOf(item, index), fit: 1 }))
    if (words.length === 0) return { group, index, found: own, best: 1 }
    const inside = group.items.flatMap((item) =>
      item.disabled
        ? []
        : (item.items ?? []).map((child) => ({
            row: rowOf(child, index, item),
            fit: 1,
          }))
    )
    const found = [...own, ...inside]
      .map(({ row }) => ({
        row,
        fit: fitOf(
          words,
          row.label,
          `${row.keywords ?? ""} ${row.hint ?? ""} ${row.under ?? ""}`
        ),
      }))
      .filter(({ fit }) => fit > 0)
      .sort((a, b) => b.fit - a.fit)
    return { group, index, found, best: found[0]?.fit ?? 0 }
  })
  if (words.length) sections.sort((a, b) => b.best - a.best)
  return sections
    .filter(({ found }) => found.length > 0)
    .map(({ group, index, found }) => ({
      key: `${path}/${index}`,
      label: group.label,
      rows: found.map(({ row }) => row),
    }))
}

/** The window keeps the height of the longest list it has shown. */
function useRoom(
  roomRef: React.RefObject<HTMLElement | null>,
  listRef: React.RefObject<HTMLElement | null>,
  state: string
) {
  const most = React.useRef(0)
  React.useLayoutEffect(() => {
    const element = roomRef.current
    const rows = listRef.current
    if (!element || !rows) return
    most.current = Math.max(most.current, rows.offsetHeight)
    element.style.height = `${most.current}px`
    rows.scrollTop = 0
    fadeEdges(rows)
  }, [roomRef, listRef, state])

  // A lower window or another density hides more of the rows, or less
  React.useEffect(() => {
    const rows = listRef.current
    if (!rows) return
    const observer = new ResizeObserver(() => fadeEdges(rows))
    observer.observe(rows)
    return () => observer.disconnect()
  }, [listRef])
}

/** Which of the numbers can stay when as few as possible have to go for the others to rise. */
function longestRise(numbers: number[]) {
  const length = numbers.map(() => 1)
  const before = numbers.map(() => -1)
  let end = -1
  numbers.forEach((number, index) => {
    for (let at = 0; at < index; at++) {
      if (numbers[at] >= number || length[at] < length[index]) continue
      length[index] = length[at] + 1
      before[index] = at
    }
    if (end < 0 || length[index] > length[end]) end = index
  })
  const kept = new Set<number>()
  for (let at = end; at >= 0; at = before[at]) kept.add(at)
  return kept
}

/**
 * Rows that stay move to their new place, together with the patch behind them. One that would overtake
 * another does not run through it: it goes, and comes back where it belongs. New rows rise into place.
 */
function useTravel(
  listRef: React.RefObject<HTMLElement | null>,
  level: string | undefined,
  state: string
) {
  const last = React.useRef<{
    level?: string
    places: Map<string, number>
  } | null>(null)

  React.useLayoutEffect(() => {
    const element = listRef.current
    if (!element) return
    const rows = [...element.querySelectorAll<HTMLElement>("[data-row]")]
    const was = last.current
    const places = new Map(rows.map((row) => [row.dataset.row!, row.offsetTop]))
    last.current = { level, places }
    // The first time, the window itself uncovers them
    if (!was || prefersReducedMotion()) return

    const entered = was.level !== level
    let fresh = 0
    const stay = [...places.keys()].filter((key) => was.places.has(key))
    const inOrder = longestRise(stay.map((key) => was.places.get(key)!))
    const overtaking = new Set(stay.filter((_, index) => !inOrder.has(index)))

    rows.forEach((row) => {
      const key = row.dataset.row!
      const before = was.places.get(key)
      if (before === undefined || overtaking.has(key) || entered) {
        const delay = Math.min(fresh++, 8) * (entered ? 22 : 0)
        row.animate(
          { opacity: [0, 1] },
          { duration: 200, delay, easing: "ease-out", fill: "backwards" }
        )
        if (entered) {
          springTo(row, { translate: ["0 10px", "0 0"] }, { delay })
        }
        return
      }
      // It may still be on its way from the last letter
      const ahead =
        parseFloat(getComputedStyle(row).translate.split(" ")[1]) || 0
      const way = before + ahead - row.offsetTop
      const gliding = row
        .getAnimations()
        .filter((animation) => !(animation instanceof CSSTransition))
      const speed = speedOf(...gliding)
      gliding.forEach((animation) => animation.cancel())
      if (Math.abs(way) > 1) {
        springOn(
          springTo(
            row,
            { translate: [`0 ${way}px`, "0 0"] },
            { duration: 406 }
          ),
          speed
        )
      }
    })
  }, [listRef, level, state])
}

export {
  Command,
  CommandKeys,
  CommandTrigger,
  type CommandGroup,
  type CommandItem,
  type CommandProps,
}
