"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ScrollBar } from "@/components/mystic/list"

type ScrollAreaProps = Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** Says what is in it. Read out when the keyboard comes to it. */
  label: string
  /** `horizontal` for a row that goes on at its end. */
  orientation?: "vertical" | "horizontal"
  /** Shows the bar only while the pointer is over it or it is moving. */
  quiet?: boolean
  /** Applies to the area. Give it its height here, such as `max-h-80`. */
  className?: string
  /** Applies to the part that scrolls: the padding and the layout of what is in it. */
  contentClassName?: string
}

/** What does not fit dissolves at the end, and a thin bar says that there is more. */
function ScrollArea({
  label,
  orientation = "vertical",
  quiet,
  className,
  contentClassName,
  children,
  ref,
  ...props
}: ScrollAreaProps) {
  const part = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => part.current!)
  const [scrolls, setScrolls] = React.useState(false)
  const sideways = orientation === "horizontal"

  React.useEffect(() => {
    const element = part.current
    const inside = element?.firstElementChild
    if (!element || !inside) return
    const observer = new ResizeObserver(() => {
      setScrolls(
        sideways
          ? element.scrollWidth > element.clientWidth + 1
          : element.scrollHeight > element.clientHeight + 1
      )
    })
    observer.observe(element)
    observer.observe(inside)
    return () => observer.disconnect()
  }, [sideways])

  return (
    <div
      data-slot="scroll-area"
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col rounded-[inherit]",
        className
      )}
    >
      <div
        ref={part}
        // Something that cannot scroll is no stop for the keyboard
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? label : undefined}
        className={cn(
          "min-h-0 rounded-[inherit] outline-offset-[-2px] outline-(--mystic-ring) [scrollbar-width:none] focus-visible:outline-2",
          sideways
            ? "mystic-fade-sides overflow-x-auto overflow-y-hidden overscroll-x-contain"
            : "overflow-y-auto overscroll-contain [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)]"
        )}
        {...props}
      >
        <div
          data-slot="scroll-area-content"
          className={cn(sideways && "w-max min-w-full", contentClassName)}
        >
          {children}
        </div>
      </div>
      <ScrollBar quiet={quiet} sideways={sideways} />
    </div>
  )
}

export { ScrollArea, type ScrollAreaProps }
