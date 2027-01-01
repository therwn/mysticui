"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { ButtonRow } from "@/components/mystic/button"

type CardProps = Omit<React.ComponentProps<"div">, "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  /** One small thing in the top right corner, such as a menu. Give it `size="sm"`. */
  action?: React.ReactNode
  /** The heading level of the title. */
  level?: 2 | 3 | 4 | 5 | 6
  /** A link or a button. The whole card is pressed then, and holds nothing else that can be. */
  render?: React.ReactElement
}

/** Holds what belongs together. Buttons sit 12px from its edge, text 28px. With fields in it everything begins at 28px. */
function Card({
  title,
  description,
  action,
  level = 2,
  render,
  className,
  children,
  ...props
}: CardProps) {
  const Heading = `h${level}` as const
  const header =
    title || description || action ? (
      <div
        data-slot="card-header"
        className="flex items-start justify-between gap-3"
      >
        <div className="min-w-0 px-(--mystic-indent) pt-(--mystic-indent-row) in-[[data-slot=card-header]:last-child]:pb-(--mystic-indent-row)">
          {title ? (
            <Heading className="text-base/6 font-semibold tracking-[-0.01em] wrap-anywhere">
              {title}
            </Heading>
          ) : null}
          {description ? (
            <div className="text-pretty wrap-anywhere text-mystic-mute not-first:mt-1">
              {description}
            </div>
          ) : null}
        </div>
        {action ? (
          // As far from the top as from the side
          <div className="mt-[calc(var(--mystic-indent-row)-0.25rem)] me-[calc(var(--mystic-indent-row)-0.25rem)] flex shrink-0">
            {action}
          </div>
        ) : null}
      </div>
    ) : null

  return useRender({
    render: render ?? <div />,
    props: {
      "data-slot": "card",
      "data-pressable": render ? "" : undefined,
      ...props,
      className: cn(
        "mystic-inset flex w-full flex-col gap-[calc(1.25rem+var(--mystic-step))] rounded-(--mystic-radius-card) p-(--mystic-inset) text-start text-sm/5 text-mystic-ink",
        // What scrolls in it lies further in, and its rows are round like a button
        "[&>[data-slot=scroll-area]]:rounded-(--mystic-radius-button)",
        render
          ? // A large surface sinks less than a button, or it would seem to jump
            "mystic-plate cursor-pointer outline-0 [--mystic-press-scale:0.985] [-webkit-tap-highlight-color:transparent]"
          : "bg-mystic-card shadow-[inset_0_0_0_1px_var(--mystic-edge)] transition-[background-color,box-shadow] duration-350 forced-colors:outline-1 forced-colors:-outline-offset-1",
        className
      ),
      children: (
        <>
          {header}
          {children}
        </>
      ),
    },
  })
}

/** Plain text and anything else without a surface of its own. It lines up with the title. */
function CardText({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-text"
      className={cn(
        "min-w-0 px-(--mystic-indent) wrap-anywhere first:pt-(--mystic-indent-row) last:pb-(--mystic-indent-row)",
        className
      )}
      {...props}
    />
  )
}

/** The buttons at the bottom, also when a card beside it is higher. They share the width, and keep it while one of them is loading. */
function CardActions({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-actions"
      className={cn(
        "mt-auto grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-(--mystic-gap)",
        className
      )}
      {...props}
    >
      <ButtonRow value={true}>{children}</ButtonRow>
    </div>
  )
}

export { Card, CardActions, CardText, type CardProps }
