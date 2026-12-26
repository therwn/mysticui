"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  CloseIcon,
  ErrorIcon,
  InfoIcon,
  SuccessIcon,
  WarningIcon,
} from "@/components/mystic/icons"

type BannerTone = "neutral" | "accent" | "success" | "warning" | "error"

type BannerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The news, in one sentence. */
  children: React.ReactNode
  tone?: BannerTone
  /** Takes the place of the sign of the tone. A Badge fits too. Neutral has none by itself. */
  icon?: React.ReactNode
  /** One small Button or link. */
  action?: React.ReactNode
  /** To let it come and go. It rolls up into the top of the page. */
  open?: boolean
  /** Adds a cross, and says that it was pressed. */
  onClose?: () => void
  /**
   * Adds the cross too, and does not come back for who has closed it. The name of this news, such as
   * "summer-sale": the next one with another name is shown to everybody again.
   */
  remember?: string
  closeLabel?: string
}

/** News for the whole site or app, across the top of every page. Goes first in the layout, above the header. */
function Banner({
  children,
  tone = "neutral",
  icon,
  action,
  open: asked = true,
  onClose,
  remember,
  closeLabel = "Close",
  className,
  ...props
}: BannerProps) {
  const [closed, setClosed] = React.useState(false)
  const [wasAsked, setWasAsked] = React.useState(asked)
  if (wasAsked !== asked) {
    setWasAsked(asked)
    if (!remember) setClosed(false)
  }
  const [forgotten, forget] = useMemory(remember)
  const open = asked && !closed && !forgotten
  // On the server nobody knows who has closed it. The page asks before it paints, so it does not jump
  const fresh = React.useSyncExternalStore(
    () => () => {},
    () => false,
    () => true
  )
  const Sign = signs[tone]
  const sign = icon ?? (Sign ? <Sign /> : null)

  return (
    <div
      data-slot="banner"
      data-closed={open ? undefined : ""}
      suppressHydrationWarning={Boolean(remember)}
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cn(
        "group/banner @container grid grid-rows-[1fr] text-start [transition:grid-template-rows_var(--mystic-duration)_var(--mystic-ease),visibility_var(--mystic-duration)] data-closed:invisible data-closed:grid-rows-[0fr] motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      {fresh && remember ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem(${JSON.stringify(PREFIX + remember).replaceAll("<", "\\u003c")}))document.currentScript.parentElement.dataset.closed=""}catch{}`,
          }}
        />
      ) : null}
      {/* It lies at the bottom of the cut, so it goes up and out of the page instead of being covered */}
      <div className="flex min-h-0 flex-col justify-end overflow-clip">
        <div
          data-tone={tone}
          data-icon-trigger=""
          // The edges at the sides and at the top lie outside of the page. The tray below stays in it
          className="mystic-note relative -mx-px -mt-px mb-[calc(var(--mystic-tray-gap)*1.25)] flex min-h-[calc(var(--mystic-height-button)+1px)] shrink-0 items-start gap-2 pt-1.25 pb-1 ps-[calc(var(--mystic-pad)+1px)] pe-[calc(0.25rem+1px)] text-sm/5 transition-opacity duration-200 group-data-closed/banner:opacity-0 @3xl:px-14"
        >
          <div className="flex min-w-0 flex-1 gap-2 @3xl:justify-center">
            {sign ? (
              <span
                data-tone={tone}
                className="flex h-(--mystic-height-small) shrink-0 items-center text-mystic-mute data-[tone=accent]:text-mystic-accent data-[tone=error]:text-mystic-error data-[tone=success]:text-mystic-success data-[tone=warning]:text-mystic-warning"
              >
                {sign}
              </span>
            ) : null}
            {/* Below the words, the action starts where they do. A ghost has no edge of its own, so its words do */}
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 has-[[data-tone=ghost]]:gap-x-5">
              <p className="min-w-0 py-[calc((var(--mystic-height-small)-1.25rem)/2)] text-pretty wrap-anywhere">
                {children}
              </p>
              {action ? (
                <div className="mystic-inlay flex shrink-0 has-[>[data-tone=ghost]]:-ms-(--mystic-pad-small)">
                  {action}
                </div>
              ) : null}
            </div>
          </div>
          {onClose || remember ? (
            <button
              type="button"
              aria-label={closeLabel}
              onClick={() => {
                setClosed(true)
                forget()
                onClose?.()
              }}
              className="relative grid size-(--mystic-height-small) shrink-0 cursor-pointer place-items-center rounded-(--mystic-radius-small) text-mystic-mute outline-0 outline-offset-[-2px] outline-(--mystic-ring) transition-colors duration-200 [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5 @3xl:absolute @3xl:end-3"
            >
              <CloseIcon />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

const signs = {
  neutral: null,
  accent: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  error: ErrorIcon,
}

const PREFIX = "mystic-banner:"

/** Whether this news was closed in this browser before. */
function useMemory(name: string | undefined) {
  const read = () => {
    try {
      return Boolean(name && localStorage.getItem(PREFIX + name))
    } catch {
      return false
    }
  }
  const known = React.useSyncExternalStore(
    () => () => {},
    read,
    () => false
  )
  const forget = () => {
    try {
      if (name) localStorage.setItem(PREFIX + name, "1")
    } catch {
      // Without storage it is only gone until the next visit
    }
  }
  return [known, forget] as const
}

export { Banner, type BannerProps, type BannerTone }
