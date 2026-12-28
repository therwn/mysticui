"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/mystic/icons"
import { RollingNumber, RollingSign } from "@/components/mystic/rolling-number"

type PaginationProps = Omit<
  React.ComponentProps<"nav">,
  "children" | "onChange"
> & {
  /** The page that is shown, from 1. */
  page: number
  /** How many pages there are. */
  count: number
  onPageChange?: (page: number) => void
  /** Makes links of the pages, so each has an address of its own. */
  href?: (page: number) => string
  /** The Link of a framework, for the links. */
  link?: React.ElementType
  /** What it goes through, for screen readers. */
  label?: string
  previousLabel?: string
  nextLabel?: string
  /** The name of one page for screen readers. */
  pageLabel?: (page: number) => string
  /** What it says on a phone, where the numbers have no room. */
  summary?: (page: number, count: number) => string
}

/**
 * Always as wide as before: the numbers change in their places, and the plate slides to the page that
 * is shown. So the arrows stay under the pointer, however often they are pressed.
 */
function Pagination({
  page,
  count: given,
  onPageChange,
  href,
  link: Link = "a",
  label = "Pages",
  previousLabel = "Previous page",
  nextLabel = "Next page",
  pageLabel = (page) => `Page ${page}`,
  summary = (page, count) => `${page} / ${count}`,
  className,
  ...props
}: PaginationProps) {
  // With one page it stays, with both arrows off, so nothing jumps while a list is filtered
  const count = Math.max(given, 1)
  const places = React.useRef<HTMLUListElement>(null)
  const shown = placesOf(page, count)
  const current = shown.indexOf(page)

  // The page that was pressed may have moved on to another place. The keyboard goes with it
  React.useLayoutEffect(() => {
    const list = places.current
    const active = document.activeElement
    if (!list?.contains(active) || active?.ariaCurrent === "page") return
    list
      .querySelector<HTMLElement>("[aria-current=page]")
      ?.focus({ preventScroll: true })
  }, [page])

  const press = (target: number) => (event: React.MouseEvent) => {
    if (target < 1 || target > count) return event.preventDefault()
    // A link that opens in a new tab leaves this page as it is
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    if (target !== page) onPageChange?.(target)
  }

  const step = (target: number, name: string, back?: boolean) => {
    const off = target < 1 || target > count
    const shared = {
      "aria-label": name,
      "aria-disabled": off || undefined,
      onClick: press(target),
      className: cn(
        key,
        "w-(--mystic-height-small) text-mystic-mute hover:text-mystic-ink aria-disabled:cursor-not-allowed aria-disabled:opacity-38 aria-disabled:hover:text-mystic-mute",
        // Away from the numbers, which are right beside it
        back
          ? "pointer-coarse:after:-start-[calc(.75rem-var(--mystic-step))]"
          : "pointer-coarse:after:-end-[calc(.75rem-var(--mystic-step))]"
      ),
      children: back ? (
        <ChevronLeftIcon className="rtl:-scale-x-100" />
      ) : (
        <ChevronRightIcon className="rtl:-scale-x-100" />
      ),
    }
    return href && !off ? (
      <Link href={href(target)} rel={back ? "prev" : "next"} {...shared} />
    ) : (
      <button type="button" {...shared} />
    )
  }

  return (
    <nav
      data-slot="pagination"
      aria-label={label}
      className={cn(
        "mystic-well flex h-(--mystic-height-button) w-fit max-w-full items-center rounded-(--mystic-radius-button) p-1 text-sm/5 text-mystic-ink",
        className
      )}
      {...props}
    >
      {step(page - 1, previousLabel, true)}
      <span
        aria-live="polite"
        className="flex min-w-20 justify-center px-2 sm:hidden"
      >
        <RollingNumber value={page}>{summary(page, count)}</RollingNumber>
      </span>
      <ul
        ref={places}
        className="relative hidden sm:flex"
        style={
          {
            // Room for the longest number in every place
            "--place": `calc(${Math.max(1, String(count).length - 1) * 0.5 + 1.5}rem + var(--mystic-step))`,
          } as React.CSSProperties
        }
      >
        <li
          aria-hidden="true"
          className={cn(
            "mystic-knob pointer-events-none absolute inset-y-0 start-0 w-(--place) rounded-(--mystic-radius-small) transition-[translate,opacity] duration-(--mystic-duration) ease-mystic [--way:1] motion-reduce:transition-none rtl:[--way:-1]",
            current < 0 && "opacity-0"
          )}
          style={{
            translate: `calc(var(--place) * ${Math.max(current, 0)} * var(--way)) 0`,
          }}
        />
        {shown.map((target, place) => {
          const here = target === page
          const face = (
            <RollingSign value={page}>
              {target === null ? "…" : String(target)}
            </RollingSign>
          )
          return (
            <li key={place} className="relative w-(--place)">
              {target === null ? (
                <span
                  aria-hidden="true"
                  className={cn(key, "cursor-default text-mystic-mute")}
                >
                  {face}
                </span>
              ) : (
                React.createElement(
                  href ? Link : "button",
                  {
                    ...(href ? { href: href(target) } : { type: "button" }),
                    "aria-label": pageLabel(target),
                    "aria-current": here ? "page" : undefined,
                    onClick: press(target),
                    className: cn(
                      key,
                      "hover:text-mystic-ink",
                      here ? "font-medium" : "text-mystic-mute"
                    ),
                  },
                  face
                )
              )}
            </li>
          )
        })}
      </ul>
      {step(page + 1, nextLabel)}
    </nav>
  )
}

const key =
  "relative flex h-(--mystic-height-small) w-full shrink-0 cursor-pointer items-center justify-center rounded-(--mystic-radius-small) outline-0 outline-(--mystic-ring) transition-[color,opacity] duration-250 select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]"

/** The number in each place, or null where some are left out. There are never more than seven. */
function placesOf(page: number, count: number): (number | null)[] {
  const run = (from: number, to: number) =>
    Array.from({ length: Math.max(to - from + 1, 0) }, (_, at) => from + at)
  if (count <= 7) return run(1, count)
  if (page <= 4) return [...run(1, 5), null, count]
  if (page >= count - 3) return [1, null, ...run(count - 4, count)]
  return [1, null, page - 1, page, page + 1, null, count]
}

export { Pagination, type PaginationProps }
