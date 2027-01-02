"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup as TogglesPrimitive } from "@base-ui/react/toggle-group"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"
import { useFormReset } from "@/components/mystic/field"
import { Tooltip, TooltipGroup } from "@/components/mystic/tooltip"

type ToggleOption<Value extends string = string> = {
  value: Value
  /** Always given, also with iconOnly: then it is the name of the button and its tooltip. */
  label: string
  icon?: React.ReactNode
  /** The keys that do the same, shown in the tooltip of an iconOnly group. */
  shortcut?: string
  disabled?: boolean
}

type Shared<Value extends string> = Omit<
  React.ComponentProps<"div">,
  "value" | "defaultValue" | "onChange" | "children"
> & {
  /** Names the group for screen readers. It is not shown. */
  label: string
  options: readonly ToggleOption<Value>[]
  /** Shows only the icons, and the labels as tooltips. */
  iconOnly?: boolean
  /** Fills its container and shares the width evenly. */
  fullWidth?: boolean
  disabled?: boolean
}

type ToggleGroupProps<Value extends string> = Shared<Value> &
  (
    | {
        multiple?: false
        /** One of the options. null while nothing is known yet. */
        value?: Value | null
        defaultValue?: Value | null
        onValueChange?: (value: Value) => void
        /** Sends the choice with a form. */
        name?: string
      }
    | {
        /** Each button is on or off by itself. */
        multiple: true
        value?: readonly Value[]
        defaultValue?: readonly Value[]
        onValueChange?: (value: Value[]) => void
        name?: undefined
      }
  )

/** Choices side by side. One of them, and a plate slides to it, or with `multiple` any number of them. */
function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  return props.multiple ? <Several {...props} /> : <OneOf {...props} />
}

/** The plate goes to the chosen one. For screen readers and the keyboard it is a radio group. */
function OneOf<Value extends string>({
  label,
  options,
  iconOnly,
  fullWidth,
  disabled,
  value,
  defaultValue = null,
  onValueChange,
  className,
  ref,
  ...props
}: Extract<ToggleGroupProps<Value>, { multiple?: false }>) {
  React.useEffect(keepSpeed, [])
  const well = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => well.current!)
  const knob = React.useRef<HTMLSpanElement>(null)
  const [inner, setInner] = React.useState(defaultValue)
  const current = value === undefined ? inner : value
  useFormReset(well, () => setInner(defaultValue))

  React.useLayoutEffect(() => {
    const area = well.current
    const plate = knob.current
    if (!area || !plate) return
    const find = () => area.querySelector<HTMLElement>("[data-checked]")
    const place = () => {
      const chosen = find()
      plate.style.opacity = chosen ? "1" : "0"
      if (!chosen) return
      plate.style.width = `${chosen.offsetWidth}px`
      plate.style.translate = `${chosen.offsetLeft}px 0`
    }
    const jump = () => {
      plate.style.transition = "none"
      place()
      void plate.offsetWidth
      plate.style.transition = ""
    }
    // It slides from where it can be seen. The first time it is simply there
    if (plate.style.opacity !== "1") jump()
    else place()
    area.dataset.placed = ""
    // A font that arrives, or a window that changes, moves everything at once
    let seen = area.offsetWidth
    let wide = find()?.offsetWidth
    const observer = new ResizeObserver(() => {
      const chosen = find()
      if (seen === area.offsetWidth && wide === chosen?.offsetWidth) return
      seen = area.offsetWidth
      wide = chosen?.offsetWidth
      jump()
    })
    observer.observe(area)
    for (const button of area.querySelectorAll("[role=radio]"))
      observer.observe(button)
    return () => observer.disconnect()
  }, [current, options, iconOnly, fullWidth])

  return (
    <Tips on={iconOnly}>
      <RadioGroup
        ref={well}
        data-slot="toggle-group"
        aria-label={label}
        disabled={disabled}
        value={current ?? ""}
        onValueChange={(next) => {
          setInner(next as Value)
          onValueChange?.(next as Value)
        }}
        className={cn(
          "group/one",
          wellClass,
          fullWidth && "flex w-full",
          className
        )}
        {...props}
      >
        <span
          ref={knob}
          aria-hidden="true"
          className="mystic-knob pointer-events-none absolute top-1 left-0 h-(--mystic-height-small) rounded-(--mystic-radius-small) opacity-0 [transition:translate_var(--mystic-duration)_var(--mystic-ease),width_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_ease] motion-reduce:transition-none"
        />
        {options.map((option) => (
          <Tip key={option.value} option={option} on={iconOnly}>
            <Radio.Root
              value={option.value}
              disabled={option.disabled}
              aria-label={iconOnly ? option.label : undefined}
              className={cn(
                keyClass,
                "data-checked:text-mystic-ink",
                // Until the plate has been measured, the chosen one has it itself
                "group-not-data-placed/one:data-checked:mystic-knob",
                iconOnly && "w-[calc(2.25rem+var(--mystic-step))] px-0",
                fullWidth && "flex-1"
              )}
            >
              <Face option={option} iconOnly={iconOnly} />
            </Radio.Root>
          </Tip>
        ))}
      </RadioGroup>
    </Tips>
  )
}

