"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/* Signs with two states. One turns into the other, so nobody has to look for it again. Where data-icons is
   "static" they change at once. CopyButton, PasswordField, Rating, SearchField, TimePicker, Tree, StatusDot,
   OfflineNotice, ThemeSwitch, LikeButton, Prompt, VoiceCall and Header share them. */

type MarkProps = { className?: string }

const drawing = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

const size = "block size-4.5 shrink-0 overflow-visible"

/** Moves on the spring, and fades with a plain ease. */
const moves =
  "[transition:translate_calc(var(--mystic-duration)*var(--mystic-icons,1))_var(--mystic-ease),scale_calc(var(--mystic-duration)*var(--mystic-icons,1))_var(--mystic-ease),rotate_calc(var(--mystic-duration)*var(--mystic-icons,1))_var(--mystic-ease),transform_calc(var(--mystic-duration)*var(--mystic-icons,1))_var(--mystic-ease),opacity_calc(.2s*var(--mystic-icons,1))_ease-out] motion-reduce:transition-none"

/** A line that is drawn when it is on, and taken back when it is not. Needs pathLength={1}. */
const drawn =
  "[stroke-dasharray:1] [transition:stroke-dashoffset_calc(.3s*var(--mystic-icons,1))_ease-out,opacity_.05s] motion-reduce:transition-none"
/** Taken back along its own way. It is only gone once nothing of it is left. */
const blank =
  "opacity-0 [stroke-dashoffset:1] [transition:stroke-dashoffset_calc(.18s*var(--mystic-icons,1))_ease-in,opacity_.04s_calc(.16s*var(--mystic-icons,1))] motion-reduce:transition-none"

/** Comes back once the line that was in its place has been taken back. */
const returning =
  "[transition:translate_calc(var(--mystic-duration)*var(--mystic-icons,1))_calc(.14s*var(--mystic-icons,1))_var(--mystic-ease),opacity_calc(.16s*var(--mystic-icons,1))_calc(.14s*var(--mystic-icons,1))_ease-out] motion-reduce:transition-none"

/** The two sheets close up and are gone, and the check is drawn where they were. Then it is taken back, and they part again. */
function CopyMark({ done, className }: MarkProps & { done: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <path
        d="M5.6 15.4A2.5 2.5 0 0 1 4.5 13V7A2.5 2.5 0 0 1 7 4.5h6c1 0 1.9.5 2.4 1.1"
        className={cn(
          done ? moves : returning,
          done && "translate-[3.5px_3.5px] opacity-0"
        )}
      />
      <path
        d="M11 8.5h6a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5h-6A2.5 2.5 0 0 1 8.5 17v-6A2.5 2.5 0 0 1 11 8.5"
        className={cn(
          done ? moves : returning,
          done && "translate-[-2px_-2px] opacity-0"
        )}
      />
      <path
        d="m5.5 12.5 4.2 4.2L18.5 8"
        pathLength={1}
        className={cn(drawn, done ? "delay-100" : blank)}
      />
    </svg>
  )
}

/** The lid comes down over the eye, and opens again. */
function EyeMark({ shut, className }: MarkProps & { shut: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <g
        className={cn(
          moves,
          "[transform-origin:12px_14px]",
          shut && "scale-y-10 opacity-0"
        )}
      >
        <path d="M3.5 12c1.8-3.6 4.8-5.5 8.5-5.5s6.7 1.9 8.5 5.5c-1.8 3.6-4.8 5.5-8.5 5.5S5.3 15.6 3.5 12" />
        <path d="M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
      </g>
      <path
        d="M3.5 10.8c1.8 3.1 4.8 4.7 8.5 4.7s6.7-1.6 8.5-4.7"
        className={cn(
          moves,
          "[transform-origin:12px_10px]",
          !shut && "scale-y-40 opacity-0"
        )}
      />
      <path
        d="M12 15.5v3M6.9 14.2l-1.6 2.4M17.1 14.2l1.6 2.4"
        pathLength={1}
        className={cn(drawn, shut ? "delay-120" : blank)}
      />
    </svg>
  )
}

