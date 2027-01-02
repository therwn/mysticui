"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { CopyButton } from "@/components/mystic/copy-button"
import { ChevronRightIcon } from "@/components/mystic/icons"

type JsonViewProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Anything that JSON can hold. */
  value: unknown
  /** What it is, such as "Answer of the server". */
  label: string
  /** How many levels are open at first. */
  depth?: number
  /** A button on each row that copies its value. */
  copy?: boolean
}

type Entry = [name: string, value: unknown]

/** Longer lists show this many at a time. */
const PAGE = 100

const isObject = (value: unknown): value is object =>
  typeof value === "object" && value !== null

const entriesOf = (value: object): Entry[] =>
  Array.isArray(value)
    ? value.map((one, index) => [String(index), one])
    : Object.entries(value)

const written = (value: unknown) =>
  JSON.stringify(value, null, 2) ?? String(value)

/** Data to look into. Every level folds. */
function JsonView({
  value,
  label,
  depth = 1,
  copy = true,
  className,
  onKeyDown,
  ...props
}: JsonViewProps) {
  const root = React.useRef<HTMLDivElement>(null)

  /** One stop for Tab, and the arrow keys walk through the rows, as in Tree. */
  function go(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    const row = event.target
    if (
      event.defaultPrevented ||
      !(row instanceof HTMLElement) ||
      row.getAttribute("role") !== "treeitem"
    )
      return
    const rows = [
      ...root.current!.querySelectorAll<HTMLElement>("[role=treeitem]"),
    ].filter((one) => !one.closest("[inert]"))
    const at = rows.indexOf(row)
    const rtl = getComputedStyle(row).direction === "rtl"
    const open = row.getAttribute("aria-expanded")
    const level = Number(row.getAttribute("aria-level"))
    const to = (next: HTMLElement | undefined) => next?.focus()
    const { key } = event
    if (key === "ArrowDown") to(rows[at + 1])
    else if (key === "ArrowUp") to(rows[at - 1])
    else if (key === "Home") to(rows[0])
    else if (key === "End") to(rows[rows.length - 1])
    else if (key === "Enter" || key === " ") row.click()
    else if (key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      if (open === "false") row.click()
      else if (open === "true") to(rows[at + 1])
    } else if (key === (rtl ? "ArrowRight" : "ArrowLeft")) {
      if (open === "true") row.click()
      else
        to(
          rows
            .slice(0, at)
            .findLast((one) => Number(one.getAttribute("aria-level")) < level)
        )
    } else return
    event.preventDefault()
  }

  return (
    <div
      ref={root}
      role="tree"
      aria-label={label}
      data-slot="json-view"
      dir="ltr"
      onKeyDown={go}
      onFocus={(event) => {
        // The row that was used last is the one that Tab comes back to
        if (event.target.getAttribute("role") !== "treeitem") return
        root
          .current!.querySelectorAll("[role=treeitem][tabindex='0']")
          .forEach((row) => row.setAttribute("tabindex", "-1"))
        event.target.setAttribute("tabindex", "0")
      }}
      className={cn(
        "w-full min-w-0 text-left font-mono text-[0.8125rem]/5 text-mystic-ink",
        className
      )}
      {...props}
    >
      <Node value={value} level={1} depth={depth} copy={copy} first />
    </div>
  )
}

