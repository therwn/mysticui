"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { Dialog } from "@base-ui/react/dialog"
import { useRender } from "@base-ui/react/use-render"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"
import { contrastOf } from "@/lib/mystic-colors"
import { scopeOf, type Scope } from "@/lib/mystic-scope"
import { ActionRow } from "@/components/mystic/action-row"
import { Button } from "@/components/mystic/button"
import type { HeaderLinkProps } from "@/components/mystic/header"
import { ChevronDownIcon } from "@/components/mystic/icons"
import { fadeEdges, ScrollBar } from "@/components/mystic/list"
import { MenuMark } from "@/components/mystic/marks"

/** What the link that is pointed at brings with it. */
type Look = { id: string; ground?: string; line?: React.ReactNode }

const WindowContext = React.createContext<{
  part: string | null
  setPart: (part: string | null) => void
  look: Look | null
  setLook: React.Dispatch<React.SetStateAction<Look | null>>
  stage: HTMLElement | null
}>({
  part: null,
  setPart: () => {},
  look: null,
  setLook: () => {},
  stage: null,
})

/** Where the bar is in the window or in the container, and what the ground of the menu comes out of. */
type From = Scope & {
  bar: React.CSSProperties
  /** How far from the edge of the window the logo begins. The words stand on the same line. */
  line: number
  cut: string
}

function fromOf(
  bar: HTMLElement | null,
  source: HTMLElement | null,
  container?: HTMLElement | null
): From {
  if (!bar || !source) return { bar: {}, line: 24, cut: "inset(0 0 100% 0)" }
  const { left, top, width, height } = bar.getBoundingClientRect()
  const box = source.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const frame =
    container?.getBoundingClientRect() ??
    new DOMRect(0, 0, clientWidth, clientHeight)
  const { paddingLeft, paddingRight, borderRadius } = getComputedStyle(bar)
  const corner =
    source === bar ? borderRadius : getComputedStyle(source).borderRadius
  const logo = bar.querySelector("[data-slot=header-logo]") ?? bar
  const at = logo.getBoundingClientRect()
  const inner = getComputedStyle(logo)
  return {
    ...scopeOf(bar),
    line:
      inner.direction === "rtl"
        ? frame.right - at.right + parseFloat(inner.paddingRight)
        : at.left - frame.left + parseFloat(inner.paddingLeft),
    bar: {
      left: left - frame.left,
      top: top - frame.top,
      width,
      height,
      paddingLeft,
      paddingRight,
    },
    cut: `inset(${box.top - frame.top}px ${frame.right - box.right}px ${frame.bottom - box.bottom}px ${box.left - frame.left}px round ${corner})`,
  }
}

/** White or black words, whichever can be read on the ground. */
const themeOn = (ground: string) =>
  contrastOf("#ffffff", ground) >= 4.5 ||
  contrastOf("#ffffff", ground) > contrastOf("#141518", ground)
    ? "dark"
    : "light"

/** How far the other words may step back and still be read. */
function dimOn(ground: string) {
  const ink = themeOn(ground) === "dark" ? "#ffffff" : "#141518"
  const enough = [0.6, 0.7, 0.8, 0.9].find((part) => {
    const alpha = Math.round(part * 255).toString(16)
    return contrastOf(`${ink}${alpha}`, ground) >= 3.2
  })
  return enough ?? 1
}

type HeaderWindowProps = {
  /** The bar it stands in for. The name and the button stay where they are. */
  bar: HTMLElement | null
  /** What it fills instead of the window. */
  container?: HTMLElement | null
  /** Large words with a picture beside them, instead of rows. */
  large: boolean
  label: string
  menuLabel: string
  closeLabel: string
  logo?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
}