/** A line goes across the microphone, and is taken back. */
function MicMark({ muted, className }: MarkProps & { muted: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <g className={cn(moves, muted && "opacity-55")}>
        <path d="M12 4a2.75 2.75 0 0 1 2.75 2.75v4.5a2.75 2.75 0 0 1-5.5 0v-4.5A2.75 2.75 0 0 1 12 4" />
        <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3" />
      </g>
      <path
        d="M4.5 4.5l15 15"
        pathLength={1}
        className={cn(drawn, !muted && blank)}
      />
    </svg>
  )
}

/** The microphone turns into the waves it hears, and back. */
function DictateMark({ hears, className }: MarkProps & { hears: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <g
        className={cn(
          moves,
          "[transform-origin:12px_12px]",
          hears && "scale-50 opacity-0"
        )}
      >
        <path d="M12 4a2.75 2.75 0 0 1 2.75 2.75v4.5a2.75 2.75 0 0 1-5.5 0v-4.5A2.75 2.75 0 0 1 12 4" />
        <path d="M6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3" />
      </g>
      {[
        ["M5 9v6", 0.86],
        ["M9.7 5.5v13", 1.12],
        ["M14.3 7.5v9", 0.74],
        ["M19 9.5v5", 0.98],
      ].map(([d, time], index) => (
        <g
          key={d}
          className={cn(
            moves,
            "[transform-origin:12px_12px]",
            !hears && "scale-y-0 opacity-0"
          )}
          style={{ transitionDelay: hears ? `${index * 40}ms` : undefined }}
        >
          <path
            d={d as string}
            className={cn("mystic-hears", !hears && "[animation:none]")}
            style={{ animationDuration: `${time}s` }}
          />
        </g>
      ))}
    </svg>
  )
}

/** The front of the folder tips forward. */
function FolderMark({ open, className }: MarkProps & { open: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <path d="M20.5 10.5V9.2A2.5 2.5 0 0 0 18 6.7h-6.1l-1.2-1.4a2.4 2.4 0 0 0-1.8-.8H6A2.5 2.5 0 0 0 3.5 7v10A2.5 2.5 0 0 0 6 19.5" />
      <path
        d="M6 19.5h12a2.5 2.5 0 0 0 2.5-2.5v-6.5"
        className={cn(
          moves,
          "[transform-origin:12px_19.5px]",
          open && "[transform:skewX(-16deg)] opacity-0"
        )}
      />
      <path
        d="M4.1 18.4 6.6 12a2.2 2.2 0 0 1 2-1.5h11.6a1.2 1.2 0 0 1 1.1 1.6l-2.1 5.9a2.2 2.2 0 0 1-2 1.5H6"
        className={cn(
          moves,
          "[transform-origin:12px_19.5px]",
          !open && "[transform:skewX(16deg)] opacity-0"
        )}
      />
    </svg>
  )
}

/** Three lines, of which the outer two cross and the middle one goes. */
function MenuMark({ open, className }: MarkProps & { open: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <path
        d="M5 7h14"
        className={cn(
          moves,
          "[transform-origin:12px_7px]",
          open && "[transform:translateY(5px)_rotate(45deg)]"
        )}
      />
      <path d="M5 12h14" className={cn(moves, open && "opacity-0")} />
      <path
        d="M5 17h14"
        className={cn(
          moves,
          "[transform-origin:12px_17px]",
          open && "[transform:translateY(-5px)_rotate(-45deg)]"
        )}
      />
    </svg>
  )
}

/** The lens turns into the ring that says something is on its way, and back into the lens. */
function SearchMark({
  searching,
  className,
}: MarkProps & { searching: boolean }) {
  return (
    <span
      data-slot="mark"
      aria-hidden="true"
      className={cn("relative block size-4.5 shrink-0", className)}
    >
      {/* Its status is that of a StatusIcon: a ring that is done stands still and is closed */}
      <span
        data-status={searching ? "loading" : "success"}
        className={cn(
          moves,
          "absolute inset-0",
          !searching && "translate-[-.75px_-.75px] scale-79"
        )}
      >
        <svg
          {...drawing}
          className="mystic-ring-turning absolute inset-0 size-full overflow-visible"
        >
          <circle
            cx="12"
            cy="12"
            r="8.25"
            pathLength={1}
            vectorEffect="non-scaling-stroke"
            strokeWidth={1.5}
            className="mystic-ring-drawn"
          />
        </svg>
      </span>
      <svg {...drawing} className="absolute inset-0 size-full overflow-visible">
        <path
          d="m16 16 4 4"
          pathLength={1}
          className={cn(drawn, searching ? blank : "delay-150")}
        />
      </svg>
    </span>
  )
}

