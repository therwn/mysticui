"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { cn } from "@/lib/utils"
import { Button } from "@/components/mystic/button"
import { markFill } from "@/components/mystic/choice"
import { ChevronRightIcon } from "@/components/mystic/icons"
import { fadeEdges, Highlight, ScrollBar, Tick } from "@/components/mystic/list"
import { GrowingSheet, useJoinedRef, usePlace } from "@/components/mystic/popup"

type MenuState = {
  open: boolean
  trigger: HTMLElement | null
  setTrigger: (trigger: HTMLElement | null) => void
  /** The row that a click or key would pick. */
  highlighted: HTMLElement | undefined
}

const MenuContext = React.createContext<MenuState>({
  open: false,
  trigger: null,
  setTrigger: () => {},
  highlighted: undefined,
})

type MenuProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: React.ReactNode
}

function Menu({
  open: ownOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: MenuProps) {
  const [inner, setInner] = React.useState(defaultOpen)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const [highlighted, setHighlighted] = React.useState<HTMLElement>()
  const open = ownOpen ?? inner
  const context = React.useMemo(
    () => ({ open, trigger, setTrigger, highlighted }),
    [open, trigger, highlighted]
  )

  return (
    <MenuPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        setInner(next)
        onOpenChange?.(next)
      }}
      onItemHighlighted={setHighlighted}
    >
      <MenuContext value={context}>{children}</MenuContext>
    </MenuPrimitive.Root>
  )
}

/** A secondary Button, or whatever you pass as `render`. */
function MenuTrigger({
  render = <Button variant="secondary" />,
  ref,
  ...props
}: MenuPrimitive.Trigger.Props & { ref?: React.Ref<HTMLElement> }) {
  const { setTrigger } = React.useContext(MenuContext)
  const joined = useJoinedRef(setTrigger, ref)
  return <MenuPrimitive.Trigger render={render} {...props} ref={joined} />
}

type MenuContentProps = Omit<
  MenuPrimitive.Popup.Props,
  "className" | "render"
> & {
  side?: "top" | "bottom" | "left" | "right"
  /** Which edge of the button it lines up with. */
  align?: "start" | "center" | "end"
  /** Keeps it this much further away, when the button lies inside a bar that the menu should clear. */
  away?: number
  /** Something larger to open below, when the button is only a part of it. */
  anchor?: HTMLElement | null
  /** Applies to the whole menu, for example its width. */
  className?: string
}

const ROWS =
  "[data-slot=menu-item], [data-slot=menu-label], [data-slot=menu-separator]"

const popup =
  "group/menu relative min-w-48 max-w-[min(20rem,var(--available-width))] text-start text-sm text-mystic-ink outline-none data-ending-style:pointer-events-none"

function MenuContent({
  side = "bottom",
  align = "start",
  anchor,
  className,
  ...props
}: MenuContentProps) {
  const { open, trigger } = React.useContext(MenuContext)
  return (
    <MenuSheet
      place={usePlace(open, anchor ?? trigger)}
      anchor={anchor}
      side={side}
      align={align}
      className={cn("min-w-[max(12rem,var(--anchor-width))]", className)}
      {...props}
    />
  )
}

