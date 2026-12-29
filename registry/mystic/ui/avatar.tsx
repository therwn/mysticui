"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

type AvatarSize = "xs" | "sm" | "md" | "lg"

/** Height, corner, and how far one lies over the next. The corners are those of a control of that height. */
const sizes: Record<
  AvatarSize,
  { box: number; corner: number; over: number; className: string }
> = {
  xs: { box: 24, corner: 8, over: 4, className: "size-6 text-[0.625rem]" },
  sm: { box: 32, corner: 12, over: 6, className: "size-8 text-xs" },
  md: { box: 40, corner: 16, over: 8, className: "size-10 text-sm" },
  lg: { box: 56, corner: 24, over: 12, className: "size-14 text-lg" },
}

const face =
  "relative inline-grid shrink-0 place-items-center overflow-clip bg-(--mystic-avatar) align-middle leading-none font-semibold text-[color-mix(in_srgb,var(--mystic-ink)_78%,var(--mystic-avatar))] select-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--mystic-edge)] forced-colors:border"

const GroupContext = React.createContext<AvatarSize | undefined>(undefined)

type AvatarProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Whose it is. Read out, and shortened to initials where there is no picture. */
  name: string
  /** The picture. Until it is there, or if it cannot be loaded, the initials are. */
  src?: string | null
  /** 24, 32, 40 or 56px. */
  size?: AvatarSize
}

function Avatar({
  name,
  src,
  size: ownSize,
  className,
  style,
  ...props
}: AvatarProps) {
  const size = ownSize ?? React.use(GroupContext) ?? "md"
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role="img"
      aria-label={name}
      className={cn(face, sizes[size].className, className)}
      style={{ borderRadius: sizes[size].corner, ...style }}
      {...props}
    >
      {/* In a group the letters stand in the middle of what is left to see */}
      <span
        aria-hidden="true"
        className="-translate-x-(--mystic-covered,0px) rtl:translate-x-(--mystic-covered,0px)"
      >
        {initials(name)}
      </span>
      {src ? (
        <AvatarPrimitive.Image
          src={src}
          alt=""
          className="absolute inset-0 size-full object-cover transition-opacity duration-250 data-starting-style:opacity-0 motion-reduce:transition-none"
        />
      ) : null}
    </AvatarPrimitive.Root>
  )
}

type AvatarGroupProps = React.ComponentProps<"ul"> & {
  /** Shows this many, and how many more there are. */
  max?: number
  size?: AvatarSize
  /** All there are, when you pass only the first few. */
  total?: number
}

/** Avatars that lie over each other. A gap is cut out around each one, so it works on any ground. */
function AvatarGroup({
  max = 4,
  size = "sm",
  total,
  className,
  children,
  ...props
}: AvatarGroupProps) {
  const all = React.Children.toArray(children)
  const count = Math.max(total ?? 0, all.length)
  // "+1" would take the room of the one it stands for
  const shown = all.slice(0, count === max + 1 && all.length === count ? count : max)
  const more = count - shown.length
  const { over, corner, className: box } = sizes[size]

  return (
    <GroupContext value={size}>
      <ul
        data-slot="avatar-group"
        className={cn("flex w-fit", className)}
        {...props}
      >
        {[
          ...shown,
          more > 0 ? (
            <span
              key="more"
              className={cn(face, box, "font-medium tabular-nums")}
              style={{ borderRadius: corner }}
            >
              +{more}
            </span>
          ) : null,
        ]
          .filter(Boolean)
          .map((avatar, index, { length }) => (
            <li
              key={index}
              className="flex rtl:-scale-x-100 rtl:*:-scale-x-100"
              style={
                {
                  marginInlineStart: index ? -over : undefined,
                  ...(index < length - 1 && {
                    clipPath: besideNext(size),
                    "--mystic-covered": `${over / 2 + 1}px`,
                  }),
                } as React.CSSProperties
              }
            >
              {avatar}
            </li>
          ))}
      </ul>
    </GroupContext>
  )
}

/** Everything but the next avatar and 2px around it. */
function besideNext(size: AvatarSize) {
  const { box, corner, over } = sizes[size]
  const r = corner + 2
  const side = box + 4 - 2 * r
  const arc = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`
  return `path(evenodd, "M-99 -99H999V999H-99Z M${box - over - 2 + r} -2h${side}${arc(r, r)}v${side}${arc(-r, r)}h${-side}${arc(-r, -r)}v${-side}${arc(r, -r)}Z")`
}

/** The first letters of the first and the last name, without what stands before them, as in "Harbor (EU)". */
function initials(name: string) {
  const words = name.trim().split(/\s+/)
  // Montgomery is the last name of Christopher Montgomery III
  if (words.length > 2 && /^(?:jr|sr|ii|iii|iv)\.?$/i.test(words.at(-1)!))
    words.pop()
  const letters = words
    .map((word) => /[\p{L}\p{N}]/u.exec(word)?.[0])
    .filter((letter) => letter !== undefined)
  const both = letters.length > 1 ? [letters[0], letters.at(-1)] : letters
  return both.join("").toUpperCase()
}

export {
  Avatar,
  AvatarGroup,
  type AvatarGroupProps,
  type AvatarProps,
  type AvatarSize,
}
