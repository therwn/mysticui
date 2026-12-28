"use client"

import * as React from "react"
import { Combobox } from "@base-ui/react/combobox"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import {
  parsePhone,
  phoneCountries,
  phoneCountry,
  phoneValue,
  readPhone,
  writePhone,
  type PhoneCountry,
} from "@/lib/mystic-phones"
import { useTyping } from "@/lib/mystic-typing"
import { plain, wordsOf } from "@/lib/mystic-words"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { ChevronDownIcon } from "@/components/mystic/icons"
import { Highlight, ScrollBar, Tick } from "@/components/mystic/list"
import { SearchMark } from "@/components/mystic/marks"
import { GrowingSheet, usePlace } from "@/components/mystic/popup"
import { RollingNumber } from "@/components/mystic/rolling-number"
import { StatusIcon } from "@/components/mystic/status-icon"
import { TypedText } from "@/components/mystic/typed-text"

type PhoneFieldProps = Omit<
  React.ComponentProps<"input">,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "className"
  | "size"
  | "placeholder"
> & {
  label: React.ReactNode
  /** The whole number with its country: "+905321234567". An empty text without a number. */
  value?: string
  defaultValue?: string
  /** On every key, in the same notation. */
  onValueChange?: (value: string) => void
  /** Where a number without a code belongs, as two letters: "TR". */
  defaultCountry?: string
  /** Only these, in this order. Without it all countries, by their names. */
  countries?: readonly string[]
  /** These stand at the top of the list, before all others. For where most people are: ["TR", "DE"]. */
  first?: readonly string[]
  /** Names the list of countries. */
  countryLabel?: string
  searchLabel?: string
  empty?: React.ReactNode
  message?: React.ReactNode
  status?: FieldStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** Takes a phone number of any country. Spaces come by themselves, and a pasted code finds its country. */
function PhoneField({
  label,
  value,
  defaultValue = "",
  onValueChange,
  defaultCountry = "US",
  countries,
  first,
  countryLabel = "Country",
  searchLabel = "Search countries",
  empty = "No country found",
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  disabled,
  className,
  ref,
  onKeyDown,
  ...props
}: PhoneFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => input.current!)
  const start = phoneCountry(defaultCountry) ?? phoneCountry("US")!
  const [inner, setInner] = React.useState(defaultValue)
  const current = value ?? inner
  // Without a number, and between countries that share a code, only the field knows the country
  const [chosen, setChosen] = React.useState(
    () => parsePhone(current, defaultCountry)?.country ?? start
  )
  const known = parsePhone(current, chosen.country)
  const country = known?.country ?? chosen
  const digits = known?.digits ?? ""
  // A code that is being typed, such as "+4", is no number yet
  const [opened, setOpened] = React.useState<string | null>(null)
  const shown = opened ?? writePhone(digits, country)
  // Digits before the cursor. The spaces around them move
  const caret = React.useRef<number>(null)

  useFormReset(root, () => {
    setInner(defaultValue)
    setOpened(null)
    setChosen(parsePhone(defaultValue, defaultCountry)?.country ?? start)
  })

  React.useLayoutEffect(() => {
    const field = input.current
    const before = caret.current
    caret.current = null
    if (!field || before === null || document.activeElement !== field) return
    let at = 0
    for (let count = 0; count < before && at < shown.length; at++)
      if (/\d/.test(shown[at])) count++
    field.setSelectionRange(at, at)
  })

  function change(next: string, country: PhoneCountry) {
    setChosen(country)
    setInner(next)
    if (next !== current) onValueChange?.(next)
  }

  function type(text: string, at: number) {
    const phone = readPhone(text, country)
    if (phone.open || text.trim() === "+") {
      setOpened(text.trim())
      return change("", country)
    }
    // Digits behind the cursor stay behind it, also when a code or a zero before them has gone
    const behind = text.slice(at).replace(/\D/g, "").length
    caret.current = Math.max(phone.digits.length - behind, 0)
    setOpened(null)
    change(phoneValue(phone.digits, phone.country), phone.country)
  }

  return (
    <Field.Root
      ref={root}
      data-slot="phone-field"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <CountryList
        country={country}
        countries={countries}
        first={first}
        label={countryLabel}
        searchLabel={searchLabel}
        empty={empty}
        disabled={disabled || status === "loading"}
        input={input}
        waits={opened !== null}
        onPick={(next) => {
          setOpened(null)
          change(phoneValue(digits.slice(0, next.max), next), next)
        }}
      >
        {(button) => (
          <FieldControl
            data-slot="phone-field-control"
            status={status}
            disabled={disabled}
            className="flex text-sm/5"
          >
            {button}
            {/* The number and its label have an id of their own, or the label would lead to the country as well */}
            <Field.Item className="contents">
              <div className="relative min-w-0 flex-1 rounded-e-[inherit]">
                <Field.Control
                  className={cn(
                    numberPlace,
                    // The digits are drawn above it, so they can move. The browser still shows what it offers to fill in
                    "size-full rounded-e-[inherit] bg-transparent text-transparent caret-mystic-ink outline-none selection:text-transparent placeholder:text-mystic-mute placeholder:opacity-60 autofill:transition-[background-color] autofill:duration-[99999s] disabled:cursor-not-allowed",
                    shown
                      ? "autofill:[-webkit-text-fill-color:transparent]"
                      : "autofill:[-webkit-text-fill-color:var(--mystic-ink)]"
                  )}
                  // A number runs from left to right in every language
                  dir="ltr"
                  autoComplete="tel"
                  inputMode="tel"
                  {...props}
                  ref={input}
                  type="tel"
                  aria-busy={status === "loading" || undefined}
                  // How many digits there will be, without inventing a number
                  placeholder={country.groups
                    .map((size) => "0".repeat(size))
                    .join(" ")}
                  value={shown}
                  onChange={(event) =>
                    type(
                      event.target.value,
                      event.target.selectionStart ?? event.target.value.length
                    )
                  }
                  onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                    onKeyDown?.(event)
                    const { selectionStart: from, selectionEnd: to } =
                      event.currentTarget
                    // A space cannot be deleted: it would be back at once. So the digit beside it goes
                    if (event.defaultPrevented || from === null || from !== to)
                      return
                    const back = event.key === "Backspace"
                    if (!back && event.key !== "Delete") return
                    if (shown[back ? from - 1 : from] !== " ") return
                    event.preventDefault()
                    const cut = back ? from - 2 : from + 1
                    type(
                      shown.slice(0, cut) + shown.slice(cut + 1),
                      back ? cut : from
                    )
                  }}
                />
                <TypedText text={shown} input={input} className={numberPlace} />
              </div>
              <Field.Label
                className={cn(
                  fieldLabel,
                  "-translate-y-2 scale-[.857] group-data-status/field:max-w-[calc(100%-3.75rem)]"
                )}
              >
                {label}
              </Field.Label>
            </Field.Item>
            {status === "idle" ? null : (
              <StatusIcon
                status={status}
                className="pointer-events-none absolute end-(--mystic-pad) top-[calc(0.9375rem+var(--mystic-half))] text-mystic-mute"
              />
            )}
          </FieldControl>
        )}
      </CountryList>
      {name ? (
        <input type="hidden" name={name} value={current} disabled={disabled} />
      ) : null}
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