/** What opens, for Menu and ContextMenu. */
function MenuSheet({
  place,
  atPoint,
  side,
  align,
  away = 0,
  anchor,
  className,
  children,
  ...props
}: MenuContentProps & {
  place: ReturnType<typeof usePlace>
  /** It opens where the pointer is, and not beside a button. */
  atPoint?: boolean
}) {
  const { open, trigger } = React.useContext(MenuContext)

  return (
    <MenuPrimitive.Portal
      data-surface={place.surface}
      data-density={place.density}
      data-icons={place.icons}
      // Above a dialog too, so that a click beside the menu closes only the menu. It starts at the
      // top of the page: from anywhere else, the focus would scroll the page before it is placed
      className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
    >
      <MenuPrimitive.Positioner
        anchor={anchor ?? undefined}
        side={side}
        align={align}
        sideOffset={atPoint ? 0 : place.gap + away}
        collisionPadding={8}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu"
          className={cn(popup, className)}
          {...props}
        >
          <GrowingSheet
            open={open}
            trigger={atPoint ? null : (anchor ?? trigger)}
            atPoint={atPoint}
            rows={ROWS}
            className="rounded-(--mystic-radius-control)"
          >
            <MenuList>{children}</MenuList>
          </GrowingSheet>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** Scrolls when the window is lower than the menu. */
function MenuList({ children }: { children: React.ReactNode }) {
  const { highlighted } = React.useContext(MenuContext)
  const list = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(() => fadeEdges(element))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="relative">
      <div
        ref={list}
        onScroll={(event) => fadeEdges(event.currentTarget)}
        className="relative max-h-[min(30rem,var(--available-height,100vh))] scroll-py-8 overflow-y-auto overscroll-contain p-1 data-bar:pe-3 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none]"
      >
        <Highlight item={highlighted} />
        {children}
      </div>
      <ScrollBar />
    </div>
  )
}

type RowProps = {
  /** Sits before the label. The labels of the other rows line up with this one. */
  icon?: React.ReactNode
  /** A second, quieter line. */
  description?: React.ReactNode
  className?: string
}

/** What a row looks like, whatever it does. The slot marks it for the motion and the highlight. */
const rowProps = (
  { icon, description, className }: RowProps,
  extra?: string
) => ({
  "data-slot": "menu-item",
  "data-icon": icon ? "" : undefined,
  className: cn(
    // One line makes a 36px row, 40px on touch. Two lines make a 52px row
    "group/item relative flex cursor-pointer items-center gap-2 rounded-(--mystic-radius-button) px-(--mystic-pad-small) py-(--mystic-pad-row) text-sm/5 outline-none pointer-coarse:min-h-11 select-none [-webkit-tap-highlight-color:transparent] group-has-data-icon/menu:not-data-icon:ps-[calc(2.125rem+var(--mystic-half))] data-disabled:cursor-not-allowed data-disabled:opacity-42 data-icon:ps-(--mystic-pad-row) [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
    description && "py-[calc(0.375rem+var(--mystic-half))]",
    extra,
    className
  ),
})

/** The label of a row with everything around it. */
function RowFace({
  icon,
  description,
  end,
  children,
}: Omit<RowProps, "className"> & {
  end?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{children}</span>
        {description ? (
          <span className="block text-[0.8125rem]/5 text-mystic-mute transition-colors duration-200 group-data-highlighted/item:text-[color-mix(in_srgb,var(--mystic-mute)_80%,var(--mystic-ink))]">
            {description}
          </span>
        ) : null}
      </span>
      {end}
    </>
  )
}

type MenuItemProps = Omit<
  MenuPrimitive.Item.Props,
  "className" | "render" | "nativeButton"
> &
  RowProps & {
    /** `danger` is for what destroys something. */
    variant?: "default" | "danger"
    /** Shown at the end of the row. Reacting to the keys is up to you. */
    shortcut?: string
    /** An icon at the end, where the keys of the other rows stand. For a menu whose rows have no icons before them. */
    endIcon?: React.ReactNode
  }

/** Does something, then the menu closes. */
function MenuItem({
  icon,
  description,
  variant = "default",
  shortcut,
  endIcon,
  className,
  children,
  ...props
}: MenuItemProps) {
  return (
    <MenuPrimitive.Item
      {...rowProps(
        { icon, description, className },
        variant === "danger" ? "text-(--mystic-danger-ink)" : undefined
      )}
      {...props}
    >
      <RowFace
        icon={icon}
        description={description}
        end={
          shortcut ? (
            <kbd className="ps-3 font-sans text-[0.8125rem]/5 text-mystic-mute">
              {shortcut}
            </kbd>
          ) : (
            endIcon
          )
        }
      >
        {children}
      </RowFace>
    </MenuPrimitive.Item>
  )
}

type MenuLinkProps = Omit<MenuPrimitive.LinkItem.Props, "className"> &
  RowProps & {
    /** This is the page that is open. It gets the check. */
    current?: boolean
  }

/** Goes to another page. A native link, or the Link of a framework as `render`. */
function MenuLink({
  icon,
  description,
  current,
  className,
  children,
  ...props
}: MenuLinkProps) {
  return (
    <MenuPrimitive.LinkItem
      closeOnClick
      aria-current={current ? "page" : undefined}
      data-checked={current ? "" : undefined}
      {...rowProps({ icon, description, className })}
      {...props}
    >
      <RowFace
        icon={icon}
        description={description}
        end={current === undefined ? null : <Tick />}
      >
        {children}
      </RowFace>
    </MenuPrimitive.LinkItem>
  )
}

type MenuCheckboxItemProps = Omit<
  MenuPrimitive.CheckboxItem.Props,
  "className" | "render" | "nativeButton" | "onCheckedChange"
> &
  RowProps & {
    onCheckedChange?: (checked: boolean) => void
    /** What shows whether it is on. A switch for what is used from now on, such as a connected app. */
    mark?: "check" | "switch"
  }

/** Turns something on or off. The menu stays open. */
function MenuCheckboxItem({
  mark = "check",
  icon,
  description,
  className,
  children,
  ...props
}: MenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      {...rowProps({ icon, description, className })}
      {...props}
    >
      <RowFace
        icon={icon}
        description={description}
        end={mark === "switch" ? <SwitchFace /> : <Tick />}
      >
        {children}
      </RowFace>
    </MenuPrimitive.CheckboxItem>
  )
}

/** A small Switch to look at. The whole row is what is pressed. */
function SwitchFace() {
  return (
    <span
      aria-hidden="true"
      className="mystic-well relative ms-2 h-5 w-8 shrink-0 rounded-[7px] [--mystic-well:var(--mystic-track)] contrast-more:shadow-[inset_0_0_0_1.5px_var(--mystic-mute)] forced-colors:border"
    >
      <span
        data-tone="primary"
        className={cn(
          markFill,
          "opacity-0 transition-opacity duration-280 group-data-checked/item:opacity-100"
        )}
      />
      <span className="mystic-knob absolute top-[3px] start-[3px] size-3.5 rounded-[4.5px] [--mystic-knob:var(--mystic-thumb)] [--way:1] [transition:translate_var(--mystic-duration)_var(--mystic-ease),background-color_.28s_ease] group-data-checked/item:translate-x-[calc(var(--way)*.75rem)] group-data-checked/item:[--mystic-knob:var(--mystic-thumb-on)] motion-reduce:transition-none rtl:[--way:-1]" />
    </span>
  )
}