/** A menu that fills the window. Its ground grows out of the bar, or out of the button where the bar has no ground. */
function HeaderWindow({
  bar,
  container,
  large,
  label,
  menuLabel,
  closeLabel,
  logo,
  actions,
  children,
}: HeaderWindowProps) {
  const [open, setOpen] = React.useState(false)
  const [from, setFrom] = React.useState<From>({
    bar: {},
    line: 24,
    cut: "",
  })
  const button = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (!open) return
    const measure = () => {
      // A window that has become wide shows the words in the bar again
      if (!button.current?.offsetWidth) return setOpen(false)
      setFrom(fromOf(bar, large ? button.current : bar, container))
    }
    addEventListener("resize", measure)
    return () => removeEventListener("resize", measure)
  }, [open, bar, large, container])

  return (
    <Dialog.Root
      open={open}
      onOpenChange={setOpen}
      // The page around a container can still be scrolled
      modal={container ? "trap-focus" : true}
    >
      <Button
        ref={button}
        variant={large ? "primary" : "ghost"}
        icon={<MenuMark open={open} />}
        aria-label={large ? undefined : menuLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setFrom(fromOf(bar, large ? button.current : bar, container))
          setOpen(true)
        }}
      >
        {large ? menuLabel : undefined}
      </Button>
      <Dialog.Portal
        container={container}
        data-surface={from.surface}
        data-density={from.density}
        data-icons={from.icons}
        className={from.theme}
      >
        <Dialog.Popup
          data-slot="header-window"
          aria-label={label}
          finalFocus={button}
          style={{ "--from": from.cut } as React.CSSProperties}
          // Its parts ask it for the room, not the window
          className={cn(
            container ? "absolute" : "fixed",
            "group/window inset-0 z-50 [container-name:window] [container-type:size] overflow-clip bg-mystic-card text-start text-sm/5 text-mystic-ink outline-none [clip-path:inset(0px_0px_0px_0px_round_0px)] [transition:clip-path_var(--mystic-duration)_var(--mystic-ease)] data-ending-style:[clip-path:var(--from)] data-starting-style:[clip-path:var(--from)] motion-reduce:transition-none"
          )}
        >
          <Inside
            {...{ large, label, menuLabel, closeLabel, logo, actions, open }}
            bar={from.bar}
            line={from.line}
            surface={from.surface}
            // It has done its work once it leads somewhere
            leave={({ target }) => {
              if (target instanceof Element && target.closest("a[href]"))
                setOpen(false)
            }}
          >
            {children}
          </Inside>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Inside({
  large,
  label,
  closeLabel,
  logo,
  actions,
  open,
  bar,
  line,
  surface,
  leave,
  children,
}: Omit<HeaderWindowProps, "bar" | "menuLabel" | "container"> & {
  open: boolean
  bar: React.CSSProperties
  line: number
  surface?: string
  leave: (event: React.MouseEvent) => void
}) {
  const [part, setPart] = React.useState<string | null>(null)
  const [look, setLook] = React.useState<Look | null>(null)
  const [stage, setStage] = React.useState<HTMLElement | null>(null)
  const list = React.useRef<HTMLElement>(null)
  // The lines cross once it is there
  const [crossed, setCrossed] = React.useState(false)
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setCrossed(open))
    return () => cancelAnimationFrame(frame)
  }, [open])
  React.useLayoutEffect(() => {
    const element = list.current
    if (!element?.firstElementChild) return
    const observer = new ResizeObserver(() => fadeEdges(element))
    observer.observe(element)
    observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [])
  const context = React.useMemo(
    () => ({ part, setPart, look, setLook, stage }),
    [part, look, stage]
  )
  const ground = large ? look?.ground : undefined

  return (
    <WindowContext value={context}>
      <div
        onClick={leave}
        // The words, the focus and the button take the colors that fit the ground
        data-surface={ground ? (surface ?? "deep") : undefined}
        className={cn(
          "absolute inset-0 flex flex-col text-mystic-ink",
          ground && themeOn(ground)
        )}
        style={
          {
            background: ground,
            "--dim": ground ? dimOn(ground) : 0.6,
            "--line": `${line}px`,
          } as React.CSSProperties
        }
      >
        {large ? (
          <div
            ref={setStage}
            aria-hidden="true"
            className="absolute inset-0 overflow-clip"
          />
        ) : null}
        <div
          className="absolute z-10 flex items-center justify-between"
          style={bar}
        >
          {logo ?? <span />}
          <Dialog.Close
            render={
              <Button
                variant={large ? "primary" : "ghost"}
                icon={<MenuMark open={crossed} />}
                aria-label={large ? undefined : closeLabel}
              >
                {large ? closeLabel : undefined}
              </Button>
            }
          />
        </div>
        <div
          className="flex min-h-0 flex-1 flex-col [transition:opacity_.2s_ease_.1s] group-data-ending-style/window:opacity-0 group-data-ending-style/window:[transition:opacity_.12s_ease] group-data-starting-style/window:opacity-0 motion-reduce:transition-none!"
          style={{
            paddingTop: Number(bar.top ?? 0) + Number(bar.height ?? 0) + 8,
          }}
        >
          <div className="relative flex min-h-0 flex-1 flex-col">
            <nav
              ref={list}
              aria-label={label}
              onScroll={(event) => fadeEdges(event.currentTarget)}
              className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none]"
            >
              <div
                className={
                  large
                    ? "grid w-fit max-w-full ps-(--line) py-2 @5xl/window:my-auto"
                    : "px-[max(var(--line)-var(--mystic-pad-small),0.25rem)] pb-4"
                }
              >
                {children}
              </div>
            </nav>
            <ScrollBar />
          </div>
          {large ? (
            <div className="relative flex min-h-11 shrink-0 items-end justify-between gap-8 px-(--line) pt-4 pb-6 text-base/6">
              <div>{actions}</div>
              <p aria-live="polite" className="@max-5xl/window:hidden">
                {look?.line}
              </p>
            </div>
          ) : actions ? (
            <ActionRow
              shakes="[data-slot=header-window]"
              className="mt-0 px-[max(var(--line)-var(--mystic-pad-row),1rem)] pt-(--mystic-pad) pb-[max(var(--mystic-pad),env(safe-area-inset-bottom))]"
            >
              {actions}
            </ActionRow>
          ) : null}
        </div>
      </div>
    </WindowContext>
  )
}

