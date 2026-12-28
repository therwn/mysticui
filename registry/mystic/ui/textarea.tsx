"use client"

import * as React from "react"
import { Field } from "@base-ui/react/field"

import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { cn } from "@/lib/utils"
import {
  FieldControl,
  fieldLabel,
  FieldMessage,
  useFieldState,
  type FieldStatus,
} from "@/components/mystic/field"
import { StatusIcon } from "@/components/mystic/status-icon"

type TextareaProps = Omit<
  React.ComponentProps<"textarea">,
  "className" | "rows" | "cols" | "maxLength" | "defaultValue" | "value"
> & {
  /** Rests on the first line and moves up when there is something to read below it. */
  label: React.ReactNode
  /** One line under the field: help, or what the status means. Makes its own room. */
  message?: React.ReactNode
  status?: FieldStatus
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Lines it shows when empty. */
  rows?: number
  /** Grows with the text up to here, then scrolls. */
  maxRows?: number
  /** Counts the characters. More can be typed, so that a pasted text is not cut. Check it yourself. */
  limit?: number
  /** Lies below the words and is as large as the field. MentionField marks the names there. */
  behind?: React.ReactNode
  /** Applies to the whole field, for example its width. */
  className?: string
}

function Textarea({
  label,
  message: ownMessage,
  status: ownStatus = "idle",
  value,
  defaultValue = "",
  onValueChange,
  onChange,
  rows = 3,
  maxRows = 10,
  limit,
  behind,
  id,
  name,
  disabled,
  placeholder,
  className,
  ...props
}: TextareaProps) {
  const { status, message } = useFieldState(name, ownStatus, ownMessage)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const text = value ?? inner
  useOutsideWrites(field, setInner)
  const over = limit !== undefined && text.length > limit
  // 22px for the label, 14px below the text, and a line for the counter
  const around =
    limit === undefined
      ? "36px + var(--mystic-step)"
      : "54px + var(--mystic-half)"

  return (
    <Field.Root
      data-slot="textarea"
      name={name}
      disabled={disabled}
      invalid={status === "error"}
      className={cn("text-start", className)}
    >
      <FieldControl
        data-slot="textarea-control"
        status={status}
        disabled={disabled}
        className="grid h-auto overflow-clip"
      >
        <Sizer text={text} rows={rows} maxRows={maxRows} around={around}>
          {behind}
          <Field.Control
            ref={field}
            id={id}
            value={value}
            defaultValue={value === undefined ? defaultValue : undefined}
            placeholder={placeholder || " "}
            aria-busy={status === "loading" || undefined}
            render={
              <textarea
                {...props}
                onChange={(event) => {
                  onChange?.(event)
                  setInner(event.target.value)
                  onValueChange?.(event.target.value)
                }}
              />
            }
            className={cn(
              "peer absolute inset-0 block size-full resize-none scroll-pt-[calc(1.375rem+var(--mystic-half))] scroll-pb-[calc(0.875rem+var(--mystic-half))] rounded-[inherit] bg-transparent px-(--mystic-pad) pt-[calc(1.375rem+var(--mystic-half))] pb-[calc(0.875rem+var(--mystic-half))] text-inherit caret-mystic-ink outline-none not-focus:transition-[color] not-focus:delay-120 not-focus:duration-150 not-focus:placeholder-shown:text-transparent motion-reduce:transition-none [scrollbar-color:var(--mystic-highlight)_transparent] [scrollbar-width:thin] placeholder:text-mystic-mute placeholder:opacity-0 placeholder:transition-opacity placeholder:duration-200 group-data-status/field:pe-[calc(2.625rem+var(--mystic-half))] focus:placeholder:opacity-85 disabled:cursor-not-allowed",
              // Text that scrolls away fades out below the label and above the counter
              limit === undefined
                ? "[mask-image:linear-gradient(transparent_calc(18px+var(--mystic-half)),#000_calc(26px+var(--mystic-half)))]"
                : "pb-8 scroll-pb-8 [mask-image:linear-gradient(transparent_calc(18px+var(--mystic-half)),#000_calc(26px+var(--mystic-half)),#000_calc(100%-32px),transparent_calc(100%-24px))]"
            )}
          />
          <Field.Label
            className={cn(
              fieldLabel,
              "group-data-status/field:max-w-[calc(100%-3.75rem)] peer-focus:-translate-y-2 peer-focus:scale-[.857] peer-focus:not-group-data-[status=error]/field:text-mystic-ink peer-not-placeholder-shown:-translate-y-2 peer-not-placeholder-shown:scale-[.857]"
            )}
          >
            {label}
          </Field.Label>
          {limit === undefined ? null : (
            <Field.Description
              render={<span />}
              className={cn(
                "pointer-events-none absolute end-(--mystic-pad) bottom-2 text-xs/4 text-mystic-mute tabular-nums transition-colors duration-250",
                over && "text-mystic-error"
              )}
            >
              {text.length}/{limit}
            </Field.Description>
          )}
          {status === "idle" ? null : (
            <StatusIcon
              status={status}
              className="pointer-events-none absolute top-[calc(0.9375rem+var(--mystic-half))] end-(--mystic-pad) text-mystic-mute"
            />
          )}
        </Sizer>
      </FieldControl>
      <FieldMessage status={status}>{message}</FieldMessage>
    </Field.Root>
  )
}

