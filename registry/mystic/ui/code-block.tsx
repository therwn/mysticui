"use client"

import * as React from "react"
import { Tabs } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"
import {
  linesOf,
  piecesOf,
  type CodeKind,
  type CodePiece,
} from "@/lib/mystic-code"
import {
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { CopyButton } from "@/components/mystic/copy-button"
import { ChevronDownIcon } from "@/components/mystic/icons"
import { fadeSides } from "@/components/mystic/list"

type CodeFile = {
  /** What the tab says. Also the value of `file`. */
  name: string
  code: string
  language?: string
}

type CodeBlockProps = Omit<React.ComponentProps<"div">, "title"> & {
  code?: string
  /** Such as "tsx", "css", "json", "bash" or "python". Any other stays in one color. */
  language?: string
  /** What stands above the code, usually the path of the file. */
  title?: React.ReactNode
  /** Several files, or the same command for several tools, with a tab for each. Instead of `code`. */
  files?: readonly CodeFile[]
  /** The name of the file that is shown. */
  file?: string
  defaultFile?: string
  onFileChange?: (name: string) => void
  lineNumbers?: boolean
  /** The line it is about, or the first and the last one. The rest steps back. */
  marked?: number | readonly [from: number, to: number]
  /** Shows this many lines at first, and a button for all of them. */
  fold?: number
  copyable?: boolean
  copyLabel?: string
  copiedLabel?: string
  /** What the button of `fold` says. */
  moreLabel?: (lines: number) => string
  lessLabel?: string
}

/** Every line is 20px high, in every density. */
const LINE = 20

/** Code in color. When it changes, every line that stays goes to its new place. */
function CodeBlock({
  code: ownCode = "",
  language: ownLanguage,
  title,
  files,
  file: ownFile,
  defaultFile,
  onFileChange,
  lineNumbers = false,
  marked,
  fold,
  copyable = true,
  copyLabel = "Copy code",
  copiedLabel,
  moreLabel = (lines) => `Show all ${lines} lines`,
  lessLabel = "Show less",
  className,
  ...props
}: CodeBlockProps) {
  const [inner, setInner] = React.useState(defaultFile ?? files?.[0]?.name)
  const name = ownFile ?? inner
  const shown = files?.find((one) => one.name === name) ?? files?.[0]
  const code = (shown?.code ?? ownCode).replace(/^\n+|\s+$/g, "")
  const language = shown ? shown.language : ownLanguage

  const root = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const { lines, gone, sweep } = useLines(root, code, language)
  const folds = fold !== undefined && lines.length > fold + 1
  const folded = folds && !open
  useHeight(root, `${lines.length} ${folded}`)

  // Nothing above the code: the button stands beside it
  const bare = !title && !files

  const copy = copyable ? (
    <CopyButton text={code} label={copyLabel} copiedLabel={copiedLabel} />
  ) : null
  const [from, to] =
    marked === undefined
      ? [0, 0]
      : typeof marked === "number"
        ? [marked, marked]
        : marked

  const body = (
    <div
      data-slot="code-block-body"
      className="relative flex overflow-clip"
      style={
        folded
          ? {
              height: `calc(${fold * LINE}px${bare ? " + var(--code-top)" : ""})`,
            }
          : undefined
      }
    >
      <Mark from={from} to={to} below={!bare} />
      {lineNumbers ? (
        <div
          aria-hidden="true"
          className={cn(
            "relative shrink-0 ps-(--mystic-pad) pb-(--code-top) text-end font-mono text-[0.8125rem]/5 text-mystic-mute tabular-nums select-none",
            bare && "pt-(--code-top)"
          )}
        >
          {lines.map((_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
      ) : null}
      <Sideways
        label={typeof title === "string" ? title : (shown?.name ?? "Code")}
        className={cn(
          "min-w-0 flex-1 pb-(--code-top)",
          bare && "pt-(--code-top)"
        )}
      >
        <pre className="relative w-max min-w-full px-(--mystic-pad) font-mono text-[0.8125rem]/5">
          <code>
            {lines.map(({ id, pieces }, index) => (
              <span
                key={id}
                data-line={id}
                className={cn(
                  "block min-h-5 transition-opacity duration-300",
                  from > 0 &&
                    (index + 1 < from || index + 1 > to) &&
                    "opacity-50"
                )}
              >
                <Pieces pieces={pieces} />
                {"\n"}
              </span>
            ))}
          </code>
          {gone.length ? (
            <span aria-hidden="true" className="select-none">
              {gone.map(({ id, pieces, at }) => (
                <Leaving key={id} at={at} onGone={sweep}>
                  <Pieces pieces={pieces} />
                </Leaving>
              ))}
            </span>
          ) : null}
        </pre>
      </Sideways>
      {!bare || !copy ? null : (
        <div className="relative shrink-0 p-2">{copy}</div>
      )}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-px bottom-0 h-16 bg-linear-to-t from-(--mystic-well) to-transparent transition-opacity duration-300",
          !folded && "opacity-0"
        )}
      />
    </div>
  )

  const block = cn(
    "[--code-top:calc(.875rem+var(--mystic-half))] mystic-well min-w-0 rounded-(--mystic-radius-control) text-start text-sm/5 text-mystic-ink transition-[background-color,box-shadow] duration-350",
    className
  )
  const more = folds ? (
    <div className="flex p-2 pt-0">
      <Button
        size="sm"
        variant="ghost"
        aria-expanded={open}
        className="text-mystic-mute hover:text-mystic-ink"
        icon={
          <ChevronDownIcon
            className={cn(
              "transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic motion-reduce:transition-none",
              open && "rotate-180"
            )}
          />
        }
        onClick={() => {
          setOpen(!open)
          // The end of a long file is far from its beginning
          const top = root.current?.getBoundingClientRect().top ?? 0
          if (open && top < 0)
            root.current?.scrollIntoView({
              block: "start",
              behavior: prefersReducedMotion() ? "auto" : "smooth",
            })
        }}
      >
        {open ? lessLabel : moreLabel(lines.length)}
      </Button>
    </div>
  ) : null

  if (!files)
    return (
      <div
        ref={root}
        dir="ltr"
        data-slot="code-block"
        className={block}
        {...props}
      >
        {title ? (
          <div className="flex h-(--mystic-height-control) items-center gap-2 ps-(--mystic-pad) pe-2">
            <span className="min-w-0 flex-1 truncate text-[0.8125rem]/5 text-mystic-mute">
              {title}
            </span>
            {copy}
          </div>
        ) : null}
        {body}
        {more}
      </div>
    )

  return (
    <Tabs.Root
      ref={root}
      dir="ltr"
      data-slot="code-block"
      value={shown?.name}
      onValueChange={(next: string) => {
        setInner(next)
        onFileChange?.(next)
      }}
      className={block}
      {...props}
    >
      <div className="flex h-(--mystic-height-control) items-center gap-2 px-2">
        <TabRow>
          {files.map((one) => (
            <Tabs.Tab
              key={one.name}
              value={one.name}
              className="relative flex h-(--mystic-height-small) shrink-0 cursor-pointer items-center rounded-(--mystic-radius-small) px-(--mystic-pad-row) text-[0.8125rem]/5 whitespace-nowrap text-mystic-mute outline-0 -outline-offset-2 outline-(--mystic-ring) transition-colors duration-250 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 data-active:text-mystic-ink pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]"
            >
              {one.name}
            </Tabs.Tab>
          ))}
        </TabRow>
        {title ? (
          <span className="min-w-0 shrink truncate text-[0.8125rem]/5 text-mystic-mute">
            {title}
          </span>
        ) : null}
        {copy}
      </div>
      {/* One panel for all of them, so the lines that two files share can stay */}
      <Tabs.Panel value={shown?.name} tabIndex={-1} className="outline-none">
        {body}
        {more}
      </Tabs.Panel>
    </Tabs.Root>
  )
}

/** The tabs, with one patch that slides below them. */
function TabRow({ children }: { children: React.ReactNode }) {
  const row = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = row.current
    if (!element) return
    const observer = new ResizeObserver(() => fadeSides(element))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <Tabs.List
      ref={row}
      activateOnFocus
      onScroll={(event) => fadeSides(event.currentTarget)}
      className="relative isolate flex min-w-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain mystic-fade-sides [scrollbar-width:none] pointer-coarse:my-[calc(var(--mystic-half)-.375rem)] pointer-coarse:py-[calc(.375rem-var(--mystic-half))]"
    >
      {children}
      {/* After the tabs, because its script looks for the chosen one while the page is still being read */}
      <Tabs.Indicator
        renderBeforeHydration
        className="absolute top-0 left-0 -z-1 h-(--mystic-height-small) w-(--active-tab-width) pointer-coarse:top-[calc(.375rem-var(--mystic-half))] translate-x-(--active-tab-left) rounded-(--mystic-radius-small) bg-(--mystic-highlight) transition-[translate,width] duration-(--mystic-duration) ease-mystic motion-reduce:transition-none"
      />
    </Tabs.List>
  )
}

/** Lies behind the lines it is about, from edge to edge, and slides to the next ones. */
function Mark({
  from,
  to,
  below,
}: {
  from: number
  to: number
  below: boolean
}) {
  const [last, setLast] = React.useState({ from, to })
  // On its way out it stays where it was
  if (from > 0 && (last.from !== from || last.to !== to)) setLast({ from, to })
  if (last.from <= 0) return null

  return (
    <span
      aria-hidden="true"
      data-slot="code-block-mark"
      className={cn(
        "pointer-events-none absolute inset-x-1 top-0 rounded-lg bg-(--mystic-picked) [transition:translate_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),opacity_.25s] motion-reduce:transition-none starting:opacity-0",
        from <= 0 && "opacity-0"
      )}
      style={{
        translate: `0 calc(${(last.from - 1) * LINE - 2}px${below ? "" : " + var(--code-top)"})`,
        height: (last.to - last.from + 1) * LINE + 4,
      }}
    />
  )
}

function Pieces({ pieces }: { pieces: CodePiece[] }) {
  return pieces.map(({ text, kind }, index) =>
    kind ? (
      <span key={index} className={colors[kind]}>
        {text}
      </span>
    ) : (
      text
    )
  )
}

const colors: Partial<Record<CodeKind, string>> = {
  note: "text-mystic-mute",
  sign: "text-mystic-mute",
  text: "text-(--mystic-code-text)",
  pattern: "text-(--mystic-code-text)",
  tag: "text-(--mystic-code-name)",
  prop: "text-(--mystic-code-prop)",
  number: "text-(--mystic-code-prop)",
  word: "text-(--mystic-code-word)",
}

/** Only the colors, for code that something else lays out, such as `renderCode` of an Answer. */
function CodeColors({ code, language }: { code: string; language?: string }) {
  return <Pieces pieces={piecesOf(code, language)} />
}

/** Something wider than the block scrolls by itself, and dissolves where it goes on. */
function Sideways({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: React.ReactNode
}) {
  const row = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const element = row.current
    if (!element?.firstElementChild) return
    const observer = new ResizeObserver(() => {
      fadeSides(element)
      // Only what scrolls takes the keyboard
      if (element.scrollWidth > element.clientWidth + 1) element.tabIndex = 0
      else element.removeAttribute("tabindex")
    })
    observer.observe(element)
    observer.observe(element.firstElementChild, { box: "border-box" })
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={row}
      role="group"
      aria-label={label}
      onScroll={(event) => fadeSides(event.currentTarget)}
      className={cn(
        "overflow-x-auto overflow-y-clip overscroll-x-contain rounded-(--mystic-radius-small) mystic-fade-sides outline-0 -outline-offset-2 outline-(--mystic-ring) [scrollbar-width:none] focus-visible:outline-2",
        className
      )}
    >
      {children}
    </div>
  )
}

