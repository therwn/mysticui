"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"

import { cn } from "@/lib/utils"
import { keepSpeed, prefersReducedMotion, springTo } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { CloseIcon, InfoIcon } from "@/components/mystic/icons"
import { StatusIcon } from "@/components/mystic/status-icon"

type ToastStatus = "loading" | "success" | "error"

type ToastOptions = {
  /** The id of a toast that is already there turns that one into this one. */
  id?: string
  description?: React.ReactNode
  /** One button. Pressing it closes the toast too. */
  action?: { label: React.ReactNode; onClick: () => void }
  /** Milliseconds on screen: 7000. With an action, and for errors, it stays until it is closed, as with 0. */
  duration?: number
  onClose?: () => void
}

type ToastText<Value> =
  | string
  | (ToastOptions & { title: React.ReactNode })
  | ((value: Value) => string | (ToastOptions & { title: React.ReactNode }))

type ToastData = Pick<ToastOptions, "action">

const manager = ToastPrimitive.createToastManager<ToastData>()

let count = 0
let early: (() => void)[] | null = []

/** What a page says while it loads waits here until the Toaster is there. */
function whenReady(task: () => void) {
  if (!early) task()
  else if (typeof window !== "undefined") early.push(task)
}

function show(
  title: React.ReactNode,
  {
    id = `mystic-toast-${++count}`,
    description,
    action,
    duration,
    onClose,
  }: ToastOptions = {},
  type?: ToastStatus
) {
  // A button that leaves by itself is gone before everybody has reached it
  const time = duration ?? (type === "error" || action ? 0 : 7000)
  whenReady(() =>
    manager.add({
      id,
      title,
      description,
      type,
      timeout: Number.isFinite(time) ? time : 0,
      priority: type === "error" ? "high" : "low",
      data: { action },
      onClose,
    })
  )
  return id
}

/** Shows a toast from anywhere, also outside of components. Returns its id. */
const toast = Object.assign(
  (title: React.ReactNode, options?: ToastOptions) => show(title, options),
  {
    success: (title: React.ReactNode, options?: ToastOptions) =>
      show(title, options, "success"),
    error: (title: React.ReactNode, options?: ToastOptions) =>
      show(title, options, "error"),
    /** Stays until it is updated through its id, or dismissed. */
    loading: (title: React.ReactNode, options?: ToastOptions) =>
      show(title, options, "loading"),
    /** One toast from start to end. Returns the same promise. */
    promise: <Value,>(
      promise: Promise<Value>,
      texts: {
        loading: string
        success: ToastText<Value>
        error: ToastText<unknown>
      }
    ) => {
      const id = show(texts.loading, {}, "loading")
      const settle = <Result,>(
        type: ToastStatus,
        text: ToastText<Result>,
        result: Result
      ) => {
        const said = typeof text === "function" ? text(result) : text
        if (typeof said === "string") show(said, { id }, type)
        else show(said.title, { ...said, id }, type)
      }
      promise.then(
        (value) => settle("success", texts.success, value),
        (reason: unknown) => settle("error", texts.error, reason)
      )
      return promise
    },
    /** Closes one toast, or all of them. */
    dismiss: (id?: string) => whenReady(() => manager.close(id)),
  }
)

type ToasterProps = {
  /** Names the group for screen readers. */
  label?: string
  /** Names the close button for screen readers. */
  closeLabel?: string
}