/** A form library, or a form that is reset, writes into the element without an event. */
function useOutsideWrites(
  field: React.RefObject<HTMLTextAreaElement | null>,
  onWrite: (value: string) => void
) {
  React.useLayoutEffect(() => {
    if (field.current) onWrite(field.current.value)
  })

  React.useEffect(() => {
    const form = field.current?.form
    if (!form) return
    // The new value is there only after the event
    const read = () =>
      requestAnimationFrame(() => {
        if (field.current) onWrite(field.current.value)
      })
    form.addEventListener("reset", read)
    return () => form.removeEventListener("reset", read)
  }, [field, onWrite])
}

/** Follows the height of the text on the spring. A copy of the text, that nobody sees, says how high that is. */
function Sizer({
  text,
  rows,
  maxRows,
  around,
  className,
  children,
}: {
  text: string
  rows: number
  maxRows: number
  /** The space above and below the text, as a sum in CSS. */
  around: string
  /** For the copy: the space that the text has at its sides. */
  className?: string
  children: React.ReactNode
}) {
  const copy = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState<number>()

  React.useLayoutEffect(() => {
    const element = copy.current
    if (!element) return
    const measure = () => setHeight(element.offsetHeight)
    measure()
    // A narrower field breaks the lines elsewhere
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [text])

  return (
    <div
      style={{
        height: `clamp(${rows}lh + ${around}, ${height ?? 0}px + ${around}, ${Math.max(rows, maxRows)}lh + ${around})`,
      }}
      // On touch the text is 16px, or iOS zooms the page in
      className="text-sm/5 pointer-coarse:text-base/6 transition-[height] duration-(--mystic-duration-fast) ease-mystic motion-reduce:transition-none"
    >
      <div
        ref={copy}
        aria-hidden="true"
        className={cn(
          "invisible absolute inset-x-0 top-0 px-(--mystic-pad) break-words whitespace-pre-wrap group-data-status/field:pe-[calc(2.625rem+var(--mystic-half))]",
          className
        )}
      >
        {/* An empty last line counts too */}
        {text}&#8203;
      </div>
      {children}
    </div>
  )
}

/**
 * A text that was not typed, such as an idea that was picked, is written from its start to its end. Only the text
 * itself moves. Nothing else lies above it on the way, so it can be read from the first moment.
 */
function comeIn(field: HTMLTextAreaElement) {
  if (prefersReducedMotion()) return
  const { direction, maskImage } = getComputedStyle(field)
  const rtl = direction === "rtl"
  const own = maskImage === "none" ? "linear-gradient(#000,#000)" : maskImage
  const edge = `linear-gradient(${rtl ? -98 : 98}deg,#000 40%,transparent 60%)`
  const wide = "100% 100%, 250% 100%"
  field.animate(
    {
      maskImage: [`${own}, ${edge}`, `${own}, ${edge}`],
      maskSize: [wide, wide],
      maskRepeat: ["no-repeat", "no-repeat"],
      maskComposite: ["intersect", "intersect"],
      maskPosition: [`0 0, ${rtl ? 0 : 100}% 0`, `0 0, ${rtl ? 100 : 0}% 0`],
    },
    { duration: 640, easing: "cubic-bezier(.3,.1,.4,1)" }
  )
  springTo(field, { translate: ["0 .5rem", "0 0"] })
}

export {
  comeIn,
  Sizer,
  Textarea,
  type FieldStatus as TextareaStatus,
  type TextareaProps,
}
