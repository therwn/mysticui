"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"

type BottomBarProps = Omit<React.ComponentProps<"nav">, "aria-label"> & {
  /** Names the menu for screen readers. */
  label?: string
  /**
   * `window` lies at the bottom of the window. `container` at the bottom of the nearest box with a position, for a
   * screen inside of a page.
   */
  position?: "window" | "container"
  /** Three to five BottomBarItems. */
  children: React.ReactNode
}

/** The main places of an app on a phone, where the thumb is. The patch slides to the one that is chosen. */
function BottomBar({
  label = "Main",
  position = "window",
  className,
  children,
  ...props
}: BottomBarProps) {
  const bar = React.useRef<HTMLElement>(null)
  const inWindow = position === "window"

  // What else comes up from the bottom, such as a toast, reads how much room it has to leave
  React.useEffect(() => {
    const element = bar.current
    if (!element || !inWindow) return
    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      const { offsetHeight } = element
      if (offsetHeight)
        root.style.setProperty("--mystic-below", `${offsetHeight}px`)
      else root.style.removeProperty("--mystic-below")
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      root.style.removeProperty("--mystic-below")
    }
  }, [inWindow])

  return (
    <nav
      ref={bar}
      data-slot="bottom-bar"
      aria-label={label}
      className={cn(
        "pointer-events-none inset-x-0 bottom-0 z-30 px-3 pb-3",
        inWindow
          ? "fixed pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          : "absolute",
        className
      )}
      {...props}
    >
      <Row>{children}</Row>
    </nav>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  const row = React.useRef<HTMLDivElement>(null)
  const patch = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const root = row.current
    const piece = patch.current
    if (!root || !piece) return
    let last: Element | null = null
    let slide: Animation | undefined

    const place = () => {
      const target = root.querySelector<HTMLElement>("[aria-current]")
      piece.style.opacity = target ? "1" : "0"
      if (!target) {
        last = null
        return
      }
      const moves = last !== null && last !== target
      const from = moves ? piece.getBoundingClientRect() : null
      piece.style.left = `${target.offsetLeft}px`
      piece.style.width = `${target.offsetWidth}px`
      last = target
      if (!from || prefersReducedMotion()) return
      slide?.cancel()
      const way = from.left - piece.getBoundingClientRect().left
      slide = springTo(piece, {
        translate: [`${way}px 0`, "0 0"],
        width: [`${from.width}px`, `${target.offsetWidth}px`],
      })
    }
    place()
    const changes = new MutationObserver(place)
    changes.observe(root, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-current"],
    })
    const sizes = new ResizeObserver(place)
    sizes.observe(root)
    return () => {
      changes.disconnect()
      sizes.disconnect()
    }
  }, [])

  return (
    <div
      ref={row}
      className="mystic-sheet pointer-events-auto relative isolate mx-auto flex h-[calc(3.5rem+var(--mystic-step))] max-w-md rounded-(--mystic-radius-toast) p-1"
    >
      <span
        ref={patch}
        aria-hidden="true"
        className="mystic-highlight pointer-events-none absolute inset-y-1 -z-1 rounded-(--mystic-radius-control) opacity-0 transition-opacity duration-200"
      />
      {children}
    </div>
  )
}

type BottomBarItemProps = Omit<React.ComponentProps<"a">, "ref"> & {
  /** From `@/components/mystic/icons`. */
  icon: React.ReactNode
  /** One word. */
  children: React.ReactNode
  /** This is the place that is open. One of them is. */
  active?: boolean
  /** How many are new there. Zero is not shown, and above 99 it says so. */
  count?: number
  /** What screen readers hear about the count. */
  countText?: (count: number) => string
  /** The link of your router: `<Link href="/" />`. Without it and without `href` it is a button. */
  render?: useRender.RenderProp
  ref?: React.Ref<HTMLElement>
}

function BottomBarItem({
  icon,
  active,
  count = 0,
  countText = (count) => `${count} new`,
  href,
  render,
  className,
  children,
  ref,
  ...props
}: BottomBarItemProps) {
  return useRender({
    render: render ?? (href === undefined ? <button type="button" /> : <a />),
    ref,
    props: {
      "data-slot": "bottom-bar-item",
      ...(href === undefined ? undefined : { href }),
      "aria-current": active ? "page" : undefined,
      ...props,
      className: cn(
        "flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-(--mystic-radius-control) text-mystic-mute outline-0 -outline-offset-2 outline-(--mystic-ring) [transition:color_.2s_ease,scale_var(--mystic-duration)_var(--mystic-ease)] select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 active:scale-95 aria-[current]:text-mystic-ink motion-reduce:transition-none",
        className
      ),
      children: (
        <>
          <span className="relative flex">
            {icon}
            <Count count={count} text={countText} />
          </span>
          <span className="max-w-full truncate px-1 text-[0.6875rem]/4 font-medium">
            {children}
          </span>
        </>
      ),
    },
  })
}

/** Sits at the corner of the icon, and pops in when there is something new. */
function Count({
  count,
  text,
}: {
  count: number
  text: (count: number) => string
}) {
  const [last, setLast] = React.useState(count)
  if (count > 0 && last !== count) setLast(count)

  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "absolute start-[calc(100%-0.5rem)] -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-mystic-ink px-1 text-[0.625rem]/none font-semibold text-mystic-canvas tabular-nums [transition:scale_var(--mystic-duration)_var(--mystic-ease),opacity_.15s_ease] motion-reduce:transition-none",
          count <= 0 && "scale-40 opacity-0"
        )}
      >
        {last > 99 ? "99+" : last || null}
      </span>
      {count > 0 ? <span className="sr-only">{text(count)}, </span> : null}
    </>
  )
}

export {
  BottomBar,
  BottomBarItem,
  type BottomBarItemProps,
  type BottomBarProps,
}
