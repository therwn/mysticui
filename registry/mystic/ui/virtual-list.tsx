"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ScrollBar } from "@/components/mystic/list"

type VirtualListHandle = {
  /** Brings a row into sight, also one that was never drawn. */
  scrollTo: (index: number, align?: "start" | "center" | "end") => void
}

type VirtualListProps<Item> = Omit<
  React.ComponentProps<"div">,
  "children" | "ref"
> & {
  /** What is in it, such as "Customers". Not shown. */
  label: string
  items: readonly Item[]
  /** Something that never changes for an item, such as its id. Without it, its place. */
  itemKey?: (item: Item, index: number) => React.Key
  /** About how high a row is. Each one is measured when it is seen, so they may differ. */
  rowHeight?: number
  /** One row. Only those that can be seen are drawn. */
  children: (item: Item, index: number) => React.ReactNode
  /** Called when the last rows come near, to load more. */
  onEnd?: () => void
  ref?: React.Ref<VirtualListHandle>
  /** Applies to the list. Give it its height here, such as `h-96`. */
  className?: string
}

/** Any number of rows without a wait, because only those are drawn that can be seen. */
function VirtualList<Item>({
  label,
  items,
  itemKey,
  rowHeight = 40,
  children,
  onEnd,
  ref,
  className,
  ...props
}: VirtualListProps<Item>) {
  const list = React.useRef<HTMLDivElement>(null)
  const count = items.length
  const keyOf = (index: number): React.Key =>
    itemKey ? itemKey(items[index], index) : index

  // The real heights, as far as they are known
  const [known, setKnown] = React.useState<ReadonlyMap<React.Key, number>>(
    () => new Map()
  )
  const [view, setView] = React.useState({ top: 0, height: 0 })

  // Where each row begins, and at the end how high all of them are
  const starts = new Float64Array(count + 1)
  for (let index = 0; index < count; index++)
    starts[index + 1] = starts[index] + (known.get(keyOf(index)) ?? rowHeight)
  const total = starts[count]

  /** The row that lies at this height. */
  const rowAt = (height: number) => {
    let low = 0
    let high = count - 1
    while (low < high) {
      const middle = (low + high + 1) >> 1
      if (starts[middle] <= height) low = middle
      else high = middle - 1
    }
    return low
  }
  // Half a view more on both sides, so a quick finger finds them drawn
  const spare = Math.max(view.height / 2, rowHeight * 4)
  const from = count ? rowAt(view.top - spare) : 0
  const to = count
    ? Math.min(rowAt(view.top + (view.height || 600) + spare) + 1, count)
    : 0

  React.useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    const look = () =>
      setView((was) =>
        was.top === element.scrollTop && was.height === element.clientHeight
          ? was
          : { top: element.scrollTop, height: element.clientHeight }
      )
    look()
    const observer = new ResizeObserver(look)
    observer.observe(element)
    element.addEventListener("scroll", look, { passive: true })
    return () => {
      observer.disconnect()
      element.removeEventListener("scroll", look)
    }
  }, [])

  // Measures what is drawn. What lies above and turns out higher must not push what is being read
  React.useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    const measure = () => {
      let next: Map<React.Key, number> | undefined
      let shift = 0
      for (const row of element.querySelectorAll<HTMLElement>(
        ":scope > div > [data-index]"
      )) {
        const index = Number(row.dataset.index)
        const height = row.offsetHeight
        const was = starts[index + 1] - starts[index]
        if (!height || Math.abs(height - was) < 0.5) continue
        next ??= new Map(known)
        next.set(keyOf(index), height)
        if (starts[index] < element.scrollTop) shift += height - was
      }
      if (!next) return
      setKnown(next)
      if (shift) element.scrollTop += shift
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const row of element.querySelectorAll(":scope > div > [data-index]"))
      observer.observe(row)
    return () => observer.disconnect()
  })

  const near = count > 0 && view.height > 0 && to >= count
  const ended = React.useEffectEvent(() => onEnd?.())
  React.useEffect(() => {
    if (near) ended()
  }, [near, count])

  React.useImperativeHandle(ref, () => ({
    scrollTo(index, align = "start") {
      const element = list.current
      if (!element || !count) return
      const row = Math.min(Math.max(index, 0), count - 1)
      const room = element.clientHeight - (starts[row + 1] - starts[row])
      element.scrollTop =
        starts[row] -
        (align === "center" ? room / 2 : align === "end" ? room : 0)
    },
  }))

  return (
    <div
      data-slot="virtual-list"
      className={cn("relative h-80 min-h-0 w-full text-start", className)}
    >
      <div
        ref={list}
        role="list"
        aria-label={label}
        tabIndex={0}
        className="h-full overflow-y-auto overscroll-contain rounded-[inherit] outline-0 -outline-offset-2 outline-(--mystic-ring) [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [overflow-anchor:none] [scrollbar-width:none] focus-visible:outline-2"
        {...props}
      >
        <div role="presentation" className="relative" style={{ height: total }}>
          {Array.from({ length: to - from }, (_, place) => {
            const index = from + place
            return (
              <div
                key={keyOf(index)}
                role="listitem"
                aria-setsize={count}
                aria-posinset={index + 1}
                data-index={index}
                className="absolute inset-x-0 top-0"
                style={{ transform: `translateY(${starts[index]}px)` }}
              >
                {children(items[index], index)}
              </div>
            )
          })}
        </div>
      </div>
      <ScrollBar />
    </div>
  )
}

export { VirtualList, type VirtualListHandle, type VirtualListProps }