type Line = { id: number; key: string; pieces: CodePiece[] }

/** Gives every line a name that it keeps when the code around it changes, and moves it to its new place. */
function useLines(
  root: React.RefObject<HTMLDivElement | null>,
  code: string,
  language: string | undefined
) {
  const [state, setState] = React.useState(() => ({
    code,
    language,
    ...nameLines([], linesOf(code, language), 0),
  }))
  let now = state
  if (state.code !== code || state.language !== language) {
    now = {
      code,
      language,
      ...nameLines(state.lines, linesOf(code, language), state.next),
    }
    setState(now)
  }
  const { lines, gone, was } = now

  React.useLayoutEffect(() => {
    const block = root.current
    if (!block || !was || prefersReducedMotion()) return
    const spots = new Map(
      [...block.querySelectorAll<HTMLElement>("[data-line]")].map((line) => [
        line.dataset.line,
        line,
      ])
    )
    // First everything is read, then everything is moved
    const moves = lines.map(({ id }, index) => {
      const line = spots.get(String(id))!
      const from = was.get(id)
      const seen = parseFloat(getComputedStyle(line).translate.split(" ")[1])
      return {
        line,
        by:
          from === undefined ? undefined : (from - index) * LINE + (seen || 0),
      }
    })
    for (const { line, by } of moves) {
      line.getAnimations().forEach((animation) => {
        if (animation.id === "code-line") animation.cancel()
      })
      if (by === undefined)
        line.animate(
          { opacity: [0, 1] },
          {
            id: "code-line",
            duration: 320,
            delay: 140,
            fill: "backwards",
            easing: "ease-out",
          }
        )
      else if (by)
        springTo(line, { translate: [`0 ${by}px`, "0 0"] }, { id: "code-line" })
    }
  }, [root, lines, was])

  const sweep = React.useCallback(
    () => setState((last) => (last.gone.length ? { ...last, gone: [] } : last)),
    []
  )
  return { lines, gone, sweep }
}

