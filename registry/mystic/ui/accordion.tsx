"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion"

import { cn } from "@/lib/utils"
import { keepSpeed } from "@/lib/mystic-motion"
import { ChevronDownIcon } from "@/components/mystic/icons"

type Level = 2 | 3 | 4 | 5 | 6

const LevelContext = React.createContext<Level>(3)

type AccordionProps = Omit<
  AccordionPrimitive.Root.Props<string>,
  "className" | "render" | "orientation" | "loopFocus" | "onValueChange"
> & {
  /** The open items. Always a list, also when only one can be open. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Lets several items be open at the same time. */
  multiple?: boolean
  /** The heading level of the titles. They follow the heading above the accordion. */
  level?: Level
  className?: string
}

function Accordion({
  level = 3,
  onValueChange,
  className,
  ...props
}: AccordionProps) {
  React.useEffect(keepSpeed, [])
  return (
    <LevelContext value={level}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        // The browser finds words in closed items too, and opens the item
        hiddenUntilFound
        onValueChange={(value) => onValueChange?.(value)}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)] gap-(--mystic-gap) text-start",
          className
        )}
        {...props}
      />
    </LevelContext>
  )
}

type AccordionItemProps = Omit<
  AccordionPrimitive.Item.Props,
  "title" | "className" | "render" | "value" | "onOpenChange"
> & {
  value: string
  /** The row that opens it. */
  title: React.ReactNode
  /** A second, quieter line under the title. */
  description?: React.ReactNode
  icon?: React.ReactNode
  className?: string
}

function AccordionItem({
  title,
  description,
  icon,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const level = React.useContext(LevelContext)
  const Heading = `h${level}` as const

  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(
        // The whole plate answers to its title row. The content inside is not a button
        "group/accordion mystic-plate rounded-(--mystic-radius-control) text-sm/5 outline-0 outline-offset-2 outline-(--mystic-ring) has-[>*>[data-slot=accordion-trigger]:focus-visible]:outline-2 [@media(hover:hover)]:not-data-disabled:has-[>*>[data-slot=accordion-trigger]:hover]:[--plate:var(--mystic-fill-hover)] [@media(hover:hover)]:not-data-disabled:has-[>*>[data-slot=accordion-trigger]:hover]:[--tray-gap:var(--mystic-tray-gap-hover)] data-disabled:opacity-42",
        className
      )}
      {...props}
    >
      <AccordionPrimitive.Header render={<Heading />}>
        <AccordionPrimitive.Trigger
          data-slot="accordion-trigger"
          className={cn(
            // One line makes 48px, two lines 60px. The side with an icon is 4px tighter
            "group/trigger flex w-full cursor-pointer items-center gap-2 rounded-[inherit] px-(--mystic-pad) py-[calc(0.875rem+var(--mystic-half))] text-start font-medium outline-none select-none [-webkit-tap-highlight-color:transparent] data-disabled:cursor-not-allowed [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
            description && "py-[calc(0.625rem+var(--mystic-half))]",
            icon && !description && "ps-(--mystic-pad-small)",
            // The row is higher, so what stands at its ends moves in as well
            icon &&
              description &&
              "gap-3 px-[calc(1.1875rem+var(--mystic-half))]"
          )}
        >
          {icon}
          <span className="min-w-0 flex-1 text-pretty wrap-anywhere">
            {title}
            {description ? (
              <>
                <span className="sr-only">, </span>
                <span className="block text-[0.8125rem]/5 font-normal text-mystic-mute">
                  {description}
                </span>
              </>
            ) : null}
          </span>
          <ChevronDownIcon className="text-mystic-mute transition-[rotate,color] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-data-open/accordion:rotate-180 group-not-data-disabled/trigger:group-hover/trigger:text-mystic-ink motion-reduce:transition-none" />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Panel
        data-slot="accordion-panel"
        // Cut off exactly at the bottom, while the edge and focus ring of a field at the top have room
        className="group/panel h-(--accordion-panel-height) overflow-clip transition-[height] [clip-path:inset(-4px_-4px_0)] [overflow-clip-margin:4px] duration-(--mystic-duration) ease-mystic data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      >
        <div
          className={cn(
            // It only fades. Moving it would change the height that is measured for the panel
            "mystic-inlay px-(--mystic-pad) pb-(--mystic-pad) text-pretty wrap-anywhere text-mystic-mute transition-opacity duration-250 group-data-ending-style/panel:opacity-0 group-data-ending-style/panel:duration-150 group-data-starting-style/panel:opacity-0 motion-reduce:transition-none",
            icon && !description && "ps-[calc(2.375rem+var(--mystic-half))]",
            icon &&
              description &&
              "ps-[calc(3.0625rem+var(--mystic-half))] pe-[calc(1.1875rem+var(--mystic-half))]"
          )}
        >
          {children}
        </div>
      </AccordionPrimitive.Panel>
    </AccordionPrimitive.Item>
  )
}

export {
  Accordion,
  AccordionItem,
  type AccordionItemProps,
  type AccordionProps,
}
