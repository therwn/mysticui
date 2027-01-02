"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import type { VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import {
  prefersReducedMotion,
  shake,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { buttonVariants } from "@/components/mystic/button-variants"
import { StatusIcon } from "@/components/mystic/status-icon"

/** Set by a row that hands out the width itself, such as the actions of a dialog. */
const ButtonRow = React.createContext(false)

type ButtonStatus = "idle" | "loading" | "success" | "error"

type ButtonProps = Omit<
  React.ComponentProps<typeof ButtonPrimitive>,
  "className"
> &
  VariantProps<typeof buttonVariants> & {
    className?: string
    variant?: "primary" | "secondary" | "ghost" | "danger"
    /** Shown before the label, or alone without one. The status icon takes its place while there is one. */
    icon?: React.ReactNode
    /**
     * Where the task is. A button sized by its own label folds into a small
     * square while loading. With fullWidth it keeps its size, so nothing
     * around it moves.
     */
    status?: ButtonStatus
    loadingText?: React.ReactNode
    successText?: React.ReactNode
    errorText?: React.ReactNode
  }

function Button({
  className,
  variant = "primary",
  size = "md",
  fullWidth: ownWidth,
  icon,
  status,
  loadingText,
  successText,
  errorText,
  disabled,
  children,
  ref,
  ...props
}: ButtonProps) {
  const inRow = React.useContext(ButtonRow)
  const fullWidth = ownWidth ?? inRow
  const current = status ?? "idle"
  const loading = current === "loading"
  const element = React.useRef<HTMLElement | null>(null)

  const labels: Record<ButtonStatus, React.ReactNode> = {
    idle: children,
    loading: loadingText ?? children,
    success: successText ?? children,
    error: errorText ?? children,
  }
  // Without words it is a square around its icon
  const collapsed = !fullWidth && (loading || labels[current] == null)

  // The label on its way out stays for a moment, so the two can pass each other
  const [shown, setShown] = React.useState(current)
  const [leaving, setLeaving] = React.useState<ButtonStatus | null>(null)
  if (shown !== current) {
    setShown(current)
    setLeaving(shown)
  }
  const wasCollapsed =
    !fullWidth &&
    (leaving === "loading" || (leaving !== null && labels[leaving] == null))
  const rolls =
    leaving !== null &&
    (collapsed || wasCollapsed || labels[leaving] !== labels[current])

  useStatusMotion(element, status)

  const setRef = React.useCallback(
    (node: HTMLElement | null) => {
      element.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )

  const iconOf = (state: ButtonStatus) =>
    state === "idle" ? icon : <StatusIcon status={state} />
  const leadingIcon = iconOf(current)
  // Between two statuses it is one icon that draws itself. From and to that of the button, two pass each other
  const swaps =
    leaving !== null && (leaving === "idle") !== (current === "idle")
  const oldIcon = swaps ? iconOf(leaving) : null
  const leavesWithIcon = oldIcon && !leadingIcon

  return (
    <>
      <ButtonPrimitive
        data-slot="button"
        data-tone={variant}
        data-size={size}
        data-pressable=""
        data-status={current === "idle" ? undefined : current}
        data-icon={leadingIcon ? "" : undefined}
        data-collapsed={collapsed ? "" : undefined}
        aria-busy={loading || undefined}
        disabled={disabled || loading}
        focusableWhenDisabled={loading}
        className={cn(
          buttonVariants({ size, fullWidth }),
          collapsed && "px-0 data-icon:ps-0",
          // For as long as a label can be wider than the button
          rolls && "overflow-clip",
          // On touch the label is cut instead, because the place that takes the press is higher than the button
          !rolls && "pointer-coarse:overflow-visible",
          className
        )}
        {...props}
        ref={setRef}
      >
        {leadingIcon ? (
          <span data-slot="button-icon" className="relative flex shrink-0">
            <span
              key={current === "idle" ? "own" : "status"}
              className={cn("flex", oldIcon && "mystic-sign-in")}
            >
              {leadingIcon}
            </span>
            {oldIcon ? (
              <span
                key={`leaving-${leaving}`}
                aria-hidden="true"
                className="mystic-sign-out absolute inset-0 flex"
                onAnimationEnd={() => {
                  // Words need longer, and they say so themselves
                  if (!rolls) setLeaving(null)
                }}
              >
                {oldIcon}
              </span>
            ) : null}
          </span>
        ) : null}
        <span
          key={current}
          className={cn(
            "inline-block",
            // So a long label can be cut with dots. While labels roll, it keeps its width
            !rolls && "min-w-0 pointer-coarse:overflow-x-clip",
            leadingIcon && "ms-2",
            collapsed && "sr-only",
            rolls && !collapsed && "mystic-roll-in"
          )}
          onAnimationEnd={(event) => {
            if (event.animationName === "mystic-roll-rise") setLeaving(null)
          }}
        >
          {labels[current]}
        </span>
        {rolls && !wasCollapsed ? (
          <span
            key={`leaving-${leaving}`}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 left-1/2 -translate-1/2",
              // An icon beside the old label had pushed it 11px off center
              leadingIcon && iconOf(leaving) && "ml-2.75 rtl:-ml-2.75",
              // Where no icon comes after it, the old one leaves with its label
              leavesWithIcon && "-ml-0.5 rtl:ml-0.5"
            )}
          >
            <span className="mystic-roll-out flex items-center gap-2">
              {leavesWithIcon ? iconOf(leaving) : null}
              {labels[leaving]}
            </span>
          </span>
        ) : null}
      </ButtonPrimitive>
      {status === undefined ? null : (
        <span role="status" className="sr-only">
          {current === "idle" ? null : labels[current]}
        </span>
      )}
    </>
  )
}

