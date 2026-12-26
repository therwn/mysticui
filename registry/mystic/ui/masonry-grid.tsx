"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springOf, springTo } from "@/lib/mystic-motion"

type MasonryGridProps = React.ComponentProps<"ul"> & {
  /** What is in it, such as "Pictures". Not shown. */
  label?: string
  /** No column gets narrower than this, in pixels. How many there are follows from the room. */
  minWidth?: number
  /** Between them, across and down, in pixels. */
  gap?: number
}

/** Things of different heights, side by side without holes. Each goes to the column that is shortest so far. */
function MasonryGrid({
  label,
  minWidth = 220,
  gap = 12,
  className,
  style,
  children,
  ref,
  ...props
}: MasonryGridProps) {
  const grid = React.useRef<HTMLUListElement>(null)
  React.useImperativeHandle(ref, () => grid.current!)
  const last = React.useRef<{
    width: number
    order: string
    places: Map<Element, { x: number; y: number }>
  }>(null)
  const items = React.Children.toArray(children)
  const order = items
    .map((item) => (React.isValidElement(item) ? item.key : null))
    .join()

  React.useLayoutEffect(() => {
    const element = grid.current
    if (!element) return
    let frame = 0

    const lay = () => {
      const cards = [
        ...element.querySelectorAll<HTMLElement>(":scope > li:not([inert])"),
      ]
      const width = element.clientWidth
      if (!width) return
      const many = Math.max(1, Math.floor((width + gap) / (minWidth + gap)))
      element.style.gridTemplateColumns = `repeat(${many}, minmax(0, 1fr))`
      // They all lie in one row of the grid and are pushed down in it, so the grid is as high as the longest column
      cards.forEach((card, index) => {
        card.style.gridRow = "1"
        card.style.gridColumn = String((index % many) + 1)
      })
      // Everything is read before anything is placed
      const heights = cards.map((card) => card.offsetHeight)
      const ends = new Array<number>(many).fill(0)
      const spots = heights.map((height) => {
        // A column has to be clearly shorter, or the order would jump for a pixel
        let column = 0
        for (let one = 1; one < many; one++)
          if (ends[one] < ends[column] - 1) column = one
        const top = ends[column]
        ends[column] += height + gap
        return { column, top }
      })
      cards.forEach((card, index) => {
        card.style.gridColumn = String(spots[index].column + 1)
        card.style.marginTop = `${spots[index].top}px`
      })

      const was = last.current
      const step = (width + gap) / many
      const places = new Map<Element, { x: number; y: number }>(
        cards.map((card, index) => [
          card,
          { x: spots[index].column * step, y: spots[index].top },
        ])
      )
      last.current = { width, order, places }
      // Only what comes, goes or changes its order moves. While the window is pulled, everything just follows
      if (!was || was.width !== width || prefersReducedMotion()) return
      const rtl = getComputedStyle(element).direction === "rtl" ? -1 : 1
      const spring = springOf(element)
      // What is gone leaves a copy that dissolves where it was, below the others
      was.places.forEach((place, card) => {
        if (places.has(card) || !(card instanceof HTMLElement)) return
        const copy = card.cloneNode(true) as HTMLElement
        copy.inert = true
        copy.setAttribute("aria-hidden", "true")
        copy.style.cssText = `position:absolute;z-index:-1;top:${place.y}px;inset-inline-start:${place.x}px;width:${step - gap}px`
        element.append(copy)
        const leaves = copy.animate(
          { opacity: [1, 0], scale: [1, 0.96] },
          { duration: 180, easing: "ease-out", fill: "both" }
        )
        leaves.finished.then(
          () => copy.remove(),
          () => copy.remove()
        )
      })
      cards.forEach((card) => {
        const now = places.get(card)!
        const before = was.places.get(card)
        if (!before) {
          if (was.order !== order)
            springTo(
              card,
              { scale: [0.94, 1], opacity: [0, 1] },
              undefined,
              spring
            )
          return
        }
        const x = (before.x - now.x) * rtl
        const y = before.y - now.y
        if (Math.abs(x) + Math.abs(y) > 1)
          springTo(
            card,
            { translate: [`${x}px ${y}px`, "0 0"] },
            undefined,
            spring
          )
      })
    }
    lay()

    // Pictures that arrive and text that breaks anew change a height
    const sizes = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(lay)
    })
    sizes.observe(element)
    for (const card of element.children)
      if (!card.hasAttribute("inert")) sizes.observe(card)
    return () => {
      cancelAnimationFrame(frame)
      sizes.disconnect()
    }
  }, [order, gap, minWidth])

  return (
    <ul
      ref={grid}
      data-slot="masonry-grid"
      aria-label={label}
      className={cn("relative isolate grid w-full items-start", className)}
      style={{
        ...style,
        columnGap: gap,
        // Before the script is there, it is a grid with holes
        rowGap: gap,
        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minWidth}px), 1fr))`,
      }}
      {...props}
    >
      {items.map((item, index) => (
        <li
          key={(React.isValidElement(item) && item.key) || index}
          className="min-w-0"
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

export { MasonryGrid, type MasonryGridProps }