/* Where the number stands, for the input and for the digits above it. On touch the text is 16px, or iOS zooms in */
const numberPlace =
  "ps-2 pe-(--mystic-pad) pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] tabular-nums [font-kerning:none] group-data-status/field:pe-[calc(2.625rem+var(--mystic-half))] pointer-coarse:text-base/5 rtl:ps-(--mystic-pad) rtl:pe-2 rtl:text-end rtl:group-data-status/field:ps-[calc(2.625rem+var(--mystic-half))] rtl:group-data-status/field:pe-2"

type Named = PhoneCountry & { value: string; label: string; words: string }

/** The code at the start of the field, and the countries it opens. They come out from behind the whole field. */
function CountryList({
  country,
  countries,
  first,
  label,
  searchLabel,
  empty,
  disabled,
  input,
  waits,
  onPick,
  children,
}: {
  country: PhoneCountry
  countries: readonly string[] | undefined
  first: readonly string[] | undefined
  label: string
  searchLabel: string
  empty: React.ReactNode
  disabled: boolean
  input: React.RefObject<HTMLInputElement | null>
  /** Another code is being typed, so this one steps back. */
  waits: boolean
  onPick: (country: PhoneCountry) => void
  children: (button: React.ReactNode) => React.ReactNode
}) {
  const language = useLanguage()
  const search = React.useRef<HTMLInputElement>(null)
  useTyping(search)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [highlighted, setHighlighted] = React.useState<{
    value?: string
    byKey?: boolean
  }>({})
  const [field, setField] = React.useState<HTMLElement | null>(null)
  const place = usePlace(open, field)
  const only = countries?.join(" ")
  const ahead = first?.join(" ") ?? ""

  const items = React.useMemo(() => {
    const names = new Intl.DisplayNames([language, "en"], { type: "region" })
    const wanted = only?.split(" ").flatMap((it) => phoneCountry(it) ?? [])
    const list = (wanted ?? phoneCountries).map((it): Named => {
      const label = names.of(it.country) ?? it.country
      return {
        ...it,
        value: it.country,
        label,
        words: plain(`${label} ${it.country} +${it.code}`),
      }
    })
    if (wanted) return list
    const top = ahead.toUpperCase().split(" ").reverse()
    return list.sort(
      (a, b) =>
        top.indexOf(b.country) - top.indexOf(a.country) ||
        a.label.localeCompare(b.label, language)
    )
  }, [only, ahead, language])
  const selected = items.find((it) => it.value === country.country) ?? null
  const one = items.length === 1

  const button = (
    <Combobox.Trigger
      ref={(node: HTMLElement | null) => {
        setField(
          node?.closest<HTMLElement>("[data-slot=phone-field-control]") ?? null
        )
      }}
      disabled={disabled || one}
      // The browser may know the country by another name than the server
      suppressHydrationWarning
      aria-label={`${label}: ${selected?.label ?? country.country} +${country.code}`}
      className="group/code relative flex h-full shrink-0 cursor-pointer items-center gap-1 rounded-s-[inherit] ps-(--mystic-pad) pt-[calc(1rem+var(--mystic-half))] text-inherit outline-none disabled:cursor-[inherit] pointer-coarse:text-base/5"
    >
      <span
        dir="ltr"
        className={cn(
          "rounded-(--mystic-radius-key) transition-[background-color,opacity] duration-200 group-focus-visible/code:bg-(--mystic-picked)",
          waits && "opacity-40"
        )}
      >
        <RollingNumber value={Number(country.code)}>
          {`+${country.code}`}
        </RollingNumber>
      </span>
      {one ? null : (
        <ChevronDownIcon className="size-4 text-mystic-mute transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-data-popup-open/code:rotate-180 motion-reduce:transition-none" />
      )}
    </Combobox.Trigger>
  )

  return (
    <Combobox.Root
      items={items}
      filter={(item: Named, query: string) =>
        wordsOf(query).every((word) => item.words.includes(word))
      }
      autoHighlight
      value={selected}
      onValueChange={(next: Named | null) => {
        if (next) onPick(phoneCountry(next.value)!)
      }}
      inputValue={query}
      onInputValueChange={setQuery}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setQuery("")
      }}
      // Only the rows in sight are drawn, or opening the list would drop frames
      virtualized
      onItemHighlighted={(item, { reason }) =>
        setHighlighted({
          value: (item as Named | undefined)?.value,
          byKey: reason === "keyboard",
        })
      }
    >
      {children(button)}
      <Combobox.Portal
        data-surface={place.surface}
        data-density={place.density}
        data-icons={place.icons}
        className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
      >
        <Combobox.Positioner
          anchor={field}
          align="start"
          sideOffset={place.gap}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <Combobox.Popup
            data-slot="phone-field-popup"
            aria-label={label}
            // The number is what comes next
            finalFocus={input}
            className="relative w-(--anchor-width) max-w-(--available-width) min-w-64 text-start text-sm text-mystic-ink outline-none data-ending-style:pointer-events-none"
          >
            <GrowingSheet
              open={open}
              trigger={field}
              className="rounded-(--mystic-radius-control)"
            >
              <div className="relative flex h-(--mystic-height-button) items-center">
                <SearchMark
                  searching={false}
                  className="pointer-events-none absolute start-(--mystic-pad-small) text-mystic-mute"
                />
                <Combobox.Input
                  ref={search}
                  aria-label={searchLabel}
                  placeholder={searchLabel}
                  autoComplete="off"
                  spellCheck={false}
                  className="size-full rounded-t-[inherit] bg-transparent selection:bg-mystic-ink/15 ps-[calc(2.375rem+var(--mystic-half))] pe-(--mystic-pad-small) text-sm/5 caret-mystic-ink outline-none placeholder:text-mystic-mute pointer-coarse:text-base/5 [font-kerning:none] [font-variant-ligatures:none]"
                />
              </div>
              <Combobox.Empty className="text-mystic-mute">
                <p className="px-(--mystic-pad) pt-(--mystic-pad-row) pb-(--mystic-pad-small) text-pretty">
                  {empty}
                </p>
              </Combobox.Empty>
              <div className="relative">
                <Combobox.List
                  aria-label={label}
                  className="relative [--row:calc(var(--mystic-pad-row)*2+1.25rem)] max-h-[min(16rem,calc(var(--available-height,100vh)-var(--mystic-height-button)))] overflow-y-auto overscroll-contain px-1 pb-1 outline-none [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] data-bar:pe-3 data-empty:p-0 pointer-coarse:[--row:max(2.75rem,calc(var(--mystic-pad-row)*2+1.25rem))]"
                >
                  <Highlight item={`${highlighted.value}/${query}`} />
                  <Rows
                    start={selected?.value}
                    query={query}
                    highlighted={highlighted}
                  />
                </Combobox.List>
                <ScrollBar />
              </div>
            </GrowingSheet>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

