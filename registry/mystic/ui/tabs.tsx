"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"
import { keepSpeed, prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { fadeSides } from "@/components/mystic/list"

type TabsProps = Omit<
  React.ComponentProps<typeof TabsPrimitive.Root>,
  "className" | "orientation" | "render" | "onValueChange"
> & {
  onValueChange?: (value: string) => void
  className?: string
}

/** How high the content was seen right before the tab changed. It may still have been growing. */
const HeightContext = React.createContext<React.RefObject<number | null>>({
  current: null,
})

/** The row of tabs and their contents. Every content lies in the same cell, so they can cross. */
function Tabs({ className, onValueChange, ...props }: TabsProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const height = React.useRef<number>(null)

  return (
    <HeightContext value={height}>
      <TabsPrimitive.Root
        ref={root}
        data-slot="tabs"
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] justify-items-start gap-y-5 text-start",
          className
        )}
        onValueChange={(value) => {
          height.current =
            root.current?.querySelector<HTMLElement>(
              ":scope > [data-slot=tabs-content]:not([inert])"
            )?.offsetHeight ?? null
          onValueChange?.(value as string)
        }}
        {...props}
      />
    </HeightContext>
  )
}

type TabsListProps = Omit<
  React.ComponentProps<typeof TabsPrimitive.List>,
  "className" | "render"
> & {
  /** Fills its container and shares the width evenly. */
  fullWidth?: boolean
  className?: string
}

/** The well stays whole. What moves in it dissolves at the side where the row goes on. */
function TabsList({
  fullWidth = false,
  className,
  children,
  onScroll,
  ...props
}: TabsListProps) {
  React.useEffect(keepSpeed, [])
  const well = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const row = well.current?.firstElementChild
    if (!(row instanceof HTMLElement)) return
    const observer = new ResizeObserver(() => {
      // Another density makes the tabs wider, and the chosen one would end up in the part that dissolves
      const chosen = row.querySelector<HTMLElement>("[role=tab][data-active]")
      if (chosen) reveal(chosen, "instant")
      fadeSides(row)
    })
    observer.observe(row)
    // The row keeps its width when a font arrives, but its tabs do not
    for (const tab of row.children) observer.observe(tab)
    return () => observer.disconnect()
  }, [children])

  return (
    <div
      ref={well}
      className={cn(
        "mystic-well max-w-full rounded-(--mystic-radius-button) pointer-coarse:flow-root",
        fullWidth && "w-full",
        className
      )}
    >
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-full-width={fullWidth ? "" : undefined}
        activateOnFocus
        onScroll={(event) => {
          onScroll?.(event)
          fadeSides(event.currentTarget)
        }}
        // The base brings the active tab into view, and has to stop short of the 56px that dissolve
        // What scrolls cuts off what is outside of it. On touch it is as high as the place that takes the press
        className="group/tabs relative isolate flex scroll-px-14 overflow-x-auto overscroll-x-contain rounded-[inherit] p-1 mystic-fade-sides [scrollbar-width:none] pointer-coarse:my-[calc(var(--mystic-half)-.125rem)] pointer-coarse:py-[calc(.375rem-var(--mystic-half))]"
        {...props}
      >
        {children}
        {/* After the tabs, because its script looks for the chosen one while the page is still being read */}
        <TabsPrimitive.Indicator
          renderBeforeHydration
          className="mystic-knob absolute top-1 left-0 -z-1 h-(--mystic-height-small) w-(--active-tab-width) translate-x-(--active-tab-left) rounded-(--mystic-radius-small) [transition:translate_var(--mystic-duration)_var(--mystic-ease),width_var(--mystic-duration)_var(--mystic-ease)] motion-reduce:transition-none pointer-coarse:top-[calc(.375rem-var(--mystic-half))]"
        />
      </TabsPrimitive.List>
    </div>
  )
}

type TabsTriggerProps = Omit<
  React.ComponentProps<typeof TabsPrimitive.Tab>,
  "className" | "render" | "value"
> & { value: string; className?: string }

function TabsTrigger({
  className,
  onClick,
  onFocus,
  ...props
}: TabsTriggerProps) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      // Safari does not focus a button on click
      onClick={(event) => {
        onClick?.(event)
        reveal(event.currentTarget)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        reveal(event.currentTarget)
      }}
      className={cn(
        "relative flex h-(--mystic-height-small) shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-(--mystic-radius-small) px-(--mystic-pad-small) text-sm/5 font-medium whitespace-nowrap text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-250 select-none [-webkit-tap-highlight-color:transparent] group-data-full-width/tabs:min-w-0 group-data-full-width/tabs:flex-1 hover:text-mystic-ink focus-visible:outline-2 data-active:text-mystic-ink data-disabled:cursor-not-allowed data-disabled:opacity-42 data-disabled:hover:text-mystic-mute [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]",
        className
      )}
      {...props}
    />
  )
}

/** In a row that is wider than the screen, brings the chosen tab to the middle. */
function reveal(tab: HTMLElement, behavior?: ScrollBehavior) {
  const list = tab.closest<HTMLElement>("[data-slot=tabs-list]")
  if (!list || list.scrollWidth <= list.clientWidth) return
  list.scrollTo({
    left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2,
    behavior: behavior ?? (prefersReducedMotion() ? "auto" : "smooth"),
  })
}

type TabsContentProps = Omit<
  React.ComponentProps<typeof TabsPrimitive.Panel>,
  "className" | "render" | "value"
> & { value: string; className?: string }

/** Comes in from the side of its tab, while the height goes from the old content to the new one. */
function TabsContent({ className, children, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "col-start-1 row-start-2 w-full min-w-0 rounded-(--mystic-radius-key) outline-0 outline-offset-4 outline-(--mystic-ring) [transition:opacity_.24s_ease,translate_var(--mystic-duration)_var(--mystic-ease)] focus-visible:outline-2 motion-reduce:transition-none",
        "data-starting-style:opacity-0 data-[activation-direction=left]:data-starting-style:-translate-x-3 data-[activation-direction=right]:data-starting-style:translate-x-3",
        // The one that leaves gives up its room at once. If it is opened again on the way out, it takes it back
        "[&[data-ending-style][inert]]:h-0 data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-160 data-[activation-direction=left]:data-ending-style:translate-x-3 data-[activation-direction=right]:data-ending-style:-translate-x-3",
        className
      )}
      render={(panel) => <Panel {...panel} />}
      {...props}
    >
      {children}
    </TabsPrimitive.Panel>
  )
}

function Panel({ ref, ...props }: React.ComponentProps<"div">) {
  const open = !props.inert
  const element = React.useRef<HTMLDivElement>(null)
  const seenRef = React.use(HeightContext)

  React.useLayoutEffect(() => {
    const panel = element.current
    if (!open || !panel) return
    // Nobody leaves when the page has just opened, and then nothing moves
    const leaving = panel.parentElement?.querySelector(
      ":scope > [data-slot=tabs-content][data-ending-style][inert]"
    )
    const from = seenRef.current ?? leaving?.scrollHeight
    seenRef.current = null
    if (!leaving || from === undefined || prefersReducedMotion()) return

    const motion = springTo(panel, {
      height: [`${from}px`, `${panel.offsetHeight}px`],
      overflowY: ["clip", "clip"],
    })
    return () => motion.cancel()
  }, [open, seenRef])

  return (
    <div
      ref={(node) => {
        element.current = node
        if (typeof ref === "function") return ref(node)
        if (ref) ref.current = node
      }}
      {...props}
    />
  )
}

export {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsTriggerProps,
}
