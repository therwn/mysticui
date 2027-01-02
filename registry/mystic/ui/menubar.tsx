"use client"

import * as React from "react"
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"
import { Menu, MenuContent, MenuTrigger } from "@/components/mystic/menu"

type MenubarProps = Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** What the menus are for, such as "Document". Not shown. */
  label: string
  disabled?: boolean
}

/** The menus of a desktop app. Once one is open, the others open as the pointer or the arrow keys reach them. */
function Menubar({
  label,
  disabled,
  className,
  children,
  ref,
  ...props
}: MenubarProps) {
  React.useEffect(keepSpeed, [])
  const bar = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => bar.current!)
  const patch = React.useRef<HTMLSpanElement>(null)

  /** Under the pointer, or under the one that is open. It slides from where it can be seen. */
  const show = React.useCallback((over?: HTMLElement | null) => {
    const element = patch.current
    const open = bar.current?.querySelector<HTMLElement>("[data-popup-open]")
    const target = open ?? over
    if (!element) return
    if (!target || target.hasAttribute("data-disabled")) {
      element.style.opacity = "0"
      return
    }
    const place = () => {
      element.style.width = `${target.offsetWidth}px`
      element.style.translate = `${target.offsetLeft}px 0`
    }
    if (getComputedStyle(element).opacity === "0") {
      element.style.transition = "none"
      place()
      void element.offsetWidth
      element.style.transition = ""
    } else place()
    element.style.opacity = "1"
  }, [])

  React.useEffect(() => {
    const element = bar.current
    if (!element) return
    const watch = new MutationObserver(() =>
      show(element.querySelector<HTMLElement>("[role=menuitem]:hover"))
    )
    watch.observe(element, {
      subtree: true,
      attributeFilter: ["data-popup-open"],
    })
    return () => watch.disconnect()
  }, [show])

  return (
    <MenubarPrimitive
      ref={bar}
      data-slot="menubar"
      aria-label={label}
      disabled={disabled}
      onPointerOver={(event) => {
        if (event.pointerType !== "mouse") return
        show(
          event.target instanceof Element
            ? event.target.closest<HTMLElement>("[role=menuitem]")
            : null
        )
      }}
      onPointerLeave={() => show(null)}
      className={cn("relative flex w-fit max-w-full items-center", className)}
      {...props}
    >
      <span
        ref={patch}
        aria-hidden="true"
        className="mystic-highlight pointer-events-none absolute top-0 left-0 h-(--mystic-height-small) rounded-(--mystic-radius-small) opacity-0 [transition:translate_var(--mystic-duration-fast)_var(--mystic-ease),width_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.15s_ease] motion-reduce:transition-none"
      />
      {children}
    </MenubarPrimitive>
  )
}

type MenubarMenuProps = {
  /** One word: "File". */
  label: string
  /** Heavier, for the name of the app at the start. */
  strong?: boolean
  disabled?: boolean
  /** The rows of Menu: MenuItem, MenuCheckboxItem, MenuSub, MenuSeparator. */
  children: React.ReactNode
}

/** One word of the bar, and the menu below it. */
function MenubarMenu({ label, strong, disabled, children }: MenubarMenuProps) {
  return (
    <Menu>
      <MenuTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            className={cn(
              "relative h-(--mystic-height-small) shrink-0 cursor-default rounded-(--mystic-radius-small) px-(--mystic-pad-small) text-sm/5 whitespace-nowrap text-mystic-ink outline-0 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:z-1 focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:opacity-42 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-1.5",
              strong ? "font-semibold" : "font-medium"
            )}
          />
        }
      >
        {label}
      </MenuTrigger>
      <MenuContent>{children}</MenuContent>
    </Menu>
  )
}

export { Menubar, MenubarMenu, type MenubarMenuProps, type MenubarProps }