/** How many rows are drawn, and how many of them lie above the first in sight. */
const DRAWN = 28
const ABOVE = 10

function Rows({
  start,
  query,
  highlighted,
}: {
  /** The list opens with this one in the middle. */
  start: string | undefined
  query: string
  highlighted: { value?: string; byKey?: boolean }
}) {
  const shown = Combobox.useFilteredItems<Named>()
  const rows = React.useRef<HTMLDivElement>(null)
  const place = (value: string | undefined) =>
    shown.findIndex((item) => item.value === value)
  const [top, setTop] = React.useState(() => Math.max(place(start), 0))
  const [asked, setAsked] = React.useState(query)
  if (asked !== query) {
    setAsked(query)
    setTop(query ? 0 : Math.max(place(start), 0))
  }

  const from = Math.max(Math.min(top - ABOVE, shown.length - DRAWN), 0)
  const to = Math.min(from + DRAWN, shown.length)
  const at = place(highlighted.value)

  /** The list, and how high a row is in it. */
  const measure = () => {
    const list = rows.current?.parentElement
    const row = rows.current?.querySelector<HTMLElement>("[role=option]")
    return list && row ? { list, height: row.offsetHeight } : null
  }

  const goTo = React.useEffectEvent((query: string) => {
    const seen = measure()
    if (!seen) return
    const { list, height } = seen
    const index = query ? 0 : place(start)
    list.scrollTop = index * height - (list.clientHeight - height) / 2
  })
  React.useLayoutEffect(() => goTo(query), [query])

  // The keyboard takes the list along, and leaves the rows free that dissolve at its ends
  const follow = React.useEffectEvent(() => {
    const seen = highlighted.byKey && at >= 0 ? measure() : null
    if (!seen) return
    const { list, height } = seen
    list.scrollTop = Math.min(
      Math.max(list.scrollTop, (at + 1) * height + SOFT - list.clientHeight),
      at * height - SOFT
    )
  })
  React.useLayoutEffect(() => follow(), [highlighted])

  React.useEffect(() => {
    const list = rows.current?.parentElement
    if (!list) return
    const move = () => {
      const seen = measure()
      // Not at every row: there are enough above and below
      if (seen) setTop(Math.floor(seen.list.scrollTop / seen.height / 4) * 4)
    }
    list.addEventListener("scroll", move, { passive: true })
    return () => list.removeEventListener("scroll", move)
  }, [])

  // Whoever reads the list out needs the highlighted one, wherever it is
  const drawn = Array.from({ length: to - from }, (_, index) => from + index)
  if (at >= to || (at >= 0 && at < from)) drawn.push(at)

  const draw = (index: number) => {
    const item = shown[index]
    const away = index < from || index >= to
    return (
      <Combobox.Item
        key={item.value}
        value={item}
        index={index}
        aria-setsize={shown.length}
        aria-posinset={index + 1}
        style={away ? { top: `calc(${index} * var(--row))` } : undefined}
        className={cn(
          "group/item flex h-(--row) cursor-pointer items-center gap-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) text-sm/5 outline-none select-none",
          away ? "absolute" : "relative"
        )}
      >
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <span className="text-[0.8125rem]/5 text-mystic-mute tabular-nums">
          <bdi dir="ltr">+{item.code}</bdi>
        </span>
        <Tick />
      </Combobox.Item>
    )
  }

  return (
    <div
      ref={rows}
      role="presentation"
      style={{
        paddingTop: `calc(${from} * var(--row))`,
        paddingBottom: `calc(${shown.length - to} * var(--row))`,
      }}
    >
      {drawn.map(draw)}
    </div>
  )
}

/** Where the list goes on, this much of it dissolves. */
const SOFT = 32

export { PhoneField, type PhoneFieldProps }
