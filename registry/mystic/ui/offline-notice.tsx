"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"
import { prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { SignalMark } from "@/components/mystic/marks"

type OfflineNoticeProps = {
  /** Only if you know better than the browser. Without it, the browser says whether there is a line. */
  online?: boolean
  offlineText?: React.ReactNode
  /** Shown for a moment when the line is there again. */
  backText?: React.ReactNode
  /** `window` lies at the bottom of the window. `container` at the bottom of the nearest box with a position. */
  position?: "window" | "container"
  /** Applies to the notice. */
  className?: string
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("online", onChange)
  window.addEventListener("offline", onChange)
  return () => {
    window.removeEventListener("online", onChange)
    window.removeEventListener("offline", onChange)
  }
}

/** Whether the browser has a line. It cannot know whether your server can be reached. */
const useOnline = () =>
  React.useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  )

/** Comes up when the line is gone, stays until it is back, and says so. */
function OfflineNotice({
  online: known,
  offlineText = "You are offline",
  backText = "Back online",
  position = "window",
  className,
}: OfflineNoticeProps) {
  const browser = useOnline()
  const online = known ?? browser
  const guard = React.useRef<HTMLSpanElement>(null)
  const [scope, setScope] = React.useState<Scope>({})
  // offline, then back for a moment, then gone. Whoever was online from the start sees nothing
  const [stage, setStage] = React.useState<"gone" | "offline" | "back">("gone")
  if (!online && stage !== "offline") setStage("offline")
  if (online && stage === "offline") setStage("back")

  React.useEffect(() => {
    if (stage === "offline") return setScope(scopeOf(guard.current))
    if (stage !== "back") return
    const timer = setTimeout(() => setStage("gone"), 2400)
    return () => clearTimeout(timer)
  }, [stage])

  const open = stage !== "gone"
  const [there, setThere] = React.useState(false)
  if (open && !there) setThere(true)
  React.useEffect(() => {
    if (open || !there) return
    const timer = setTimeout(() => setThere(false), 420)
    return () => clearTimeout(timer)
  }, [open, there])

  const back = stage !== "offline"
  const inWindow = position === "window"
  const text = back ? backText : offlineText
  const content = there ? (
    <div
      data-slot="offline-notice-place"
      data-surface={inWindow ? scope.surface : undefined}
      data-density={inWindow ? scope.density : undefined}
      data-icons={inWindow ? scope.icons : undefined}
      className={cn(
        "pointer-events-none inset-x-0 z-40 flex justify-center px-4",
        inWindow
          ? "fixed bottom-[max(1.25rem,env(safe-area-inset-bottom),calc(var(--mystic-below,0px)+0.5rem))] text-mystic-ink"
          : "absolute bottom-4",
        inWindow && scope.theme
      )}
    >
      <Notice
        text={text}
        back={back}
        className={cn(
          "[--away:calc(100%+2rem)] [transition:translate_var(--mystic-duration)_var(--mystic-ease),opacity_.2s_ease] motion-reduce:transition-none",
          open
            ? "starting:translate-y-(--away) starting:opacity-0"
            : "translate-y-(--away) opacity-0 [transition-delay:0s,.12s]",
          className
        )}
      />
    </div>
  ) : null

  return (
    <>
      <span ref={guard} hidden />
      <span role="status" className="sr-only">
        {open ? text : null}
      </span>
      {inWindow && content ? createPortal(content, document.body) : content}
    </>
  )
}

function Notice({
  text,
  back,
  className,
}: {
  text: React.ReactNode
  back: boolean
  className?: string
}) {
  const box = React.useRef<HTMLDivElement>(null)
  const words = React.useRef<HTMLSpanElement>(null)
  const wide = React.useRef(0)

  // The words change while it is there. It closes around the new ones instead of jumping
  React.useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    const was = wide.current
    const now = (wide.current = element.offsetWidth)
    const span = words.current
    if (!was || was === now || !span || prefersReducedMotion()) return
    // The spring closes a little too far. The words keep their lines meanwhile
    span.style.minWidth = `${Math.ceil(span.offsetWidth) + 1}px`
    const free = () => span.style.removeProperty("min-width")
    const move = springTo(element, { width: [`${was}px`, `${now}px`] })
    move.finished.then(free, free)
  }, [back])

  return (
    <div
      ref={box}
      data-slot="offline-notice"
      // The words are read out by the status beside it
      aria-hidden="true"
      className={cn(
        "mystic-sheet pointer-events-auto flex min-h-(--mystic-height-button) max-w-full items-center gap-3 overflow-clip rounded-(--mystic-radius-button) py-2 ps-(--mystic-pad-small) pe-(--mystic-pad) text-start text-sm/5 font-medium",
        className
      )}
    >
      <SignalMark
        on={back}
        className={cn(
          "transition-colors duration-300",
          back ? "text-mystic-success" : "text-mystic-mute"
        )}
      />
      <span
        key={String(back)}
        ref={words}
        className="mystic-swap-in w-max max-w-full"
      >
        {text}
      </span>
    </div>
  )
}

export { OfflineNotice, type OfflineNoticeProps }