/** Fades out where it was. */
function Leaving({
  at,
  onGone,
  children,
}: {
  at: number
  onGone: () => void
  children: React.ReactNode
}) {
  const line = React.useRef<HTMLSpanElement>(null)

  React.useLayoutEffect(() => {
    if (!line.current || prefersReducedMotion()) return onGone()
    const fade = line.current.animate(
      { opacity: [1, 0] },
      { duration: 160, easing: "ease-out", fill: "forwards" }
    )
    fade.onfinish = onGone
    return () => {
      fade.onfinish = null
    }
  }, [onGone])

  return (
    <span
      ref={line}
      className="pointer-events-none absolute start-(--mystic-pad)"
      style={{ top: at * LINE }}
    >
      {children}
    </span>
  )
}

function nameLines(before: Line[], pieces: CodePiece[][], next: number) {
  const fresh = pieces.map((line) => ({
    pieces: line,
    key: line.map(({ text }) => text).join(""),
  }))
  const pairs = pairsOf(
    before.map(({ key }) => key),
    fresh.map(({ key }) => key)
  )
  const kept = new Set(pairs.values())
  const lines: Line[] = fresh.map((line, index) => {
    const from = pairs.get(index)
    return { ...line, id: from === undefined ? next++ : before[from].id }
  })
  return {
    lines,
    next,
    /** Where each line was. Nothing moves the first time. */
    was: before.length
      ? new Map(before.map(({ id }, index) => [id, index]))
      : null,
    gone: before.flatMap((line, at) => (kept.has(at) ? [] : [{ ...line, at }])),
  }
}

