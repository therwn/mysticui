"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { sizes } from "@/lib/mystic-files"
import { useLanguage } from "@/lib/mystic-language"
import { Button } from "@/components/mystic/button"
import { buttonVariants } from "@/components/mystic/button-variants"
import { CloseIcon, DownloadIcon, FileIcon } from "@/components/mystic/icons"

type FileCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** With its ending: "Prices 2027.pdf". */
  name: string
  /** In bytes. */
  size?: number
  /** One more thing about it, such as "Yesterday" or "12 pages". */
  detail?: React.ReactNode
  /** A small picture of what is in it. */
  preview?: string
  /** Where it lies. The card opens it, and with `download` there is a button that saves it. */
  href?: string
  /** Opens it in your app instead, for example in a Dialog. */
  onOpen?: () => void
  /** Saves the file at `href`, or calls this. */
  download?: boolean | (() => void)
  onRemove?: () => void
  downloadLabel?: string
  removeLabel?: string
  /** The language of the size. Without it, that of the page. */
  locale?: string
}

/** A file: what it is, how big it is, and how to get it. */
function FileCard({
  name,
  size,
  detail,
  preview,
  href,
  onOpen,
  download = false,
  onRemove,
  downloadLabel = "Download",
  removeLabel = "Remove",
  locale,
  className,
  ...props
}: FileCardProps) {
  const language = useLanguage(locale)
  const dot = name.lastIndexOf(".")
  const kind = dot > 0 ? name.slice(dot + 1) : ""
  // The ending says what it is, so a long name gives way in its middle
  const cut = Math.max(0, name.length - Math.min(kind.length + 5, 12))
  const opens = Boolean(href || onOpen)
  const about = [
    size === undefined ? null : sizes(size, language),
    detail,
  ].filter((part) => part !== null && part !== undefined && part !== false)

  const title = (
    <span
      className="flex w-fit max-w-full"
      // Both halves read in the direction of the name, not of the page
      dir={/[\u0590-\u08ff]/.test(name) ? "rtl" : "ltr"}
      title={name}
    >
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="min-w-0 truncate whitespace-pre">
        {name.slice(0, cut)}
      </span>
      <span aria-hidden="true" className="shrink-0 whitespace-pre">
        {name.slice(cut)}
      </span>
    </span>
  )
  // The whole card is the way in, and its buttons lie above that
  const way =
    "min-w-0 rounded-(--mystic-radius-control) text-start outline-0 outline-offset-2 outline-(--mystic-ring) after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--mystic-ring)"

  return (
    <div
      data-slot="file-card"
      data-icon-trigger={opens ? "" : undefined}
      className={cn(
        "mystic-well relative flex min-h-(--mystic-height-control) w-full min-w-0 items-center gap-3 rounded-(--mystic-radius-control) p-1 pe-2 text-start text-sm/5 transition-colors duration-200 forced-colors:border",
        opens && "hover:bg-(--mystic-ghost-hover)",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="mystic-knob relative grid size-(--mystic-height-button) shrink-0 place-items-center overflow-clip rounded-(--mystic-radius-button) text-mystic-mute"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full rounded-[inherit] object-cover"
          />
        ) : kind && kind.length <= 4 ? (
          <span className="text-[0.6875rem]/4 font-semibold uppercase">
            {kind}
          </span>
        ) : (
          <FileIcon />
        )}
      </span>
      <span className="min-w-0 flex-1">
        {href && !onOpen ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className={cn(way, "block")}
          >
            {title}
          </a>
        ) : onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            className={cn(way, "block max-w-full cursor-pointer")}
          >
            {title}
          </button>
        ) : (
          title
        )}
        {about.length ? (
          <span className="block truncate text-xs/4 text-mystic-mute tabular-nums">
            {about.map((part, index) => (
              <React.Fragment key={index}>
                {index ? <span aria-hidden="true"> · </span> : null}
                <bdi>{part}</bdi>
              </React.Fragment>
            ))}
          </span>
        ) : null}
      </span>
      {download || onRemove ? (
        <span className="relative z-1 flex shrink-0">
          {typeof download === "function" ? (
            <Button
              size="sm"
              variant="ghost"
              icon={<DownloadIcon />}
              aria-label={`${downloadLabel} ${name}`}
              onClick={download}
            />
          ) : download && href ? (
            <a
              href={href}
              download={name}
              aria-label={`${downloadLabel} ${name}`}
              data-tone="ghost"
              data-pressable=""
              data-icon="only"
              className={buttonVariants({ size: "sm" })}
            >
              <DownloadIcon />
            </a>
          ) : null}
          {onRemove ? (
            <Button
              size="sm"
              variant="ghost"
              icon={<CloseIcon />}
              aria-label={`${removeLabel} ${name}`}
              onClick={onRemove}
            />
          ) : null}
        </span>
      ) : null}
    </div>
  )
}

export { FileCard, type FileCardProps }
