"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { ChevronRightIcon, DotsIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLink,
  MenuTrigger,
} from "@/components/mystic/menu"

type BreadcrumbItem = {
  label: string
  /** The page it leads to. The last one is the page itself and needs none. */
  href?: string
  /** For steps that have no address of their own, such as folders in one view. */
  onClick?: () => void
  /** Stands before the words. Usually only on the first one. */
  icon?: React.ReactNode
}

type BreadcrumbProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** From the start to the page that is shown. */
  items: readonly BreadcrumbItem[]
  /** The Link of a framework. */
  link?: React.ElementType
  /** Names the row for screen readers. */
  label?: string
  /** Names the button that holds the steps without room. */
  moreLabel?: string
}

/** What a chevron and the space around it take, and the button with the three dots. */
const BETWEEN = 26
const MORE = 20
/** The page itself may be cut shorter than its name, but no other step goes away for more than this. */
const ENOUGH = 240

/**
 * Always one line. The steps in the middle that have no room move into a menu, and come back when there is.
 * A step deeper comes out from behind the last one, and one that is left goes back there.
 */
function Breadcrumb({
  items,
  link: Link = "a",
  label = "Breadcrumb",
  moreLabel = "More steps",
  className,
  ...props
}: BreadcrumbProps) {
  const row = React.useRef<HTMLOListElement>(null)
  const [hidden, setHidden] = React.useState(0)
  const path = items.map((item) => item.label).join("\n")

  // All of them are shown once, in a frame that nobody sees, to know how wide they are
  const [measured, setMeasured] = React.useState(path)
  if (measured !== path) {
    setMeasured(path)
    setHidden(0)
  }

  // The steps that have just been left. They stay until they have gone back
  const [seen, setSeen] = React.useState(items)
  const [leaving, setLeaving] = React.useState<readonly BreadcrumbItem[]>([])
  if (seen !== items) {
    setSeen(items)
    if (seen.map((item) => item.label).join("\n") !== path) {
      const up =
        items.length < seen.length &&
        items.every((item, index) => item.label === seen[index].label)
      setLeaving(up ? seen.slice(items.length) : [])
    }
  }

  const widths = React.useRef<number[]>([])
  React.useLayoutEffect(() => {
    const list = row.current
    if (!list) return
    const faces = () => [
      ...list.querySelectorAll<HTMLElement>("[data-slot=breadcrumb-face]"),
    ]
    const fit = () => {
      // On the first run after a change every step is there. Later, those in the menu keep what was measured
      for (const face of faces()) {
        widths.current[Number(face.dataset.step)] = wantedWidth(face)
      }
      const all = widths.current.slice(0, path.split("\n").length)
      const room = list.clientWidth - 8
      const taken = (without: number) =>
        all.reduce(
          (sum, width, index) =>
            index > 0 && index <= without ? sum : sum + width + BETWEEN,
          -BETWEEN
        ) + (without ? MORE + BETWEEN : 0)
      let count = 0
      while (count < all.length - 2 && taken(count) > room) count++
      setHidden(count)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(list)
    for (const face of faces()) observer.observe(face)
    return () => observer.disconnect()
  }, [path])

  // The path before this one. It runs after the effects of the steps, so they can still see it
  const shownRef = React.useRef<string | null>(null)
  React.useLayoutEffect(() => {
    shownRef.current = path
  }, [path])

  const inMenu = items.slice(1, 1 + hidden)
  const step = (item: BreadcrumbItem, index: number) => {
    const last = index === items.length - 1
    const shared = {
      "data-slot": "breadcrumb-face",
      "data-step": index,
      className: cn(
        face,
        last
          ? "min-w-0 font-medium text-mystic-ink"
          : "shrink-0 text-mystic-mute",
        // The first one always stays, so it must not take all the room
        index === 0 && items.length > 1 && "max-w-40"
      ),
      children: (
        <>
          {item.icon}
          <span className="truncate">{item.label}</span>
        </>
      ),
    }
    if (last) return <span aria-current="page" {...shared} />
    const pressable = {
      ...shared,
      onClick: item.onClick,
      className: cn(shared.className, "cursor-pointer hover:text-mystic-ink"),
    }
    if (item.href) return <Link href={item.href} {...pressable} />
    if (item.onClick) return <button type="button" {...pressable} />
    return <span {...shared} />
  }

  return (
    <nav
      data-slot="breadcrumb"
      aria-label={label}
      className={cn("min-w-0 text-sm/5", className)}
      {...props}
    >
      <ol
        ref={row}
        // The ring of a step needs room that the cut would take
        className="-m-1 flex items-center overflow-clip p-1 whitespace-nowrap pointer-coarse:-my-1.5 pointer-coarse:py-1.5"
      >
        {items.map((item, index) => {
          if (index > 0 && index <= hidden) {
            // The button takes the place of the first one that has no room
            if (index > 1) return null
            return (
              <li key="more" className="flex shrink-0 items-center">
                <Chevron />
                <Menu>
                  <MenuTrigger
                    aria-label={moreLabel}
                    render={<button type="button" />}
                    className={cn(
                      face,
                      "-mx-1.5 w-(--mystic-height-small) cursor-pointer justify-center text-mystic-mute hover:text-mystic-ink data-popup-open:text-mystic-ink"
                    )}
                  >
                    <DotsIcon />
                  </MenuTrigger>
                  <MenuContent>
                    {inMenu.map((item, index) =>
                      item.href ? (
                        <MenuLink
                          key={index}
                          icon={item.icon}
                          onClick={item.onClick}
                          render={<Link href={item.href} />}
                        >
                          {item.label}
                        </MenuLink>
                      ) : (
                        <MenuItem
                          key={index}
                          icon={item.icon}
                          onClick={item.onClick}
                          disabled={!item.onClick}
                        >
                          {item.label}
                        </MenuItem>
                      )
                    )}
                  </MenuContent>
                </Menu>
              </li>
            )
          }
          return (
            <Step
              key={`${index} ${item.label}`}
              first={index === 0}
              last={index === items.length - 1}
              isNew={() =>
                shownRef.current !== null &&
                shownRef.current.split("\n")[index] !== item.label
              }
            >
              {step(item, index)}
            </Step>
          )
        })}
        {leaving.length > 0 ? (
          <Left
            key={leaving.map((item) => item.label).join("\n")}
            items={leaving}
            onGone={() => setLeaving([])}
          />
        ) : null}
      </ol>
    </nav>
  )
}

/**
 * One step with the chevron before it. One that is added comes out from behind the step before. Those of
 * the first path, and those that only have room again, are simply there.
 */
function Step({
  first,
  last,
  isNew,
  children,
}: {
  first: boolean
  last: boolean
  isNew: () => boolean
  children: React.ReactNode
}) {
  const element = React.useRef<HTMLLIElement>(null)

  const enters = React.useEffectEvent(isNew)

  React.useLayoutEffect(() => {
    if (!element.current || !enters() || prefersReducedMotion()) return
    springTo(element.current, {
      translate: [behind(element.current), "0px"],
      opacity: [0, 1],
    })
  }, [])

  return (
    <li
      ref={element}
      className={cn("flex items-center", last ? "min-w-0" : "shrink-0")}
    >
      {first ? null : <Chevron />}
      {children}
    </li>
  )
}

/** The steps that were just left, on their way back behind the page that is shown now. */
function Left({
  items,
  onGone,
}: {
  items: readonly BreadcrumbItem[]
  onGone: () => void
}) {
  const element = React.useRef<HTMLLIElement>(null)
  const gone = React.useEffectEvent(onGone)

  React.useLayoutEffect(() => {
    if (!element.current) return
    if (prefersReducedMotion()) return gone()
    const motion = element.current.animate(
      { translate: ["0px", behind(element.current)], opacity: [1, 0] },
      { duration: 180, easing: "ease-out", fill: "forwards" }
    )
    motion.onfinish = () => gone()
    return () => motion.cancel()
  }, [])

  return (
    <li
      ref={element}
      aria-hidden="true"
      className="pointer-events-none flex w-0 shrink-0 items-center"
    >
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <Chevron />
          <span className={cn(face, "shrink-0 font-medium")}>
            {item.icon}
            {item.label}
          </span>
        </React.Fragment>
      ))}
    </li>
  )
}

const behind = (element: Element) =>
  getComputedStyle(element).direction === "rtl" ? "16px" : "-16px"

/** How wide a step would like to be. Only the last one can be cut shorter than that. */
function wantedWidth(face: HTMLElement) {
  const words = face.querySelector<HTMLElement>(".truncate")
  if (!words || !face.ariaCurrent) return face.offsetWidth
  return Math.min(
    face.offsetWidth + words.scrollWidth - words.clientWidth,
    ENOUGH
  )
}

function Chevron() {
  return (
    <ChevronRightIcon className="pointer-events-none mx-1 text-mystic-mute opacity-60 rtl:-scale-x-100" />
  )
}

const face =
  "relative flex h-(--mystic-height-small) items-center gap-1.5 rounded-(--mystic-radius-key) outline-0 outline-(--mystic-ring) transition-colors duration-250 [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2.25 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]"

export { Breadcrumb, type BreadcrumbItem, type BreadcrumbProps }