const labelClass =
  "px-(--mystic-pad-small) pt-(--mystic-pad-row) pb-1 text-[0.8125rem]/5 text-mystic-mute"

type MenuRadioGroupProps<Value extends string> = {
  /** Says what is being chosen. */
  label?: React.ReactNode
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value) => void
  disabled?: boolean
  children?: React.ReactNode
}

/** One of a few. The menu stays open. */
function MenuRadioGroup<Value extends string>({
  label,
  onValueChange,
  children,
  ...props
}: MenuRadioGroupProps<Value>) {
  const labelId = React.useId()
  return (
    <MenuPrimitive.RadioGroup
      aria-labelledby={label ? labelId : undefined}
      onValueChange={(value: Value) => onValueChange?.(value)}
      {...props}
    >
      {label ? (
        <div id={labelId} data-slot="menu-label" className={labelClass}>
          {label}
        </div>
      ) : null}
      {children}
    </MenuPrimitive.RadioGroup>
  )
}

type MenuRadioItemProps = Omit<
  MenuPrimitive.RadioItem.Props,
  "className" | "render" | "nativeButton" | "value"
> &
  RowProps & { value: string }

function MenuRadioItem({
  icon,
  description,
  className,
  children,
  ...props
}: MenuRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem
      {...rowProps({ icon, description, className })}
      {...props}
    >
      <RowFace icon={icon} description={description} end={<Tick />}>
        {children}
      </RowFace>
    </MenuPrimitive.RadioItem>
  )
}

/** Rows that belong together, under a quiet heading. */
function MenuGroup({
  label,
  children,
}: {
  label: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <MenuPrimitive.Group>
      <MenuPrimitive.GroupLabel data-slot="menu-label" className={labelClass}>
        {label}
      </MenuPrimitive.GroupLabel>
      {children}
    </MenuPrimitive.Group>
  )
}

function MenuSeparator() {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className="mx-(--mystic-pad-small) my-1 h-px bg-(--mystic-edge)"
    />
  )
}

type MenuSubProps = Omit<
  MenuPrimitive.SubmenuTrigger.Props,
  "className" | "render" | "nativeButton" | "label"
> &
  RowProps & {
    /** What the row says that opens it. */
    label: string
    /** What is chosen in it now, in a word. Stands quietly at the end of the row. */
    hint?: string
  }

/** A row that opens another menu beside it. Its children are the rows of that menu. */
function MenuSub({
  label,
  hint,
  icon,
  description,
  className,
  children,
  ...props
}: MenuSubProps) {
  const [open, setOpen] = React.useState(false)
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null)
  const [highlighted, setHighlighted] = React.useState<HTMLElement>()
  const place = usePlace(open, trigger)
  const context = React.useMemo(
    () => ({ open, trigger, setTrigger, highlighted }),
    [open, trigger, highlighted]
  )

  return (
    <MenuPrimitive.SubmenuRoot
      open={open}
      onOpenChange={setOpen}
      onItemHighlighted={setHighlighted}
    >
      <MenuPrimitive.SubmenuTrigger
        ref={setTrigger}
        {...rowProps({ icon, description, className })}
        {...props}
      >
        <RowFace
          icon={icon}
          description={description}
          end={
            <span className="flex shrink-0 items-center gap-1 ps-3 text-[0.8125rem]/5 text-mystic-mute">
              {hint ? (
                <span key={hint} className="mystic-swap-in">
                  {hint}
                </span>
              ) : null}
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </span>
          }
        >
          {label}
        </RowFace>
      </MenuPrimitive.SubmenuTrigger>
      <MenuPrimitive.Portal
        data-surface={place.surface}
        data-density={place.density}
        data-icons={place.icons}
        className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
      >
        <MenuPrimitive.Positioner
          // Both sheets reach 4px past their rows: the first row lines up with the row that opened it
          alignOffset={-4}
          sideOffset={place.gap + 4}
          collisionPadding={8}
          className="z-50 outline-none"
        >
          <MenuPrimitive.Popup
            data-slot="menu"
            inert={!open}
            className={cn(
              popup,
              "mystic-sheet origin-(--transform-origin) rounded-(--mystic-radius-control) [transition:scale_var(--mystic-duration)_var(--mystic-ease),opacity_.15s_ease] data-ending-style:scale-95 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0 motion-reduce:transition-none"
            )}
          >
            <MenuContext value={context}>
              <MenuList>{children}</MenuList>
            </MenuContext>
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.SubmenuRoot>
  )
}

export {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContext,
  MenuGroup,
  MenuItem,
  MenuLink,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSheet,
  MenuSub,
  MenuTrigger,
  type MenuContentProps,
  type MenuItemProps,
  type MenuProps,
  type MenuSubProps,
}