/** A clock that shows the time it stands for, in minutes since midnight. Its hands take the shorter way. */
function ClockMark({ at, className }: MarkProps & { at: number | null }) {
  const time = at ?? 240
  const [hands, setHands] = React.useState(() => ({
    time,
    hour: time / 2,
    minute: time * 6,
  }))
  if (hands.time !== time)
    setHands({
      time,
      hour: hands.hour + shorter(time / 2 - hands.hour),
      minute: hands.minute + shorter(time * 6 - hands.minute),
    })

  const hand = cn(moves, "[transform-origin:12px_12px]")
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z" />
      <path
        d="M12 12V6.9"
        className={hand}
        style={{ rotate: `${hands.minute}deg` }}
      />
      <path
        d="M12 12V8.5"
        className={hand}
        style={{ rotate: `${hands.hour}deg` }}
      />
    </svg>
  )
}

const shorter = (turn: number) => ((((turn + 180) % 360) + 360) % 360) - 180

const star =
  "M12 4l2.41 5.28 5.77.66-4.28 3.93 1.15 5.69L12 16.7l-5.05 2.86 1.15-5.69-4.28-3.93 5.77-.66Z"

/**
 * A star that is empty or full. Its middle opens until it reaches the line around it. `fill` between 0 and 1
 * stands still: it shows an average, such as 0.3 of a star.
 */
function StarMark({
  fill,
  className,
  style,
}: MarkProps & { fill: number; style?: React.CSSProperties }) {
  const part = fill > 0 && fill < 1
  return (
    <svg
      data-slot="mark"
      data-full={fill > 0 ? "" : undefined}
      {...drawing}
      strokeWidth={1.75}
      className={cn("group/star", size, className)}
      style={style}
    >
      <path
        d={star}
        className="[transition:opacity_calc(.2s*var(--mystic-icons,1))_ease-out] [transition-delay:inherit] opacity-35 group-data-full/star:opacity-100 motion-reduce:transition-none"
        // Beside the part that is full, the line stays as quiet as that of an empty star
        style={part ? { opacity: 0.35 } : undefined}
      />
      {part ? (
        <path
          d={star}
          className="fill-current [clip-path:view-box_inset(0_calc(100%-var(--part))_0_0)] rtl:[clip-path:view-box_inset(0_0_0_calc(100%-var(--part)))]"
          // The star itself lies between 3 and 21 of the 24
          style={
            {
              "--part": `${((3 + fill * 18) / 24) * 100}%`,
            } as React.CSSProperties
          }
        />
      ) : (
        <path
          d={star}
          className={cn(
            "origin-[12px_12.6px] fill-current stroke-none [transition-delay:inherit]",
            moves,
            fill ? "opacity-100" : "scale-20 opacity-0"
          )}
        />
      )}
    </svg>
  )
}

/* What is cut out of the disc: nothing, a circle at its upper corner, a bar, a circle in the middle */
const cuts = {
  online: { x: 6, y: 6, width: 0, height: 0, rx: 0 },
  away: { x: -1.4, y: -1.4, width: 9, height: 9, rx: 4.5 },
  busy: { x: 2.8, y: 5, width: 6.4, height: 2, rx: 1 },
  offline: { x: 2.25, y: 2.25, width: 7.5, height: 7.5, rx: 3.75 },
}

