"use client"

import * as React from "react"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"
import { DotsIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/mystic/menu"
import { Tooltip, TooltipGroup } from "@/components/mystic/tooltip"

type Tool = {
  /** Its name, and its tooltip. */
  label: string
  icon: React.ReactNode
  /** Shows the label beside the icon. */
  showLabel?: boolean
  /** The keys that do the same, shown in the tooltip. Reacting to them is up to you. */
  shortcut?: string
  /** On or off. With it, the button is a switch. */
  pressed?: boolean
  onSelect: () => void
  disabled?: boolean
}

type ToolbarProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onSelect"
> & {
  /** What is worked on: "Text", "Picture". Not shown. */
  label: string
  /** The tools that belong together stand together, with a line to the next ones. */
  tools: readonly (readonly Tool[])[]
  /** The name of the button that holds what has no room. */
  moreLabel?: string
  disabled?: boolean
  /** Lies on its own plate. Without it, the tools lie on what is there already. */
  plate?: boolean
}

/** Tools in a row, with one stop for Tab. A patch goes from one to the next, and what has no room waits in a menu. */
function Toolbar({
  label,
  tools,
  moreLabel = "More",
  disabled,
  plate = true,
  className,
  ref,
  ...props
}: ToolbarProps) {
  React.useEffect(keepSpeed, [])
  const bar = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => bar.current!)
  const patch = React.useRef<HTMLSpanElement>(null)
  const box = React.useRef<HTMLDivElement>(null)
  const sizes = React.useRef<number[]>([])
  const all = React.useMemo(
    () =>
      tools.flatMap((group, at) =>
        group.map((tool, index) => ({ tool, starts: at > 0 && index === 0 }))
      ),
    [tools]
  )
  const [shown, setShown] = React.useState(Infinity)
  const names = all.map(({ tool }) => tool.label + tool.showLabel).join()

  // How wide each one is, is asked once while all of them are there
  React.useLayoutEffect(() => {
    const element = bar.current
    const around = box.current
    if (!element || !around) return
    const fit = () => {
      const items = [
        ...element.querySelectorAll<HTMLElement>("[data-slot=tool]"),
      ]
      // Those that are hidden keep the width they had
      items.forEach((item, index) => {
        if (item.offsetWidth) sizes.current[index] = item.offsetWidth
      })
      // It is not shown yet, such as in a closed tab. There is nothing to measure, and it asks again later
      if (!element.offsetWidth) return
      if (all.some((_, index) => !sizes.current[index]))
        return setShown(Infinity)
      const style = getComputedStyle(element)
      const gap = parseFloat(style.columnGap) || 0
      const padding =
        parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
      const width = (index: number) =>
        (sizes.current[index] ?? 0) +
        (index ? gap : 0) +
        (all[index].starts ? LINE : 0)
      let total = 0
      for (let index = 0; index < all.length; index++) total += width(index)
      // The box is as wide as all of them would be, and never wider than there is room
      around.style.width = `${Math.ceil(total + padding)}px`
      around.dataset.measured = ""
      const room = around.clientWidth - padding
      if (total <= room + 1) return setShown(Infinity)
      let used = (sizes.current[all.length] ?? 36) + gap
      let count = 0
      while (count < all.length && used + width(count) <= room + 1)
        used += width(count++)
      setShown(count)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    observer.observe(around)
    return () => observer.disconnect()
  }, [all, names])

  /** It slides from where it can be seen, and simply appears otherwise. */
  function show(target: EventTarget | null) {
    const element = patch.current
    if (!element) return
    const tool =
      target instanceof Element
        ? target.closest<HTMLElement>("[data-slot=tool]")
        : null
    if (!tool || tool.hasAttribute("data-disabled")) {
      element.style.opacity = "0"
      return
    }
    const place = () => {
      element.style.width = `${tool.offsetWidth}px`
      element.style.translate = `${tool.offsetLeft}px 0`
    }
    if (getComputedStyle(element).opacity === "0") {
      element.style.transition = "none"
      place()
      void element.offsetWidth
      element.style.transition = ""
    } else place()
    element.style.opacity = "1"
  }

  const hidden = all.slice(shown)
  return (
    <div
      ref={box}
      className={cn(
        // Until it has been measured it must not make the page wider
        "w-fit max-w-full min-w-0 not-data-measured:overflow-x-clip",
        className
      )}
    >
      <ToolbarPrimitive.Root
        ref={bar}
        data-slot="toolbar"
        aria-label={label}
        disabled={disabled}
        onPointerOver={(event) => {
          if (event.pointerType === "mouse") show(event.target)
        }}
        onPointerLeave={() => show(null)}
        className={cn(
          "relative flex w-fit items-center gap-1 text-start",
          plate && "mystic-plate rounded-(--mystic-radius-button) p-1"
        )}
        {...props}
      >
        <span
          ref={patch}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-0 bg-(--mystic-ghost-hover) h-(--mystic-height-small) rounded-(--mystic-radius-small) opacity-0 [transition:translate_var(--mystic-duration-fast)_var(--mystic-ease),width_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.15s_ease] motion-reduce:transition-none",
            plate ? "top-1" : "top-0"
          )}
        />
        <TooltipGroup>
          {all.map(({ tool, starts }, index) => {
            const away = index >= shown
            return (
              <React.Fragment key={tool.label}>
                {starts ? (
                  <ToolbarPrimitive.Separator
                    hidden={away}
                    className="mx-1 h-4 w-px shrink-0 bg-(--mystic-edge) contrast-more:bg-current"
                  />
                ) : null}
                <Tooltip
                  content={tool.label}
                  shortcut={tool.shortcut}
                  disabled={tool.showLabel && !tool.shortcut}
                  away={plate ? 4 : 0}
                >
                  <ToolbarPrimitive.Button
                    data-slot="tool"
                    data-on={tool.pressed ? "" : undefined}
                    hidden={away}
                    disabled={tool.disabled}
                    aria-label={tool.showLabel ? undefined : tool.label}
                    aria-pressed={tool.pressed}
                    onClick={tool.onSelect}
                    className={cn(
                      toolClass,
                      tool.showLabel && "gap-2 ps-2 pe-3"
                    )}
                  >
                    {tool.pressed === undefined ? null : (
                      <span
                        aria-hidden="true"
                        className="mystic-highlight absolute inset-0 scale-80 rounded-[inherit] opacity-0 [transition:scale_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.15s_ease] in-data-on:scale-100 in-data-on:opacity-100 motion-reduce:transition-none"
                      />
                    )}
                    <span className="relative flex">{tool.icon}</span>
                    {tool.showLabel ? (
                      <span className="relative">{tool.label}</span>
                    ) : null}
                  </ToolbarPrimitive.Button>
                </Tooltip>
              </React.Fragment>
            )
          })}
          {hidden.length ? (
            <Menu>
              <MenuTrigger
                render={
                  <ToolbarPrimitive.Button
                    data-slot="tool"
                    aria-label={moreLabel}
                    className={toolClass}
                  >
                    <DotsIcon className="relative" />
                  </ToolbarPrimitive.Button>
                }
              />
              <MenuContent align="end">
                {hidden.map(({ tool, starts }, index) => {
                  const row = {
                    icon: tool.icon,
                    disabled: tool.disabled || disabled,
                  }
                  return (
                    <React.Fragment key={tool.label}>
                      {starts && index ? <MenuSeparator /> : null}
                      {tool.pressed === undefined ? (
                        <MenuItem
                          {...row}
                          shortcut={tool.shortcut}
                          onClick={tool.onSelect}
                        >
                          {tool.label}
                        </MenuItem>
                      ) : (
                        <MenuCheckboxItem
                          {...row}
                          checked={tool.pressed}
                          onCheckedChange={tool.onSelect}
                        >
                          {tool.label}
                        </MenuCheckboxItem>
                      )}
                    </React.Fragment>
                  )
                })}
              </MenuContent>
            </Menu>
          ) : null}
        </TooltipGroup>
      </ToolbarPrimitive.Root>
    </div>
  )
}

/** A line and the room beside it. */
const LINE = 13

const toolClass =
  "relative flex h-(--mystic-height-small) min-w-[calc(2.25rem+var(--mystic-step))] shrink-0 cursor-pointer items-center justify-center rounded-(--mystic-radius-small) text-sm/5 font-medium text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:z-1 focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:opacity-42 data-disabled:hover:text-mystic-mute data-on:text-mystic-ink data-popup-open:text-mystic-ink [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 [&[hidden]]:hidden pointer-coarse:after:absolute pointer-coarse:after:-inset-y-1.5 pointer-coarse:after:-inset-x-0.5"

export { Toolbar, type Tool, type ToolbarProps }