/** The place where toasts appear. Render it once, in the root layout. */
function Toaster({
  label = "Notifications",
  closeLabel = "Close",
}: ToasterProps) {
  React.useEffect(keepSpeed, [])
  // Runs after the provider below has started to listen
  React.useEffect(() => {
    const waiting = early ?? []
    early = null
    waiting.forEach((task) => task())
    return () => {
      early = []
    }
  }, [])

  return (
    <ToastPrimitive.Provider toastManager={manager} limit={3}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          aria-label={label}
          className="fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom),calc(var(--mystic-below,0px)+0.5rem))] z-60 mx-auto grid w-[calc(100%-2rem)] max-w-96 rounded-(--mystic-radius-toast) outline-offset-[calc(var(--mystic-tray-gap)+2px)] outline-(--mystic-ring) transition-[translate] duration-(--mystic-duration) ease-mystic focus-visible:outline-2 motion-reduce:transition-none [:root:has([data-slot=action-bar-place][data-over=window][data-open])_&]:-translate-y-[calc(var(--mystic-height-control)+0.75rem)]"
        >
          <Toasts closeLabel={closeLabel} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

function Toasts({ closeLabel }: { closeLabel: string }) {
  const { toasts } = ToastPrimitive.useToastManager<ToastData>()
  return toasts.map((toast) => (
    <ToastItem key={toast.id} toast={toast} closeLabel={closeLabel} />
  ))
}

function ToastItem({
  toast,
  closeLabel,
}: {
  toast: ToastPrimitive.Root.ToastObject<ToastData>
  closeLabel: string
}) {
  const root = React.useRef<HTMLDivElement>(null)
  const status = toast.type as ToastStatus | undefined
  const action = toast.data?.action
  const calm = useCalm(status)
  useToastMotion(root, toast.transitionStatus === "ending")

  return (
    <ToastPrimitive.Root
      ref={root}
      toast={toast}
      swipeDirection="down"
      data-slot="toast"
      className={cn(
        "group/toast mystic-on-card relative z-[calc(50-var(--toast-index))] col-start-1 row-start-1 h-(--toast-frontmost-height) w-full origin-bottom cursor-grab touch-none self-end text-start text-mystic-ink outline-none select-none active:cursor-grabbing",
        // Each one behind the first looks out a little above it, and is a little smaller
        "[transform:translateY(calc(var(--toast-swipe-movement-y)+var(--toast-index)*-11px))_scale(calc(1-var(--toast-index)*.055))]",
        "[transition:transform_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),opacity_.25s] motion-reduce:transition-none",
        // With the pointer or the keyboard on them, they stand above each other
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateY(calc(var(--toast-swipe-movement-y)-var(--toast-offset-y)-var(--toast-index)*var(--mystic-gap)))]",
        // The space between two of them still counts as being on them
        "data-expanded:after:absolute data-expanded:after:inset-x-0 data-expanded:after:top-full data-expanded:after:h-(--mystic-gap)",
        // Without a transition, or the base would wait for one that no longer moves anything
        "data-ending-style:pointer-events-none data-ending-style:transition-none data-limited:opacity-0"
      )}
    >
      <div
        data-slot="toast-surface"
        data-status={status}
        data-calm={calm ? "" : undefined}
        className="mystic-sheet absolute inset-0 rounded-(--mystic-radius-toast) outline-offset-[calc(var(--mystic-tray-gap)+2px)] outline-(--mystic-ring) group-focus-visible/toast:outline-2"
      />
      <ToastPrimitive.Content
        data-slot="toast-content"
        className="mystic-inlay relative grid min-h-[calc(3.5rem+var(--mystic-step))] grid-cols-[1.125rem_minmax(0,1fr)_auto_auto] items-center gap-x-3 py-(--mystic-pad-row) pe-(--mystic-pad-small) ps-[calc(1.1875rem+var(--mystic-half))] transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100 motion-reduce:transition-none"
      >
        {status ? <StatusIcon status={status} /> : <InfoIcon />}
        <div>
          <ToastPrimitive.Title className="text-sm/5 font-semibold wrap-anywhere">
            <Changing>{toast.title}</Changing>
          </ToastPrimitive.Title>
          <ToastPrimitive.Description className="text-[0.8125rem]/5 wrap-anywhere text-mystic-mute">
            <Changing>{toast.description}</Changing>
          </ToastPrimitive.Description>
        </div>
        {action ? (
          <Button
            size="sm"
            variant="secondary"
            className="col-start-3"
            onClick={() => {
              // First, so that what the action opens gives the focus back to the page
              manager.close(toast.id)
              action.onClick()
            }}
          >
            {action.label}
          </Button>
        ) : null}
        <ToastPrimitive.Close
          aria-label={closeLabel}
          className="relative col-start-4 -ms-2 grid size-(--mystic-height-small) cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-offset-2 outline-(--mystic-ring) transition-[background-color,scale] duration-(--mystic-duration) ease-mystic focus-visible:outline-2 active:scale-88 motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)] [@media(hover:hover)]:hover:bg-(--mystic-ghost-hover)"
        >
          <CloseIcon />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  )
}

/** Text that rises into place when a toast turns into another one. */
function Changing({ children }: { children: React.ReactNode }) {
  const [shown, setShown] = React.useState(children)
  const [changes, setChanges] = React.useState(0)
  if (children !== shown) {
    setShown(children)
    // Only plain text is compared. An element is new on every render
    if (typeof children === "string") setChanges(changes + 1)
  }
  return (
    <span
      key={changes}
      className={cn("block", changes > 0 && "mystic-swap-in")}
    >
      {children}
    </span>
  )
}

/** Success colors the tray for a moment. The check stays. */
function useCalm(status: ToastStatus | undefined) {
  const [calm, setCalm] = React.useState<ToastStatus>()
  React.useEffect(() => {
    if (status !== "success") return
    const timer = setTimeout(() => setCalm(status), 1800)
    return () => clearTimeout(timer)
  }, [status])
  return calm !== undefined && calm === status
}

/** It comes up as a small circle around its icon, opens to its full width, and leaves downward. */
function useToastMotion(
  root: React.RefObject<HTMLDivElement | null>,
  ending: boolean
) {
  const last = React.useRef<boolean | null>(null)
  const leaving = React.useRef<Animation>(null)

  React.useLayoutEffect(() => {
    const element = root.current
    if (!element || last.current === ending) return
    last.current = ending
    if (prefersReducedMotion()) return

    if (ending) {
      const swiped = element.hasAttribute("data-swipe-direction")
      const { translate, opacity } = getComputedStyle(element)
      leaving.current = element.animate(
        {
          translate: [translate, `0 ${element.offsetHeight + 60}px`],
          opacity: [opacity, "0"],
        },
        {
          // The base removes the toast when this has finished
          duration: swiped ? 180 : 300,
          easing: "cubic-bezier(.4,0,.9,.6)",
          fill: "forwards",
        }
      )
      return
    }

    if (leaving.current) {
      // Shown again on its way out: it turns around where it is
      const { translate, opacity } = getComputedStyle(element)
      leaving.current.cancel()
      leaving.current = null
      springTo(element, {
        translate: [translate, "0 0"],
        opacity: [opacity, "1"],
      })
      return
    }

    const surface = element.querySelector("[data-slot=toast-surface]")
    const content = element.querySelector("[data-slot=toast-content]")
    if (!surface || !content) return
    const { offsetWidth: width, offsetHeight: height } = element
    const size = 56
    const left = (width - size) / 2
    const top = height - size
    // The icon is centered 28px from the left. The circle is cut out around it and carried to the middle
    const side = 28 - size / 2
    const above = (height - size) / 2
    const corner = getComputedStyle(surface).borderRadius
    const open = { delay: 170 }

    springTo(element, { translate: [`0 ${height + 50}px`, "0 0"] })
    springTo(
      surface,
      {
        left: [`${left}px`, "0px"],
        top: [`${top}px`, "0px"],
        width: [`${size}px`, `${width}px`],
        height: [`${size}px`, `${height}px`],
        right: ["auto", "auto"],
        bottom: ["auto", "auto"],
        borderRadius: [`${size / 2}px`, corner],
      },
      open
    )
    springTo(
      content,
      {
        transform: [
          `translate(${left - side}px, ${top - above}px)`,
          "translate(0px, 0px)",
        ],
        clipPath: [
          `inset(${above}px ${width - side - size}px ${above}px ${side}px round ${size / 2}px)`,
          `inset(0px 0px 0px 0px round ${corner})`,
        ],
      },
      open
    )
    Array.from(content.children)
      .slice(1)
      .forEach((part, index) =>
        part.animate(
          { opacity: [0, 1], filter: ["blur(4px)", "blur(0px)"] },
          { duration: 260, delay: 300 + index * 50, fill: "backwards" }
        )
      )
  }, [root, ending])
}

export {
  Toaster,
  toast,
  type ToasterProps,
  type ToastOptions,
  type ToastStatus,
}
