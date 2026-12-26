"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/mystic-language"
import {
  amountOf,
  fillMoney,
  guessMoney,
  moneySigns,
  numberOf,
  readMoney,
  writeMoney,
} from "@/lib/mystic-money"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  useFormReset,
  type FieldStatus,
} from "@/components/mystic/field"
import { ChevronDownIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/mystic/menu"
import { StatusIcon } from "@/components/mystic/status-icon"
import { TypedText } from "@/components/mystic/typed-text"

type CurrencyFieldProps = Omit<
  React.ComponentProps<"input">,
  | "type"
  | "value"
  | "defaultValue"
  | "onChange"
  | "className"
  | "size"
  | "placeholder"
> & {
  /** Rests inside the field and moves up when there is something to read below it. */
  label: React.ReactNode
  /** The amount in whole units: 12.5 are twelve euros fifty. null is an empty field. */
  value?: number | null
  defaultValue?: number | null
  /** On every key. null when it was emptied. */
  onValueChange?: (value: number | null) => void
  /** Three letters: "EUR". */
  currency?: string
  defaultCurrency?: string
  /** Those to choose from. Without them the currency is fixed. */
  currencies?: readonly string[]
  onCurrencyChange?: (currency: string) => void
  /** The name the chosen currency is sent under in a form. The amount goes under `name`. */
  currencyName?: string
  /** Names the list of currencies. */
  currencyLabel?: string
  /** Without cents, for amounts that are always round. */
  whole?: boolean
  /** The language that says how it is written. Without it, that of the page. */
  locale?: string
  message?: React.ReactNode
  status?: FieldStatus
  /** Applies to the whole field, for example its width. */
  className?: string
}

/** Takes an amount of money, and writes it like the language does while it is typed. */
function CurrencyField({
  label,
  value,
  defaultValue = null,
  onValueChange,
  currency: givenCurrency,
  defaultCurrency,
  currencies,
  onCurrencyChange,
  currencyName,
  currencyLabel = "Currency",
  whole = false,
  locale,
  message: ownMessage,
  status: ownStatus = "idle",
  name,
  required,
  disabled,
  readOnly,
  className,
  ref,
  onKeyDown,
  onBlur,
  ...props
}: CurrencyFieldProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const root = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => input.current!)
  const language = useLanguage(locale)

  const first = defaultCurrency ?? currencies?.[0] ?? "USD"
  const [innerCurrency, setInnerCurrency] = React.useState(first)
  const currency = givenCurrency ?? innerCurrency
  const signs = React.useMemo(() => {
    const signs = moneySigns(language, currency)
    return whole ? { ...signs, digits: 0 } : signs
  }, [language, currency, whole])
  const { digits, decimal } = signs

  const start = amountOf(value === undefined ? defaultValue : value, digits)
  // What is typed is more than its number: "12." is not finished yet
  const [draft, setDraft] = React.useState(start)
  const known = value === undefined || value === null ? null : Math.abs(value)
  const amount =
    value === undefined || numberOf(draft) === known
      ? draft
      : amountOf(value, digits)
  const shown = writeMoney(amount, signs)

  /** Digits behind the cursor, with the decimal sign. Those before it can get a comma more. */
  const behind = React.useRef<number>(null)
  useFormReset(root, () => {
    setDraft(amountOf(defaultValue, digits))
    setInnerCurrency(first)
  })

  const counts = (sign: string) => sign === decimal || /\d/.test(sign)

  React.useLayoutEffect(() => {
    const field = input.current
    let left = behind.current
    behind.current = null
    if (!field || left === null || document.activeElement !== field) return
    let at = shown.length
    while (at > 0 && left > 0) if (counts(shown[--at])) left--
    field.setSelectionRange(at, at)
  })

  function change(next: string) {
    setDraft(next)
    if (numberOf(next) !== numberOf(amount)) onValueChange?.(numberOf(next))
  }

  function type(event: React.ChangeEvent<HTMLInputElement>) {
    const { value: typed, selectionStart } = event.target
    const at = selectionStart ?? typed.length
    const { data, inputType } = event.nativeEvent as InputEvent
    const after = [...typed.slice(at)].filter(counts).length
    behind.current = after
    // Nobody has to type the signs between the thousands. So a dot and a comma both mean the cents
    if (data === "." || data === ",") {
      const rest = typed.slice(0, at - 1) + typed.slice(at)
      const had = rest.includes(decimal)
      if (had || !digits) {
        // It is there already, and the cursor only goes past it
        if (typed[at] === decimal) behind.current = after - 1
        // Without a new text React puts back the old one, and the cursor to its end
        event.target.value = shown
        return place(event.target, behind.current)
      }
      const cut = (text: string) => text.replace(/\D/g, "")
      const cents = cut(typed.slice(at)).slice(0, digits)
      behind.current = cents.length
      return change(
        readMoney(
          `${cut(typed.slice(0, at - 1)) || 0}${decimal}${cents}`,
          signs
        )
      )
    }
    const copied = !inputType || /paste|drop|replacement/i.test(inputType)
    const next = copied ? guessMoney(typed, signs) : readMoney(typed, signs)
    behind.current = Math.min(after, next.length)
    change(next)
  }

  function place(field: HTMLInputElement, after: number | null) {
    let left = after ?? 0
    let at = shown.length
    while (at > 0 && left > 0) if (counts(shown[--at])) left--
    field.setSelectionRange(at, at)
  }

  function pick(next: string) {
    setInnerCurrency(next)
    const parts = whole ? 0 : moneySigns(language, next).digits
    const [units, cents] = amount.split(".")
    // The yen has no cents
    const kept =
      parts && cents !== undefined ? `${units}.${cents.slice(0, parts)}` : units
    change(parts ? fillMoney(kept, parts) : kept)
    onCurrencyChange?.(next)
  }

  const symbol = signs.symbol
  const seen =
    "opacity-0 transition-opacity duration-200 group-has-[input:focus]/field:opacity-100 group-data-filled/field:opacity-100"

  return (
    <Field.Root
      ref={root}
      data-slot="currency-field"
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="currency-field-control"
        data-filled={amount ? "" : undefined}
        status={status}
        disabled={disabled}
        className="flex text-sm/5"
      >
        {signs.before ? (
          <Sign
            text={symbol + signs.space}
            className={cn(
              line,
              "shrink-0 ps-(--mystic-pad) text-mystic-mute rtl:hidden",
              seen
            )}
          />
        ) : null}
        <div className="relative min-w-0 flex-1 rounded-[inherit]">
          <Field.Control
            className={cn(
              line,
              !signs.before && "ps-(--mystic-pad)",
              // The digits are drawn above it, so they can move
              "absolute inset-0 size-full rounded-[inherit] bg-transparent pe-(--mystic-pad) text-transparent caret-mystic-ink outline-none selection:text-transparent disabled:cursor-not-allowed"
            )}
            // An amount runs from left to right in every language
            dir="ltr"
            autoComplete="off"
            inputMode={digits ? "decimal" : "numeric"}
            {...props}
            ref={input}
            type="text"
            required={required}
            aria-required={required || undefined}
            aria-busy={status === "loading" || undefined}
            readOnly={readOnly}
            value={shown}
            onChange={type}
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
              onKeyDown?.(event)
              const field = event.currentTarget
              const { selectionStart: from, selectionEnd: to } = field
              const back = event.key === "Backspace"
              if (event.defaultPrevented || from === null || from !== to) return
              if ((!back && event.key !== "Delete") || readOnly) return
              const beside = shown[back ? from - 1 : from]
              if (!beside || /\d/.test(beside)) return
              const next = back ? from - 1 : from + 1
              if (beside === decimal) {
                // Without it, 12.50 would become 1250. So it stays as long as there is something behind it
                if (
                  from >= shown.length ||
                  !/\d/.test(shown.slice(back ? from : next))
                )
                  return
                event.preventDefault()
                return field.setSelectionRange(next, next)
              }
              // The sign between the thousands would be back at once. So the digit beside it goes
              event.preventDefault()
              const cut = back ? next - 1 : next
              const text = shown.slice(0, cut) + shown.slice(cut + 1)
              behind.current = [...shown.slice(back ? from : cut + 1)].filter(
                counts
              ).length
              change(readMoney(text, signs))
            }}
            onBlur={(event: React.FocusEvent<HTMLInputElement>) => {
              onBlur?.(event)
              setDraft(fillMoney(amount, digits))
            }}
          />
          <TypedText
            text={shown}
            input={input}
            fromEnd
            className={cn(
              line,
              !signs.before && "ps-(--mystic-pad)",
              "pe-(--mystic-pad)"
            )}
            // From right to left the amount stands at the right edge, and the symbol behind it
            lead={
              <span className={cn("hidden text-mystic-mute rtl:inline", seen)}>
                {symbol + (signs.space || "\u00a0")}
              </span>
            }
            rest={
              <span className={cn("text-mystic-mute", seen)}>
                {amount ? null : (
                  <span className="opacity-60">
                    {writeMoney(fillMoney("0", digits), signs)}
                  </span>
                )}
                {signs.before ? null : (
                  <span className="rtl:hidden">{signs.space + symbol}</span>
                )}
              </span>
            }
          />
        </div>
        {status === "idle" ? null : (
          <StatusIcon
            status={status}
            className={cn(
              "pointer-events-none mt-[calc(0.9375rem+var(--mystic-half))] shrink-0 text-mystic-mute",
              currencies ? "me-3" : "me-(--mystic-pad)"
            )}
          />
        )}
        {currencies ? (
          <Currencies
            label={currencyLabel}
            language={language}
            currency={currency}
            currencies={currencies}
            disabled={disabled || readOnly || status === "loading"}
            onPick={pick}
          />
        ) : null}
        <Field.Label
          className={cn(
            fieldLabel,
            "group-data-status/field:max-w-[calc(100%-3.75rem)] group-has-[input:focus]/field:-translate-y-2 group-has-[input:focus]/field:scale-[.857] group-has-[input:focus]/field:not-group-data-[status=error]/field:text-mystic-ink group-data-filled/field:-translate-y-2 group-data-filled/field:scale-[.857]",
            currencies &&
              "max-w-[calc(100%-6rem)] group-data-status/field:max-w-[calc(100%-7.5rem)]"
          )}
        >
          {label}
        </Field.Label>
      </FieldControl>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={numberOf(amount) ?? ""}
          disabled={disabled}
        />
      ) : null}
      {currencyName ? (
        <input
          type="hidden"
          name={currencyName}
          value={currency}
          disabled={disabled}
        />
      ) : null}
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

