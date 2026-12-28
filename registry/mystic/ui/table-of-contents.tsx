"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { fadeEdges, ScrollBar } from "@/components/mystic/list"

type TableOfContentsItem = {
  /** The id of the heading on the page. */
  id: string
  title: string
  /** 1 for a part of the one before it. */
  depth?: 0 | 1
}

type TableOfContentsProps = Omit<
  React.ComponentProps<"nav">,
  "children" | "title"
> & {
  /** The headings in their order. Without them, the h2 and h3 with an id are read from the page. */
  items?: readonly TableOfContentsItem[]
  /** Where to look for the headings, as a selector. */
  within?: string
  /** Stands above the list, and names it. */
  title?: string
}

/** The headings of a long page, and a mark that slides to the one that is being read. */
function TableOfContents({
  items: given,
  within = "main",
  title = "On this page",
  className,
  ...props
}: TableOfContentsProps) {
  const titleId = React.useId()
  const list = React.useRef<HTMLUListElement>(null)
  const [found, setFound] = React.useState<readonly TableOfContentsItem[]>([])
  const items = given ?? found
  const [current, setCurrent] = React.useState<string>()
  /**
   * A press leads somewhere, and the headings on the way do not count. At the end of a page its heading may not come
   * up to the top, but it is still the one that was meant.
   */
  const goal = React.useRef<"on the way" | "there">(null)
  const ids = items.map(({ id }) => id).join("\n")

  React.useEffect(() => {
    if (given) return
    const area = document.querySelector(within)
    if (!area) return
    const read = () => {
      const next = [...area.querySelectorAll("h2[id], h3[id]")].map(
        (heading) => ({
          id: heading.id,
          title: heading.textContent.trim(),
          depth: heading.tagName === "H3" ? (1 as const) : (0 as const),
        })
      )
      const same = (last: readonly TableOfContentsItem[]) =>
        JSON.stringify(last) === JSON.stringify(next)
      setFound((last) => (same(last) ? last : next))
    }
    read()
    const changes = new MutationObserver(read)
    changes.observe(area, { childList: true, subtree: true })
    return () => changes.disconnect()
  }, [given, within])

  React.useEffect(() => {
    if (!ids) return
    let frame = 0
    const look = () => {
      frame = 0
      const headings = ids
        .split("\n")
        .flatMap((id) => document.getElementById(id) ?? [])
      const here = readingOf(headings)
      setCurrent(here)
    }
    const ask = () => {
      if (goal.current === "on the way") return
      goal.current = null
      frame ||= requestAnimationFrame(look)
    }
    const arrive = () => {
      if (goal.current) goal.current = "there"
    }
    // Somebody scrolls on their own again
    const free = () => {
      goal.current = null
    }
    ask()
    // Also for a part of the page that scrolls by itself
    document.addEventListener("scroll", ask, { capture: true, passive: true })
    document.addEventListener("scrollend", arrive, { capture: true })
    window.addEventListener("wheel", free, { passive: true })
    window.addEventListener("touchmove", free, { passive: true })
    window.addEventListener("resize", ask)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("scroll", ask, { capture: true })
      document.removeEventListener("scrollend", arrive, { capture: true })
      window.removeEventListener("wheel", free)
      window.removeEventListener("touchmove", free)
      window.removeEventListener("resize", ask)
    }
  }, [ids])

  // A list that is longer than its place goes along
  React.useEffect(() => {
    const row = list.current
      ?.querySelector<HTMLElement>("[aria-current]")
      ?.closest("li")
    const box = list.current
    if (!row || !box || box.scrollHeight <= box.clientHeight) return
    const top = row.offsetTop
    if (top > box.scrollTop + 40 && top < box.scrollTop + box.clientHeight - 72)
      return
    box.scrollTo({
      top: top - box.clientHeight / 2,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    })
  }, [current])

  if (!items.length) return null

  return (
    <nav
      data-slot="table-of-contents"
      aria-labelledby={titleId}
      className={cn(
        "flex min-h-0 flex-col text-start text-[0.8125rem]/5",
        className
      )}
      {...props}
    >
      <p id={titleId} className="shrink-0 pb-2 font-medium">
        {title}
      </p>
      <div className="relative flex min-h-0 flex-col">
        <ul
          ref={list}
          onScroll={(event) => fadeEdges(event.currentTarget)}
          className="relative min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:none] data-bar:[mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)]"
        >
          <Mark current={current} ids={ids} />
          {items.map(({ id, title, depth }) => (
            <li key={id} data-id={id}>
              <a
                href={`#${encodeURIComponent(id)}`}
                aria-current={current === id ? "location" : undefined}
                onClick={(event) => {
                  const heading = document.getElementById(id)
                  if (
                    !heading ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey
                  )
                    return
                  event.preventDefault()
                  goal.current = "on the way"
                  setCurrent(id)
                  history.pushState(
                    history.state,
                    "",
                    `#${encodeURIComponent(id)}`
                  )
                  heading.scrollIntoView({
                    behavior: prefersReducedMotion() ? "auto" : "smooth",
                  })
                  // The next Tab goes on from there
                  if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1
                  heading.style.outline = "none"
                  heading.focus({ preventScroll: true })
                }}
                className={cn(
                  "relative block rounded-(--mystic-radius-key) py-[calc(0.25rem+var(--mystic-half))] ps-4 pe-3 text-pretty text-mystic-mute outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 aria-[current]:text-mystic-ink pointer-coarse:py-3",
                  depth === 1 && "ps-7"
                )}
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
        <ScrollBar quiet />
      </div>
    </nav>
  )
}

/** A thin line beside the list, and the part of it that belongs to the heading being read. */
function Mark({ current, ids }: { current: string | undefined; ids: string }) {
  const mark = React.useRef<HTMLSpanElement>(null)
  const line = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    const piece = mark.current
    const rail = line.current
    const list = piece?.parentElement?.parentElement
    if (!piece || !rail || !list) return
    const place = () => {
      const rows = [...list.querySelectorAll<HTMLElement>("li[data-id]")]
      const last = rows.at(-1)
      const row = rows.find(({ dataset }) => dataset.id === current)
      // As long as the rows, also where they scroll
      if (last) rail.style.height = `${last.offsetTop + last.offsetHeight}px`
      piece.style.opacity = row ? "1" : "0"
      if (!row) return
      const fresh = !piece.style.height
      if (fresh) piece.style.transition = "none"
      piece.style.translate = `0 ${row.offsetTop + 6}px`
      piece.style.height = `${row.offsetHeight - 12}px`
      if (!fresh) return
      void piece.offsetWidth
      piece.style.transition = ""
    }
    place()
    const sizes = new ResizeObserver(place)
    sizes.observe(list)
    return () => sizes.disconnect()
  }, [current, ids])

  return (
    <li aria-hidden="true" role="presentation" className="contents">
      <span
        ref={line}
        className="absolute start-0 top-0 w-px bg-(--mystic-guide)"
      />
      <span
        ref={mark}
        className="absolute start-0 top-0 w-0.5 rounded-full bg-mystic-ink forced-colors:bg-[Highlight] opacity-0 [transition:translate_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_ease] motion-reduce:transition-none"
      />
    </li>
  )
}

/** The last heading that has reached the top. At the end of the page the last one that can be seen. */
function readingOf(headings: HTMLElement[]) {
  if (!headings.length) return undefined
  const box = scrollerOf(headings[0])
  const whole = box === document.scrollingElement
  const start = whole ? 0 : box.getBoundingClientRect().top
  const end = box.scrollTop + box.clientHeight >= box.scrollHeight - 2
  if (end && box.scrollTop > 0) {
    const last = headings.filter(
      (heading) =>
        heading.getBoundingClientRect().top < start + box.clientHeight
    )
    return last.at(-1)?.id
  }
  const margin = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) || 0
  const line = start + margin + Math.min(box.clientHeight * 0.18, 120)
  const above = headings.filter(
    (heading) => heading.getBoundingClientRect().top <= line
  )
  return (above.at(-1) ?? headings[0]).id
}

function scrollerOf(element: Element): Element {
  for (let box = element.parentElement; box; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box)
    if (
      /auto|scroll/.test(overflowY) &&
      box.scrollHeight > box.clientHeight &&
      box !== document.body
    )
      return box
  }
  return document.scrollingElement ?? document.documentElement
}

export { TableOfContents, type TableOfContentsItem, type TableOfContentsProps }