/** Which line of the new code is which one of the old: the longest list of lines that both have in this order. */
function pairsOf(old: string[], now: string[]) {
  const pairs = new Map<number, number>()
  let start = 0
  while (start < old.length && start < now.length && old[start] === now[start])
    pairs.set(start, start++)
  let end = 0
  while (
    end < old.length - start &&
    end < now.length - start &&
    old[old.length - 1 - end] === now[now.length - 1 - end]
  ) {
    end++
    pairs.set(now.length - end, old.length - end)
  }
  const a = old.slice(start, old.length - end)
  const b = now.slice(start, now.length - end)
  // Two long files that have nothing to do with each other just change over
  if (!a.length || !b.length || a.length * b.length > 2e5) return pairs
  const wide = b.length + 1
  const table = new Uint16Array((a.length + 1) * wide)
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i * wide + j] =
        a[i] === b[j]
          ? table[(i + 1) * wide + j + 1] + 1
          : Math.max(table[(i + 1) * wide + j], table[i * wide + j + 1])
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) pairs.set(start + j++, start + i++)
    else if (table[(i + 1) * wide + j] >= table[i * wide + j + 1]) i++
    else j++
  }
  return pairs
}

/** The block grows and shrinks on the spring when it gets more lines or fewer. */
function useHeight(root: React.RefObject<HTMLDivElement | null>, size: string) {
  const last = React.useRef<{ size: string; height: number }>(null)
  const moving = React.useRef<Animation>(null)

  React.useLayoutEffect(() => {
    const body = root.current?.querySelector<HTMLElement>(
      "[data-slot=code-block-body]"
    )
    if (!body) return
    const from =
      moving.current?.playState === "running"
        ? body.getBoundingClientRect().height
        : last.current?.height
    const speed = speedOf(moving.current)
    moving.current?.cancel()
    moving.current = null
    const height = body.offsetHeight
    const changed = last.current !== null && last.current.size !== size
    last.current = { size, height }
    if (!changed || from === undefined || Math.abs(from - height) < 1) return
    if (prefersReducedMotion()) return
    moving.current = springOn(
      springTo(body, { height: [`${from}px`, `${height}px`] }),
      speed
    )
  }, [root, size])
}

export { CodeBlock, CodeColors, type CodeBlockProps, type CodeFile }
