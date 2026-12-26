"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { prefersReducedMotion } from "@/lib/mystic-motion"
import { PictureIcon } from "@/components/mystic/icons"

type ImageProps = Omit<React.ComponentProps<"img">, "width" | "height"> & {
  src: string
  /** What can be seen in it. `""` for a picture that only decorates. */
  alt: string
  /** The size of the file, or any numbers with the same proportion. They keep the room free. */
  width: number
  height: number
  /** A tiny version of it, 16 to 32px wide, as a data address. Seen until the picture is there. */
  preview?: string
  /** One line below it. */
  caption?: React.ReactNode
  /** Goes around in place of the plain `<img>`, such as the `Image` of Next.js. */
  render?: React.ReactElement<React.ComponentProps<"img">>
  /** Applies to the whole: its width and its corners. */
  className?: string
}

type State = "waiting" | "clearing" | "there" | "missing"

/** A picture that keeps its room and clears up when it is there, instead of building up from the top. */
function Image({
  src,
  alt,
  width,
  height,
  preview,
  caption,
  render,
  className,
  onLoad,
  onError,
  ref,
  ...props
}: ImageProps) {
  const picture = React.useRef<HTMLImageElement>(null)
  React.useImperativeHandle(ref, () => picture.current!)
  const soft = React.useRef<HTMLCanvasElement>(null)
  const softer = React.useRef<HTMLCanvasElement>(null)
  const ground = React.useRef<HTMLSpanElement>(null)
  const [loaded, setLoaded] = React.useState<{ src: string; state: State }>({
    src,
    state: "waiting",
  })
  const state = loaded.src === src ? loaded.state : "waiting"

  React.useLayoutEffect(() => {
    const image = picture.current
    // It was there before this page woke up, so there is nothing to wait for
    if (image?.complete && image.naturalWidth)
      setLoaded({ src, state: "there" })
    else if (image?.complete && image.currentSrc)
      setLoaded({ src, state: "missing" })
  }, [src])

  /** Two copies with few pixels lie over it and go, one after the other. So it gets sharper without a filter. */
  function clear() {
    const image = picture.current
    const layers = [softer.current, soft.current]
    if (!image || prefersReducedMotion() || layers.some((layer) => !layer))
      return setLoaded({ src, state: "there" })
    layers.forEach((layer, index) => {
      const canvas = layer!
      canvas.width = index ? 40 : 12
      canvas.height = Math.max(1, Math.round((canvas.width * height) / width))
      const pen = canvas.getContext("2d")
      if (!pen) return
      pen.imageSmoothingQuality = "high"
      // As the picture lies in its box: it covers it
      const scale = Math.max(
        canvas.width / image.naturalWidth,
        canvas.height / image.naturalHeight
      )
      const wide = image.naturalWidth * scale
      const high = image.naturalHeight * scale
      pen.drawImage(
        image,
        (canvas.width - wide) / 2,
        (canvas.height - high) / 2,
        wide,
        high
      )
    })
    setLoaded({ src, state: "clearing" })
    const fade = (layer: Element, delay: number, duration: number) =>
      layer.animate(
        { opacity: [1, 0] },
        { delay, duration, easing: "ease-in-out", fill: "both" }
      )
    if (ground.current) fade(ground.current, 0, 180)
    fade(layers[0]!, 90, 320)
    const last = fade(layers[1]!, 260, 460)
    last.finished.then(
      () => setLoaded({ src, state: "there" }),
      () => {}
    )
  }

  const image = {
    ...props,
    src,
    alt,
    width,
    height,
    ref: picture,
    "data-slot": "image-picture",
    onLoad: (event: React.SyntheticEvent<HTMLImageElement>) => {
      if (state !== "there") clear()
      onLoad?.(event)
    },
    onError: (event: React.SyntheticEvent<HTMLImageElement>) => {
      setLoaded({ src, state: "missing" })
      onError?.(event)
    },
    className: cn(
      "block size-full rounded-[inherit] object-cover text-transparent",
      state === "missing" && "invisible"
    ),
  }

  const frame = (
    <span
      data-slot="image"
      data-state={state}
      className={cn(
        "relative block w-full rounded-(--mystic-radius-control) after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--mystic-swatch-edge)]",
        !caption && className
      )}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {render ? (
        React.cloneElement(render, image)
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" decoding="async" {...image} alt={alt} />
      )}
      {state === "there" ? null : (
        <span
          aria-hidden={state !== "missing" || undefined}
          className="absolute inset-0 rounded-[inherit]"
        >
          <canvas
            ref={soft}
            className={cn(
              "absolute inset-0 size-full rounded-[inherit]",
              state !== "clearing" && "invisible"
            )}
          />
          <canvas
            ref={softer}
            className={cn(
              "absolute inset-0 size-full rounded-[inherit]",
              state !== "clearing" && "invisible"
            )}
          />
          <span
            ref={ground}
            className="absolute inset-0 grid place-content-center justify-items-center gap-2 rounded-[inherit] bg-(--mystic-well-ground,var(--mystic-track)) bg-cover bg-center p-4 text-center text-[0.8125rem]/5 text-mystic-mute"
            style={
              preview && state !== "missing"
                ? { backgroundImage: `url("${preview}")` }
                : undefined
            }
          >
            {state === "missing" ? (
              <>
                <PictureIcon />
                {alt ? <span aria-hidden="true">{alt}</span> : null}
              </>
            ) : null}
          </span>
        </span>
      )}
    </span>
  )

  if (!caption) return frame
  return (
    <figure className={cn("w-full", className)}>
      {frame}
      <figcaption className="px-(--mystic-pad) pt-2 text-start text-[0.8125rem]/5 text-mystic-mute">
        {caption}
      </figcaption>
    </figure>
  )
}

export { Image, type ImageProps }