/** Here, away, busy or gone: a disc, a moon, a disc with a bar, a ring. One cut that moves through it makes all of them. */
function PresenceMark({
  presence,
  className,
}: MarkProps & { presence: keyof typeof cuts }) {
  const id = React.useId()
  const { x, y, width, height, rx } = cuts[presence]
  const move =
    "calc(var(--mystic-duration) * var(--mystic-icons, 1)) var(--mystic-ease)"
  return (
    <svg
      data-slot="mark"
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={cn(
        "block size-full overflow-visible forced-colors:text-[CanvasText]",
        className
      )}
    >
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x="0"
        y="0"
        width="12"
        height="12"
      >
        <rect width="12" height="12" fill="#fff" />
        <rect
          fill="#000"
          className="motion-reduce:transition-none!"
          style={{
            x,
            y,
            width,
            height,
            rx,
            transition: ["x", "y", "width", "height", "rx"]
              .map((side) => `${side} ${move}`)
              .join(),
          }}
        />
      </mask>
      <circle cx="6" cy="6" r="6" fill="currentColor" mask={`url(#${id})`} />
    </svg>
  )
}

/** Three waves and the point they come from. Without a line they fade and are crossed out. They come back from the inside. */
function SignalMark({ on, className }: MarkProps & { on: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      {[
        "M12 18.2h.01",
        "M9 14.6a4.4 4.4 0 0 1 6 0",
        "M6.2 11.2a8.6 8.6 0 0 1 11.6 0",
        "M3.4 7.9a12.8 12.8 0 0 1 17.2 0",
      ].map((d, wave) => (
        <path
          key={d}
          d={d}
          className="[transition:opacity_calc(.3s*var(--mystic-icons,1))_ease-out,scale_calc(var(--mystic-duration)*var(--mystic-icons,1))_var(--mystic-ease)] [transform-origin:12px_18.2px] motion-reduce:transition-none"
          strokeWidth={wave ? 2 : 2.75}
          style={{
            opacity: on ? 1 : 0.35,
            scale: on ? 1 : 0.94,
            transitionDelay: `calc(${on ? wave * 0.09 : 0}s * var(--mystic-icons, 1))`,
          }}
        />
      ))}
      <path
        d="m4.5 4.5 15 15"
        pathLength={1}
        className={cn(drawn, on && blank)}
      />
    </svg>
  )
}

/** The sun draws in its rays and turns into the moon. */
function ThemeMark({ night, className }: MarkProps & { night: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <path
        d="M18.6 12h1.8M16.67 16.67l1.27 1.27M12 18.6v1.8M7.33 16.67l-1.27 1.27M5.4 12H3.6M7.33 7.33 6.06 6.06M12 5.4V3.6M16.67 7.33l1.27-1.27"
        className={cn(
          moves,
          "[transform-origin:12px_12px]",
          night && "scale-40 rotate-45 opacity-0"
        )}
      />
      <circle
        cx="12"
        cy="12"
        r="3.5"
        className={cn(
          moves,
          "[transform-origin:12px_12px]",
          night && "scale-190 opacity-0"
        )}
      />
      <path
        d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7"
        className={cn(
          moves,
          "[transform-origin:12px_12px]",
          !night && "scale-50 -rotate-60 opacity-0"
        )}
      />
    </svg>
  )
}

const heart =
  "M12 19.5s-7.5-4.3-7.5-9.9A4.1 4.1 0 0 1 12 7.3a4.1 4.1 0 0 1 7.5 2.3c0 5.6-7.5 9.9-7.5 9.9Z"

/** A heart that fills from its middle until it reaches the line around it. */
function HeartMark({ full, className }: MarkProps & { full: boolean }) {
  return (
    <svg data-slot="mark" {...drawing} className={cn(size, className)}>
      <path d={heart} />
      <path
        d={heart}
        className={cn(
          moves,
          "[transform-origin:12px_12.5px] fill-current stroke-none",
          !full && "scale-20 opacity-0"
        )}
      />
    </svg>
  )
}

export {
  ClockMark,
  CopyMark,
  DictateMark,
  EyeMark,
  FolderMark,
  HeartMark,
  MenuMark,
  MicMark,
  PresenceMark,
  SearchMark,
  SignalMark,
  StarMark,
  ThemeMark,
}
