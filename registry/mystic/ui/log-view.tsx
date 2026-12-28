"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { follow, type Part } from "@/lib/mystic-glide"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { CopyButton } from "@/components/mystic/copy-button"
import { ScrollBar } from "@/components/mystic/list"
import { RollingNumber } from "@/components/mystic/rolling-number"

type LogLevel = "info" | "success" | "warning" | "error"

type LogLine = {
  text: string
  /** Anything that never changes for a line. Without it, its place. */
  id?: React.Key
  level?: LogLevel
  /** As it should be read: "14:02:07". */
  time?: string
}

type LogViewProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What is running, shown above the lines. */
  label: string
  /** The oldest first. Keep at most a few thousand. */
  lines: readonly (string | LogLine)[]
  /** Something at the end of the head, such as a Badge that says how it goes. */
  detail?: React.ReactNode
  /** How many lines are seen. The height never changes. With `"fill"` it is as high as the place it stands in. */
  rows?: number | "fill"
  /** Breaks long lines. Without it they go on to the side. */
  wrap?: boolean
  /** On the button that leads back to the end, after the number. */
  newLabel?: string
  /** On the same button when nothing new has come. */
  endLabel?: string
  empty?: React.ReactNode
}

const words: Record<LogLevel, string> = {
  info: "",
  success: "text-mystic-success",
  warning: "text-mystic-warning",
  error: "text-mystic-error",
}

/** Lines that keep coming. It follows the end, until somebody goes up to read. */
function LogView({
  label,
  lines,
  detail,
  rows = 10,
  wrap = true,
  newLabel = "new",
  endLabel = "To the end",
  empty = "Nothing yet",
  className,
  ...props
}: LogViewProps) {
  const list = React.useRef<HTMLDivElement>(null)
  // Whether the end is followed is known to the scroll, not to a render
  const following = React.useRef(true)
  const [seen, setSeen] = React.useState<number | null>(null)
  const count = lines.length
  const away = seen !== null
  const fresh = away ? Math.max(0, count - seen) : 0

  const pace = React.useRef<Part>({ at: 0, speed: 0 })
  const frame = React.useRef(0)

  /** Flows down to the end and keeps its speed while more comes in. */
  const flow = React.useCallback(() => {
    const element = list.current
    if (!element || frame.current) return
    const end = () => element.scrollHeight - element.clientHeight
    if (prefersReducedMotion() || end() - element.scrollTop > 2000) {
      element.scrollTop = end()
      return
    }
    pace.current = { at: element.scrollTop, speed: pace.current.speed }
    let last = performance.now()
    const run = (now: number) => {
      if (!following.current) {
        frame.current = 0
        pace.current.speed = 0
        return
      }
      follow(pace.current, end(), 14, Math.min(now - last, 50) / 1000)
      last = now
      element.scrollTop = pace.current.at
      if (end() - pace.current.at > 0.4)
        frame.current = requestAnimationFrame(run)
      else {
        element.scrollTop = end()
        frame.current = 0
        pace.current.speed = 0
      }
    }
    frame.current = requestAnimationFrame(run)
  }, [])

  React.useLayoutEffect(() => {
    const element = list.current
    if (element) element.scrollTop = element.scrollHeight
    return () => {
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [])

  React.useEffect(() => {
    if (following.current) flow()
  }, [count, flow])

  function stay() {
    if (!following.current) return
    following.current = false
    setSeen(count)
  }

  return (
    <div
      data-slot="log-view"
      className={cn(
        "mystic-well relative w-full min-w-0 rounded-(--mystic-radius-control) text-start",
        rows === "fill" && "flex h-full flex-col",
        className
      )}
      {...props}
    >
      <div className="flex min-h-(--mystic-height-control) shrink-0 items-center gap-3 ps-(--mystic-pad) pe-2 text-sm/5">
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        {detail}
        <CopyButton
          label="Copy all lines"
          text={() =>
            lines
              .map((line) =>
                typeof line === "string"
                  ? line
                  : [line.time, line.text].filter(Boolean).join(" ")
              )
              .join("\n")
          }
        />
      </div>
      <div className={cn("relative", rows === "fill" && "min-h-0 flex-1")}>
        <div
          ref={list}
          role="log"
          aria-label={label}
          tabIndex={0}
          dir="ltr"
          // Only a person goes up. What it does by itself always goes down
          onWheel={(event) => {
            if (event.deltaY < 0 && event.currentTarget.scrollTop > 0) stay()
          }}
          onTouchMove={stay}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.detail > 1) stay()
          }}
          onKeyDown={(event) => {
            if (/^(ArrowUp|PageUp|Home)$/.test(event.key)) stay()
          }}
          onScroll={(event) => {
            const { scrollHeight, clientHeight, scrollTop } =
              event.currentTarget
            if (scrollHeight - clientHeight - scrollTop > 4) return
            // Back at the end, it goes on with it
            if (following.current) return
            following.current = true
            setSeen(null)
          }}
          className="relative overflow-auto overscroll-contain rounded-(--mystic-radius-control) pb-(--mystic-pad-small) text-left font-mono text-[0.8125rem]/5 outline-0 -outline-offset-2 outline-(--mystic-ring) [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] focus-visible:outline-2"
          style={{
            height:
              rows === "fill"
                ? "100%"
                : `calc(${rows} * 1.25rem + var(--mystic-pad-small))`,
          }}
        >
          <div className={cn(!wrap && "w-max min-w-full")}>
            {lines.map((line, index) => {
              const { text, id, level, time } =
                typeof line === "string" ? ({ text: line } as LogLine) : line
              return (
                <div
                  key={id ?? index}
                  data-level={level}
                  className={cn(
                    "flex gap-3 px-(--mystic-pad)",
                    level && words[level]
                  )}
                >
                  {time ? (
                    <span className="shrink-0 text-mystic-mute tabular-nums select-none">
                      {time}
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "min-w-0",
                      wrap
                        ? "whitespace-pre-wrap wrap-anywhere"
                        : "whitespace-pre"
                    )}
                  >
                    {/* Color alone says nothing to everybody */}
                    {level === "error" || level === "warning" ? (
                      <span className="sr-only">{level}: </span>
                    ) : null}
                    {text || " "}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <ScrollBar />
        {count ? null : (
          <p className="absolute inset-0 grid place-items-center pb-(--mystic-pad-small) text-sm/5 text-mystic-mute">
            {empty}
          </p>
        )}
        <div
          inert={!away || undefined}
          className={cn(
            "absolute inset-x-0 bottom-3 grid justify-items-center transition-[translate,opacity] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none",
            away ? "" : "pointer-events-none translate-y-3 opacity-0"
          )}
        >
          <Button
            size="sm"
            onClick={() => {
              following.current = true
              setSeen(null)
              list.current?.focus({ preventScroll: true })
              flow()
            }}
          >
            {fresh ? (
              <span className="tabular-nums">
                <RollingNumber value={fresh}>{String(fresh)}</RollingNumber>{" "}
                {newLabel}
              </span>
            ) : (
              endLabel
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

export { LogView, type LogLevel, type LogLine, type LogViewProps }