const wide =
  "flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) text-start text-[1.625rem]/8 font-semibold tracking-[-0.03em] outline-0 -outline-offset-2 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2"

const InMenu = React.createContext(false)

/** A word that opens its links below itself. The first one is open, or the one this page is in. */
function WindowMenu({
  label,
  large,
  children,
}: {
  label: string
  large: boolean
  children: React.ReactNode
}) {
  const id = React.useId()
  const { part, setPart } = React.useContext(WindowContext)
  const root = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (large || !root.current) return
    const all = root.current.parentElement?.querySelectorAll(
      "[data-slot=header-part]"
    )
    const here = root.current.querySelector("[aria-current]")
    const other = [...(all ?? [])].some((one) =>
      one.querySelector("[aria-current]")
    )
    if (here || (!other && all?.[0] === root.current)) setPart(id)
  }, [id, large, setPart])

  if (large)
    return (
      <section aria-labelledby={id} className="py-3">
        <h3 id={id} className="text-base/6 text-mystic-mute">
          {label}
        </h3>
        <InMenu value={true}>{children}</InMenu>
      </section>
    )
  return (
    <Collapsible.Root
      ref={root}
      data-slot="header-part"
      open={part === id}
      onOpenChange={(open) => setPart(open ? id : null)}
      className="group/part"
    >
      <Collapsible.Trigger className={wide}>
        {label}
        <ChevronDownIcon className="size-5 transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-data-open/part:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>
      <Collapsible.Panel
        keepMounted
        className="h-(--collapsible-panel-height) overflow-clip transition-[height] duration-(--mystic-duration) ease-mystic data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      >
        <div className="pb-3">
          <InMenu value={true}>{children}</InMenu>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

/** A row with a small picture, or a large word that brings its picture and its ground. */
function WindowLink({
  large,
  icon,
  description,
  end,
  picture,
  ground,
  render = <a />,
  className,
  children,
  ref,
  onPointerEnter,
  onFocus,
  ...props
}: HeaderLinkProps & { large: boolean }) {
  const id = React.useId()
  const inMenu = React.useContext(InMenu)
  const { look, setLook, stage } = React.useContext(WindowContext)
  const current = props["aria-current"]
  // Until something is pointed at, it shows this page, or the first one
  React.useLayoutEffect(() => {
    if (!large) return
    const own = { id, ground, line: description }
    setLook((last) => (last === null || current ? own : last))
    // Only once, when the menu opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const on = look?.id === id
  const point = () => {
    if (large) setLook({ id, ground, line: description })
  }

  return useRender({
    render,
    ref,
    props: {
      "data-slot": "header-link",
      ...props,
      onPointerEnter: (event: React.PointerEvent<HTMLAnchorElement>) => {
        onPointerEnter?.(event)
        point()
      },
      onFocus: (event: React.FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(event)
        point()
      },
      className: cn(
        large
          ? "block w-fit max-w-full cursor-pointer rounded-(--mystic-radius-button) pe-4 font-semibold tracking-[-0.05em] wrap-anywhere outline-0 outline-(--mystic-ring) transition-opacity duration-250 select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 motion-reduce:transition-none"
          : inMenu
            ? "flex min-h-14 cursor-pointer items-center gap-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) py-1.5 text-start outline-0 -outline-offset-2 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 aria-[current]:bg-(--mystic-highlight) [&>svg]:size-5 [&>svg]:shrink-0"
            : cn(wide, "aria-[current]:bg-(--mystic-highlight)"),
        large &&
          (inMenu
            ? "text-[clamp(1.75rem,min(3.2cqw,5.5cqh),3.25rem)]/[1.2]"
            : "text-[clamp(2.75rem,min(7.4cqw,12cqh),8rem)]/[1.08]"),
        large && !on && "opacity-(--dim)",
        className
      ),
      children: large ? (
        <>
          {children}
          {stage
            ? createPortal(
                <Scene on={on} ground={ground}>
                  {picture}
                </Scene>,
                stage
              )
            : null}
        </>
      ) : inMenu ? (
        <>
          {picture ? (
            <span
              className={cn(
                "mystic-well block h-14 w-19 shrink-0 overflow-clip rounded-(--mystic-radius-small) *:size-full",
                ground ? "p-1 *:object-contain" : "*:object-cover"
              )}
              style={{ background: ground }}
            >
              {picture}
            </span>
          ) : (
            icon
          )}
          <span className="min-w-0 flex-1 text-[1.0625rem]/6 font-medium">
            <span className="block truncate">{children}</span>
            {description ? (
              <span className="line-clamp-2 text-[0.9375rem]/5 font-normal text-pretty text-mystic-mute">
                {description}
              </span>
            ) : null}
          </span>
          {end ? (
            <span className="shrink-0 text-[0.9375rem]/6 text-mystic-mute tabular-nums">
              {end}
            </span>
          ) : null}
        </>
      ) : (
        <span className="truncate">{children}</span>
      ),
    },
  })
}

/** A picture on its own color runs out into it. One with a ground of its own has edges and corners. */
function Scene({
  on,
  ground,
  children,
}: {
  on: boolean
  ground?: string
  children: React.ReactNode
}) {
  return (
    <span
      data-slot="header-scene"
      className={cn(
        "absolute inset-0 transition-opacity duration-450 motion-reduce:transition-none",
        !on && "opacity-0"
      )}
      style={{ background: ground }}
    >
      <span
        className={cn(
          "absolute end-0 block overflow-clip transition-[scale] duration-1000 ease-mystic *:size-full *:object-cover motion-reduce:transition-none @5xl/window:w-[62%]",
          ground
            ? // On a phone above the line at the bottom, where an address may stand
              "@max-5xl/window:bottom-14 @max-5xl/window:aspect-[4/3] @max-5xl/window:h-[42%] @max-5xl/window:max-w-full @5xl/window:inset-y-0"
            : "rounded-(--mystic-radius-card) @max-5xl/window:inset-x-4 @max-5xl/window:bottom-20 @max-5xl/window:h-[38%] @5xl/window:inset-y-22 @5xl/window:end-12 @5xl/window:w-[52%]",
          !on && "scale-105"
        )}
      >
        {children}
        {ground ? (
          // Its edge runs out into the ground
          <span
            style={
              {
                "--ground": ground,
                "--clear": `${ground}00`,
              } as React.CSSProperties
            }
            className="absolute inset-0 @max-5xl/window:bg-[linear-gradient(var(--ground),var(--clear)_16%),linear-gradient(to_top,var(--ground),var(--clear)_16%),linear-gradient(to_right,var(--ground),var(--clear)_12%),linear-gradient(to_left,var(--ground),var(--clear)_12%)] @5xl/window:bg-[linear-gradient(to_right,var(--ground),var(--clear)_14%)] @5xl/window:rtl:bg-[linear-gradient(to_left,var(--ground),var(--clear)_14%)]"
          />
        ) : null}
      </span>
    </span>
  )
}

export { HeaderWindow, WindowLink, WindowMenu }