/* Where the amount stands, for the input, for the digits above it and for the symbol. On touch the text is 16px, or
   iOS zooms the page in */
const line =
  "pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.375rem+var(--mystic-half))] tabular-nums [font-kerning:none] rtl:text-end pointer-coarse:text-base/5"

/** The symbol before the amount. Another one can be wider, and pushes the amount instead of making it jump. */
function Sign({ text, className }: { text: string; className?: string }) {
  const element = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef<{ text: string; width: number }>(null)

  React.useLayoutEffect(() => {
    const sign = element.current
    if (!sign) return
    const before = last.current
    const width = sign.offsetWidth
    last.current = { text, width }
    if (!before || before.text === text || prefersReducedMotion()) return
    springTo(sign, { width: [`${before.width}px`, `${width}px`] })
    sign.firstElementChild?.animate(
      { opacity: [0, 1] },
      { duration: 220, easing: "ease-out" }
    )
  }, [text])

  return (
    <span
      ref={element}
      aria-hidden="true"
      className={cn(
        "pointer-events-none flex items-center overflow-x-clip leading-[normal] whitespace-pre",
        className
      )}
    >
      <span>{text}</span>
    </span>
  )
}

/** The currency at the end of the field, and the others in a menu below it. */
function Currencies({
  label,
  language,
  currency,
  currencies,
  disabled,
  onPick,
}: {
  label: string
  language: string
  currency: string
  currencies: readonly string[]
  disabled?: boolean
  onPick: (currency: string) => void
}) {
  const [open, setOpen] = React.useState(false)
  const names = React.useMemo(
    () => new Intl.DisplayNames([language, "en"], { type: "currency" }),
    [language]
  )

  return (
    <Menu open={open} onOpenChange={setOpen}>
      <MenuTrigger
        disabled={disabled}
        aria-label={`${label}: ${currency}`}
        render={<button type="button" />}
        data-inner=""
        className="group/code relative me-2 mt-2 flex h-(--mystic-height-small) shrink-0 cursor-pointer items-center gap-1 rounded-(--mystic-radius-small) ps-2 pe-1 text-[0.8125rem]/5 font-medium text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 disabled:cursor-not-allowed data-popup-open:text-mystic-ink pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
      >
        {currency}
        <ChevronDownIcon className="size-4 transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-data-popup-open/code:rotate-180 motion-reduce:transition-none" />
      </MenuTrigger>
      <MenuContent align="end" aria-label={label}>
        <MenuRadioGroup
          value={currency}
          onValueChange={(next) => {
            onPick(next)
            setOpen(false)
          }}
        >
          {currencies.map((code) => (
            <MenuRadioItem key={code} value={code}>
              <span className="inline-block w-10 text-mystic-mute">{code}</span>
              {names.of(code)}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}

export { CurrencyField, type CurrencyFieldProps }
