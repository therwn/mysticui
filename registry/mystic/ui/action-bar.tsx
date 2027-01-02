"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { keepSpeed } from "@/lib/mystic-motion"
import { CloseIcon } from "@/components/mystic/icons"
import { fadeSides } from "@/components/mystic/list"
import { RollingNumber } from "@/components/mystic/rolling-number"

type ActionBarProps = {
  /** How many are selected. The bar is there from one on. */
  count: number
  /** Takes the selection back. The cross and Escape call it. */
  onClear: () => void
  /** The words at the start. */
  countText?: (count: number) => string
  /** Names the bar for screen readers. */
  label?: string
  clearLabel?: string
  /**
   * `window` lies at the bottom of the window. `container` at the bottom of the nearest box with a position,
   * for a list that scrolls by itself.
   */
  position?: "window" | "container"
  /** What can be done with all of them: up to four small Buttons. */
  children: React.ReactNode
  /** Applies to the bar. */
  className?: string
}

/** Comes up when something is selected, with what can be done with all of it. Goes right after the list. */
function ActionBar({
  count: given,
  onClear,
  countText = (count) => `${count} selected`,
  label = "Actions for the selection",
  clearLabel = "Clear the selection",
  position = "window",
  children: actions,
  className,
}: ActionBarProps) {
  React.useEffect(keepSpeed, [])
  const open = given > 0
  const guard = React.useRef<HTMLSpanElement>(null)
  const bar = React.useRef<HTMLDivElement>(null)
  /** Where the keyboard was before it came into the bar. */
  const origin = React.useRef<HTMLElement>(null)
  /** Set while the keyboard only passes the guard on its way out. */
  const passing = React.useRef(false)
  const [scope, setScope] = React.useState<Scope>({})

  // On its way out it still says what it said, also when the actions depend on the selection
  const [last, setLast] = React.useState({ count: given, actions })
  if (open && (last.count !== given || last.actions !== actions))
    setLast({ count: given, actions })
  const { count } = last

  // It stays on the page until it is out of sight
  const [there, setThere] = React.useState(open)
  if (open && !there) setThere(true)
  React.useEffect(() => {
    if (open || !there) return
    const timer = setTimeout(() => setThere(false), 420)
    return () => clearTimeout(timer)
  }, [open, there])

  React.useLayoutEffect(() => {
    if (open) return setScope(scopeOf(guard.current))
    // The button that was pressed goes away with the bar
    if (!bar.current?.contains(document.activeElement)) return
    // If its row has gone too, the list it belongs to is still there
    const back = origin.current?.isConnected
      ? origin.current
      : guard.current?.previousElementSibling?.querySelector<HTMLElement>(
          "button, a[href], input:not([aria-hidden]), [tabindex='0']"
        )
    back?.focus({ preventScroll: true })
  }, [open])

  const clear = React.useEffectEvent(onClear)
  React.useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      const at = event.target as Element
      if (event.key !== "Escape" || event.defaultPrevented) return
      // What lies above the page closes first, and a field has its own use for the key
      if (at.closest(inOverlay) || document.querySelector(overlays)) return
      if (at.matches("input:not([type=checkbox], [type=radio]), textarea"))
        return
      clear()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  const stops = () =>
    [
      ...(bar.current?.querySelectorAll<HTMLElement>(
        "button, a[href], input, [tabindex]"
      ) ?? []),
    ].filter(
      (stop) => stop.tabIndex >= 0 && !stop.matches(":disabled, [inert] *")
    )

  const inWindow = position === "window"
  const content = there ? (
    <div
      data-slot="action-bar-place"
      data-open={open ? "" : undefined}
      // A toast reads it, and makes room
      data-over={position}
      data-surface={inWindow ? scope.surface : undefined}
      data-density={inWindow ? scope.density : undefined}
      data-icons={inWindow ? scope.icons : undefined}
      className={cn(
        "pointer-events-none @container inset-x-0 z-40 flex justify-center px-4",
        inWindow
          ? "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom),calc(var(--mystic-below,0px)+0.5rem))] text-mystic-ink"
          : "absolute bottom-4",
        inWindow && scope.theme
      )}
    >
      <div
        ref={bar}
        data-slot="action-bar"
        role="region"
        aria-label={label}
        inert={!open}
        onFocus={(event) => {
          const from = event.relatedTarget
          if (from instanceof HTMLElement && !bar.current?.contains(from))
            origin.current = from
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return
          // It lies at the end of the page, but for the keyboard it comes right after the list
          const all = stops()
          const end = event.shiftKey ? all[0] : all.at(-1)
          if (event.target !== end) return
          passing.current = true
          guard.current?.focus({ preventScroll: true })
          passing.current = false
        }}
        className={cn(
          "mystic-sheet pointer-events-auto flex h-(--mystic-height-control) max-w-full min-w-0 items-center gap-1 rounded-(--mystic-radius-control) p-2 text-start text-sm/5 [--away:calc(100%+2rem)]",
          "[transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_ease] motion-reduce:transition-none",
          open
            ? "starting:translate-y-(--away) starting:opacity-0"
            : "translate-y-(--away) opacity-0 [transition-delay:0s,.12s]",
          className
        )}
      >
        <span className="shrink-0 ps-2 pe-3 font-medium whitespace-nowrap">
          <RollingNumber value={count}>{countText(count)}</RollingNumber>
        </span>
        <span
          aria-hidden="true"
          className="h-5 w-px shrink-0 bg-(--mystic-sheet-edge)"
        />
        <Actions>{last.actions}</Actions>
        <button
          type="button"
          aria-label={clearLabel}
          onClick={onClear}
          className="relative grid size-(--mystic-height-small) shrink-0 cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"
        >
          <CloseIcon />
        </button>
      </div>
    </div>
  ) : null

  return (
    <>
      <span
        ref={guard}
        data-slot="action-bar-guard"
        tabIndex={open ? 0 : -1}
        aria-hidden="true"
        className="sr-only"
        onFocus={(event) => {
          if (passing.current) return
          const from = event.relatedTarget
          const all = stops()
          // From further down the page it is entered at its end
          const back =
            from instanceof Node &&
            event.currentTarget.compareDocumentPosition(from) &
              Node.DOCUMENT_POSITION_FOLLOWING
          const next = back ? all.at(-1) : all[0]
          // At the end of a box it may lie below the window
          next?.focus({ preventScroll: inWindow })
          if (from instanceof HTMLElement && !bar.current?.contains(from))
            origin.current = from
        }}
      />
      <span role="status" className="sr-only">
        {open ? countText(given) : null}
      </span>
      {inWindow && content ? createPortal(content, document.body) : content}
    </>
  )
}

/**
 * With little room, a button that has an icon shows only that. Where it is still not enough, the row goes on
 * sideways.
 */
function Actions({ children }: { children: React.ReactNode }) {
  const row = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const element = row.current
    if (!element) return
    const observer = new ResizeObserver(() => fadeSides(element))
    observer.observe(element)
    for (const child of element.children) observer.observe(child)
    return () => observer.disconnect()
  }, [children])

  return (
    <div
      ref={row}
      onScroll={(event) => fadeSides(event.currentTarget)}
      className={cn(
        "mystic-inlay mystic-fade-sides -my-2 flex min-w-0 items-center gap-1 overflow-x-auto overscroll-x-contain py-2 ps-1 [scrollbar-width:none]",
        "@max-md:*:data-icon:px-[calc((var(--mystic-height-small)-1rem)/2)] @max-md:[&>[data-icon]>[data-slot=button-icon]+span]:sr-only"
      )}
    >
      {children}
    </div>
  )
}

const inOverlay =
  "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]"
const overlays =
  "[data-slot=dialog][data-open], [data-slot=drawer][data-open], [data-slot=menu][data-open], [data-slot=popover][data-open]"

export { ActionBar, type ActionBarProps }
