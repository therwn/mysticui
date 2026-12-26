import * as React from "react"

/* What FileUpload and Prompt share about files that are dropped, pasted or chosen. */

export type Point = { x: number; y: number }

export type RejectReason = "type" | "size" | "count"

const rejections: Record<RejectReason, (name: string) => string> = {
  type: (name) => `${name} is not a kind of file that fits here.`,
  size: (name) => `${name} is too large.`,
  count: (name) => `${name} is one file too many.`,
}

/** Why a file was left out, in English. */
export const saysNo = (file: File, reason: RejectReason) =>
  rejections[reason](file.name)

/** As the browser reads `accept` for its own window. Files that are dropped are not checked by it. */
function accepts(file: File, accept: string | undefined) {
  const kinds = accept?.split(",").map((kind) => kind.trim().toLowerCase())
  if (!kinds?.some(Boolean)) return true
  const [type, name] = [file.type.toLowerCase(), file.name.toLowerCase()]
  return kinds.some((kind) =>
    kind.startsWith(".")
      ? name.endsWith(kind)
      : kind.endsWith("/*")
        ? type.startsWith(kind.slice(0, -1))
        : type === kind
  )
}

/** Those that may stay, and the first one that may not. */
export function fits(
  files: readonly File[],
  {
    accept,
    maxSize,
    room,
  }: {
    accept?: string
    maxSize?: number
    /** How many more there may be. */ room: number
  }
) {
  let refused: { file: File; reason: RejectReason } | null = null
  const good = files.filter((file) => {
    const reason: RejectReason | null = !accepts(file, accept)
      ? "type"
      : maxSize !== undefined && file.size > maxSize
        ? "size"
        : room <= 0
          ? "count"
          : null
    if (reason) refused ??= { file, reason }
    else room--
    return !reason
  })
  return {
    good,
    refused: refused as { file: File; reason: RejectReason } | null,
  }
}

const units = ["byte", "kilobyte", "megabyte", "gigabyte"]

/** "3.2 MB", or "1.4 / 3.2 MB" on the way there. */
export function sizes(bytes: number, locale: string | undefined, all?: number) {
  const unit = Math.min(
    Math.floor(Math.log10(Math.max(all ?? bytes, 1)) / 3),
    units.length - 1
  )
  const say = (value: number, style?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, {
      // The digits do not come and go while it grows
      minimumFractionDigits: all && unit > 1 ? 1 : 0,
      maximumFractionDigits: unit > 1 ? 1 : 0,
      ...style,
    }).format(value / 1000 ** unit)
  const whole = say(all ?? bytes, {
    style: "unit",
    unit: units[unit],
    // "820 byte" would be the short form
    unitDisplay: unit ? "short" : "long",
  })
  return all === undefined ? whole : `${say(bytes)} / ${whole}`
}

/**
 * Knows when files are held over the page, and over the zone. While the zone is there, files that are let
 * go beside it do nothing: the browser would leave the page and open them.
 */
export function useDragging(
  zone: React.RefObject<HTMLElement | null>,
  disabled: boolean,
  onDrop: (files: File[], from: Point) => void
) {
  const [state, setState] = React.useState({
    near: false,
    over: false,
    count: 0,
  })
  const drop = React.useEffectEvent(onDrop)

  React.useEffect(() => {
    const element = zone.current
    if (!element || disabled) return
    // Entering one part of the page comes before leaving the last one
    let depth = 0
    const holdsFiles = (event: DragEvent) =>
      event.dataTransfer?.types.includes("Files") ?? false
    const lean = (x: number, y: number) => {
      element.style.setProperty("--lean-x", `${x}px`)
      element.style.setProperty("--lean-y", `${y}px`)
    }
    const end = () => {
      depth = 0
      lean(0, 0)
      setState((now) => ({ ...now, near: false, over: false }))
    }
    const enter = (event: DragEvent) => {
      if (!holdsFiles(event)) return
      depth++
      setState((now) => ({
        ...now,
        near: true,
        count: event.dataTransfer!.items.length || 1,
      }))
    }
    const leave = (event: DragEvent) => {
      if (holdsFiles(event) && --depth <= 0) end()
    }
    const move = (event: DragEvent) => {
      if (!holdsFiles(event) || event.defaultPrevented) return
      event.preventDefault()
      const over = element.contains(event.target as Node)
      event.dataTransfer!.dropEffect = over ? "copy" : "none"
      const box = element.getBoundingClientRect()
      const reach = (away: number, most: number) =>
        Math.max(-most, Math.min(most, away * 0.12))
      if (over) {
        lean(
          reach(event.clientX - box.left - box.width / 2, 28),
          reach(event.clientY - box.top - box.height / 2, 8)
        )
      } else lean(0, 0)
      setState((now) => (now.over === over ? now : { ...now, over }))
    }
    const release = (event: DragEvent) => {
      if (!holdsFiles(event) || event.defaultPrevented) return end()
      event.preventDefault()
      const over = element.contains(event.target as Node)
      end()
      if (!over) return
      drop([...event.dataTransfer!.files], {
        x: event.clientX,
        y: event.clientY,
      })
    }
    window.addEventListener("dragenter", enter)
    window.addEventListener("dragleave", leave)
    window.addEventListener("dragover", move)
    window.addEventListener("drop", release)
    return () => {
      window.removeEventListener("dragenter", enter)
      window.removeEventListener("dragleave", leave)
      window.removeEventListener("dragover", move)
      window.removeEventListener("drop", release)
    }
  }, [zone, disabled])

  return state
}