/** Every button that is on has a plate of its own. Those side by side melt into one. */
function Several<Value extends string>({
  label,
  options,
  iconOnly,
  fullWidth,
  disabled,
  multiple,
  value,
  defaultValue = [],
  onValueChange,
  className,
  ...props
}: Extract<ToggleGroupProps<Value>, { multiple: true }>) {
  const [inner, setInner] = React.useState<readonly Value[]>(defaultValue)
  const current = value ?? inner
  const on = options.map((option) => current.includes(option.value))

  return (
    <Tips on={iconOnly}>
      <TogglesPrimitive
        data-slot="toggle-group"
        aria-label={label}
        disabled={disabled}
        multiple={multiple}
        value={current}
        onValueChange={(next) => {
          // In the order of the options, whatever was pressed first
          const sorted = options
            .map((option) => option.value)
            .filter((value) => next.includes(value))
          setInner(sorted)
          onValueChange?.(sorted)
        }}
        className={cn(wellClass, fullWidth && "flex w-full", className)}
        {...props}
      >
        {options.map((option, index) => (
          <Tip key={option.value} option={option} on={iconOnly}>
            <Toggle
              value={option.value}
              disabled={option.disabled}
              aria-label={iconOnly ? option.label : undefined}
              className={cn(
                keyClass,
                "data-pressed:text-mystic-ink",
                iconOnly && "w-[calc(2.25rem+var(--mystic-step))] px-0",
                fullWidth && "flex-1"
              )}
            >
              <span
                aria-hidden="true"
                data-on={on[index] ? "" : undefined}
                className="mystic-melting-knob mystic-knob pointer-events-none absolute inset-y-0"
                style={
                  {
                    "--before": on[index] && on[index - 1] ? 1 : 0,
                    "--after": on[index] && on[index + 1] ? 1 : 0,
                  } as React.CSSProperties
                }
              />
              <Face option={option} iconOnly={iconOnly} />
            </Toggle>
          </Tip>
        ))}
      </TogglesPrimitive>
    </Tips>
  )
}

function Face({
  option: { icon, label },
  iconOnly,
}: {
  option: ToggleOption
  iconOnly?: boolean
}) {
  if (iconOnly) return <span className="relative flex">{icon}</span>
  return (
    <>
      {/* Where there is little room, the space at the sides goes before the words are cut. The side with an
          icon is 4px tighter */}
      <span
        aria-hidden="true"
        className={cn("min-w-0 shrink-999", icon ? "w-1" : "w-2")}
      />
      {icon ? <span className="relative me-1.5 flex">{icon}</span> : null}
      <span className="relative truncate">{label}</span>
      <span aria-hidden="true" className="w-2 min-w-0 shrink-999" />
    </>
  )
}

/** Buttons with only an icon share one tooltip that slides from one to the next. */
function Tips({ on, children }: { on?: boolean; children: React.ReactNode }) {
  return on ? <TooltipGroup>{children}</TooltipGroup> : children
}

function Tip({
  option,
  on,
  children,
}: {
  option: ToggleOption
  on?: boolean
  children: React.ReactElement
}) {
  return on ? (
    <Tooltip content={option.label} shortcut={option.shortcut}>
      {children}
    </Tooltip>
  ) : (
    children
  )
}

const wellClass =
  "mystic-well relative inline-flex h-(--mystic-height-button) w-fit max-w-full items-center rounded-(--mystic-radius-button) p-1 text-start transition-opacity duration-250 data-disabled:opacity-42"

const keyClass =
  "relative flex h-(--mystic-height-small) min-w-0 cursor-pointer items-center justify-center rounded-(--mystic-radius-small) px-1 text-sm/5 font-medium text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-250 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:z-1 focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:hover:text-mystic-mute not-in-data-disabled:data-disabled:opacity-42 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]"

export { ToggleGroup, type ToggleGroupProps, type ToggleOption }
