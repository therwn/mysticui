"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"

type EmptyStateProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** What is missing, in a few words. */
  title: React.ReactNode
  /** How to go on, in one sentence. */
  description?: React.ReactNode
  /** What will be here. It lies carved into an empty place, and comes in once the first button is pointed at. */
  icon?: React.ReactNode
  /** The heading level of the title. */
  level?: 2 | 3 | 4 | 5 | 6
  /** The title takes the focus. For when the last row was removed, and the button that did it is gone. */
  autoFocus?: boolean
  /** The buttons. The first one is the first step. */
  children?: React.ReactNode
}

/** Stands where a list will be, and says how it begins. */
function EmptyState({
  title,
  description,
  icon,
  level = 2,
  autoFocus = false,
  className,
  children,
  ...props
}: EmptyStateProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const Heading = `h${level}` as const
  // One that is there when the page opens stands still
  const withPage = React.useSyncExternalStore(
    noChange,
    () => false,
    () => true
  )
  const still = React.useRef(withPage)

  React.useLayoutEffect(() => {
    if (autoFocus) heading.current?.focus({ preventScroll: true })
    if (still.current || prefersReducedMotion() || !root.current) return
    ;[...root.current.children].forEach((part, index) =>
      springTo(
        part,
        { opacity: [0, 1], transform: ["translateY(10px)", "none"] },
        { delay: index * 45 }
      )
    )
  }, [autoFocus])

  return (
    <div
      ref={root}
      data-slot="empty-state"
      className={cn(
        "group/empty grid w-full content-center justify-items-center px-(--mystic-pad) py-[calc(1.5rem+var(--mystic-step))] text-center text-sm/5 text-mystic-ink",
        // Below the title of a Card there is space already. The same goes below it, so it hangs in the middle
        "in-[[data-slot=card-header]~*]:pt-0 [[data-slot=card-header]~&]:pt-0 in-[[data-slot=card-header]~*]:pb-(--mystic-pad-small) [[data-slot=card-header]~&]:pb-(--mystic-pad-small)",
        className
      )}
      {...props}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-5 flex items-center gap-2 [--reach:0] group-has-[[data-slot=empty-state-actions]>:first-child:focus-visible]/empty:[--reach:1] group-has-[[data-slot=empty-state-actions]>:first-child:hover]/empty:[--reach:1]"
        >
          <Place className="[mask-image:linear-gradient(90deg,transparent,#000)]" />
          <div className="relative grid size-14 place-items-center rounded-3xl mystic-well text-mystic-mute [&_svg]:size-5">
            {icon}
            <span className="mystic-inlay absolute inset-2 grid scale-[calc(.7+.3*var(--reach))] place-items-center rounded-2xl mystic-plate opacity-(--reach) [transition:scale_var(--mystic-duration)_var(--mystic-ease),opacity_.18s_ease-out] motion-reduce:transition-none">
              {icon}
            </span>
          </div>
          <Place className="[mask-image:linear-gradient(270deg,transparent,#000)]" />
        </div>
      ) : null}
      <Heading
        ref={heading}
        tabIndex={-1}
        className="text-base/6 font-semibold tracking-[-0.01em] text-balance wrap-anywhere outline-none"
      >
        {title}
      </Heading>
      {description ? (
        <div className="mt-1 max-w-80 text-balance wrap-anywhere text-mystic-mute">
          {description}
        </div>
      ) : null}
      {children ? (
        <div
          data-slot="empty-state-actions"
          className="mt-5 flex flex-wrap justify-center gap-(--mystic-gap)"
        >
          {children}
        </div>
      ) : null}
    </div>
  )
}

/** The places beside it are empty too. */
function Place({ className }: { className: string }) {
  return <div className={cn("size-10 rounded-2xl mystic-well", className)} />
}

const noChange = () => () => {}

export { EmptyState, type EmptyStateProps }