function Node({
  name,
  value,
  level,
  depth,
  copy,
  inList,
  first,
}: {
  name?: string
  value: unknown
  level: number
  depth: number
  copy: boolean
  inList?: boolean
  first?: boolean
}) {
  const [open, setOpen] = React.useState(level <= depth)
  const [shown, setShown] = React.useState(PAGE)
  const folder = isObject(value)
  const entries = folder ? entriesOf(value) : []
  const folds = entries.length > 0
  const [left, right] = Array.isArray(value) ? "[]" : "{}"
  const many = entries.length

  return (
    <div role="presentation">
      <div
        role="treeitem"
        aria-level={level}
        aria-expanded={folds ? open : undefined}
        aria-selected="false"
        tabIndex={first ? 0 : -1}
        data-icon-trigger=""
        onClick={() => {
          // Somebody who marks a piece of the text does not want to fold it
          if (folds && !window.getSelection()?.toString()) setOpen(!open)
        }}
        className={cn(
          "group/json relative flex min-h-[calc(1.75rem+var(--mystic-step))] items-start gap-1 rounded-(--mystic-radius-small) py-[calc(0.25rem+var(--mystic-half))] pe-9 outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-150 hover:bg-(--mystic-ghost-hover) focus-visible:outline-2 pointer-coarse:min-h-11 pointer-coarse:py-3",
          folds && "cursor-pointer"
        )}
        style={{ paddingInlineStart: `${(level - 1) * 1.25 + 0.25}rem` }}
      >
        <span className="grid h-5 w-4 shrink-0 place-items-center">
          {folds ? (
            <ChevronRightIcon
              motion="static"
              className={cn(
                "size-4 text-mystic-mute transition-[rotate] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
                open && "rotate-90"
              )}
            />
          ) : null}
        </span>
        <span className="min-w-0 wrap-anywhere">
          {name === undefined ? null : (
            <>
              <span
                className={
                  inList ? "text-mystic-mute" : "text-(--mystic-code-prop)"
                }
              >
                {name}
              </span>
              <span className="text-mystic-mute">: </span>
            </>
          )}
          {folder ? (
            <span className="text-mystic-mute">
              {left}
              {folds ? (
                <span
                  className={cn(
                    "transition-opacity duration-200",
                    open && "opacity-0"
                  )}
                >
                  {many} {right === "]" ? "item" : "field"}
                  {many === 1 ? "" : "s"}
                  {right}
                </span>
              ) : (
                right
              )}
            </span>
          ) : (
            <Plain value={value} />
          )}
        </span>
        {copy ? (
          <span
            className="absolute end-0 top-0 opacity-0 transition-opacity duration-150 group-focus-within/json:opacity-100 group-hover/json:opacity-100 pointer-coarse:top-1.5 pointer-coarse:opacity-100"
            onClick={(event) => event.stopPropagation()}
          >
            <CopyButton
              tabIndex={-1}
              text={() => (typeof value === "string" ? value : written(value))}
              label={`Copy ${name ?? "all"}`}
              className="h-[calc(1.75rem+var(--mystic-step))] min-w-7 pointer-coarse:after:-inset-y-2"
            />
          </span>
        ) : null}
      </div>
      {folds ? (
        <Fold open={open}>
          {/* The line leads from the arrow of a level to its end */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0.5 w-px rounded-full bg-(--mystic-guide)"
            style={{
              insetInlineStart: `calc(${(level - 1) * 1.25 + 0.75}rem - .5px)`,
            }}
          />
          {entries.slice(0, shown).map(([name, value]) => (
            <Node
              key={name}
              name={name}
              value={value}
              level={level + 1}
              depth={depth}
              copy={copy}
              inList={right === "]"}
            />
          ))}
          {many > shown ? (
            <div
              role="treeitem"
              aria-level={level + 1}
              aria-selected="false"
              tabIndex={-1}
              onClick={() => setShown(shown + PAGE)}
              className="cursor-pointer rounded-(--mystic-radius-small) py-[calc(0.25rem+var(--mystic-half))] text-mystic-mute outline-0 -outline-offset-2 outline-(--mystic-ring) hover:text-mystic-ink focus-visible:outline-2"
              style={{ paddingInlineStart: `${level * 1.25 + 1.5}rem` }}
            >
              {many - shown} more
            </div>
          ) : null}
        </Fold>
      ) : null}
    </div>
  )
}

function Plain({ value }: { value: unknown }) {
  if (typeof value === "string")
    return (
      <span className="text-(--mystic-code-text)">{JSON.stringify(value)}</span>
    )
  if (typeof value === "number" || typeof value === "bigint")
    return <span className="text-(--mystic-code-name)">{String(value)}</span>
  // What JSON does not know, such as undefined or a function, is only named
  return (
    <span className="text-(--mystic-code-word)">
      {typeof value === "function" ? "function" : String(value)}
    </span>
  )
}

/** What lies in it is only there while it is open, so large data costs nothing. */
function Fold({
  open,
  children,
}: {
  open: boolean
  children: React.ReactNode
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const [there, setThere] = React.useState(open)
  if (open && !there) setThere(true)
  const was = React.useRef(open)
  const moving = React.useRef<Animation>(null)

  React.useLayoutEffect(() => {
    const element = box.current
    if (!element || was.current === open) return
    was.current = open
    const running = moving.current?.playState === "running"
    const from = running ? element.offsetHeight : open ? 0 : undefined
    const speed = speedOf(moving.current)
    moving.current?.cancel()
    const full = element.offsetHeight
    const animation = springTo(
      element,
      {
        height: [`${from ?? full}px`, open ? `${full}px` : "0px"],
        opacity: open ? [running ? 0.6 : 0, 1] : [1, 0],
        overflow: ["clip", "clip"],
      },
      { fill: "both", ...(prefersReducedMotion() && { duration: 0 }) }
    )
    moving.current = springOn(animation, speed)
    animation.onfinish = () => {
      if (open) animation.cancel()
      else setThere(false)
    }
  }, [open])

  if (!there) return null
  return (
    <div ref={box} role="group" inert={!open || undefined} className="relative">
      {children}
    </div>
  )
}

export { JsonView, type JsonViewProps }