/** Carries the button from one status to the next: its width, its icon, and a shake on error. */
function useStatusMotion(
  element: React.RefObject<HTMLElement | null>,
  status: ButtonStatus | undefined
) {
  const tracked = status !== undefined
  const last = React.useRef({ status, width: 0, icon: null as number | null })
  const width = React.useRef<Animation | null>(null)

  // Remembers the size that is on screen, also in the middle of an animation
  React.useEffect(() => {
    const button = element.current
    if (!tracked || !button) return
    const observer = new ResizeObserver(([entry]) => {
      last.current.width = entry.borderBoxSize[0].inlineSize
    })
    observer.observe(button)
    return () => observer.disconnect()
  }, [element, tracked])

  React.useLayoutEffect(() => {
    const button = element.current
    const from = last.current
    if (!button || status === undefined) return

    const speed = speedOf(width.current)
    width.current?.cancel()
    const next = {
      status,
      width: parseFloat(getComputedStyle(button).width),
      icon: iconOffset(button),
    }
    last.current = next
    if (from.status === undefined || from.status === status) return
    if (prefersReducedMotion()) return

    if (from.width && Math.abs(from.width - next.width) > 0.5) {
      width.current = springOn(
        springTo(button, { width: [`${from.width}px`, `${next.width}px`] }),
        speed
      )
    }
    const icon = button.querySelector("[data-slot=button-icon]")
    if (icon && next.icon !== null) {
      if (from.icon === null) {
        springTo(icon, { transform: ["scale(0.4)", "none"], opacity: [0, 1] })
      } else if (Math.abs(from.icon - next.icon) > 1) {
        springTo(icon, {
          transform: [`translateX(${from.icon - next.icon}px)`, "none"],
        })
      }
    }
    if (status === "error") shake(button)
  }, [element, status])
}

/** How far the icon sits from the middle of the button. */
function iconOffset(button: HTMLElement) {
  const icon = button.querySelector<HTMLElement>("[data-slot=button-icon]")
  if (!icon) return null
  return icon.offsetLeft + icon.offsetWidth / 2 - button.offsetWidth / 2
}

export { Button, ButtonRow, type ButtonProps, type ButtonStatus }
