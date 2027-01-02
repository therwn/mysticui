"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { NavigationMenu } from "@base-ui/react/navigation-menu"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { keepSpeed, prefersReducedMotion } from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
} from "@/components/mystic/drawer"
import {
  HeaderWindow,
  WindowLink,
  WindowMenu,
} from "@/components/mystic/header-window"
import { ChevronDownIcon, CloseIcon, ListIcon } from "@/components/mystic/icons"
import { usePlace } from "@/components/mystic/popup"

/**
 * Where the parts are: in the bar, in the panel under it, in the drawer of a narrow header, or in the menu that
 * fills the window, with rows or with large words. "ahead" only loads the pictures.
 */
const PlaceContext = React.createContext<
  "bar" | "panel" | "drawer" | "window" | "large" | "ahead"
>("bar")

type HeaderShape = "card" | "full" | "wide" | "parts" | "island" | "button"

const ShapeContext = React.createContext<HeaderShape>("card")

/** Its own ground grows into the menu. The others open a panel of their own. */
const grows = (shape: HeaderShape) =>
  shape === "full" || shape === "parts" || shape === "island"

const tall =
  "[--header-bar:calc(var(--mystic-height-button)+2*var(--mystic-pad-row))]"
const plate =
  "bg-mystic-card shadow-[inset_0_0_0_1px_var(--mystic-edge)] transition-[background-color,box-shadow] duration-350 forced-colors:border"
/** 8px around controls of 40px, whose corners are 16px. */
const card = `${tall} ${plate} rounded-(--mystic-radius-toast) p-(--mystic-pad-row)`

const bars: Record<HeaderShape, string> = {
  card,
  wide: card,
  // What is in it is at most 1440px wide, on the line of what the page has
  full: "[--header-bar:calc(var(--mystic-height-button)+3*var(--mystic-pad-row))] border-b border-(--mystic-edge) bg-mystic-card px-(--header-side) [--header-side:max(clamp(1rem,3cqw,3rem),calc((100cqw-90rem)/2))] transition-[background-color] duration-350",
  parts: cn(
    tall,
    "@max-3xl/header:rounded-(--mystic-radius-toast) @max-3xl/header:bg-mystic-card @max-3xl/header:p-(--mystic-pad-row) @max-3xl/header:shadow-[inset_0_0_0_1px_var(--mystic-edge)] @3xl/header:pointer-events-none @3xl/header:grid @3xl/header:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
  ),
  // It hangs from the edge of the window
  island: cn(
    tall,
    "rounded-b-(--mystic-radius-toast) border border-t-0 border-(--mystic-edge) bg-mystic-card p-(--mystic-pad-row) @3xl/header:mx-auto @3xl/header:w-fit"
  ),
  button: cn(tall, "py-(--mystic-pad-row)"),
}

/**
 * Its upper corners turn outwards. They reach over the line at its side. Drawn with round corners and what lies
 * outside of them: a gradient with as many colors lets the page stand still when the menu closes for the first time.
 */
const curves =
  "before:absolute before:-z-20 before:top-0 before:right-[calc(100%-1px)] before:size-5 before:rounded-tr-[1.25rem] before:border-t before:border-r before:border-(--mystic-edge) before:shadow-[0_0_0_0.6rem_var(--mystic-card)] before:[clip-path:inset(0_0_0_1px)] after:absolute after:-z-20 after:top-0 after:left-[calc(100%-1px)] after:size-5 after:rounded-tl-[1.25rem] after:border-t after:border-l after:border-(--mystic-edge) after:shadow-[0_0_0_0.6rem_var(--mystic-card)] after:[clip-path:inset(0_1px_0_0)]"

/** The bar grows into this. It begins as large as the bar, and goes back to it. */
const grounds: Partial<Record<HeaderShape, string>> = {
  full: "w-full border-b",
  parts:
    "w-(--positioner-width) rounded-(--mystic-radius-card) border has-[+[data-ending-style]]:rounded-(--mystic-radius-toast) has-[+[data-starting-style]]:rounded-(--mystic-radius-toast)",
  island: `w-(--positioner-width) rounded-b-(--mystic-radius-card) border border-t-0 has-[+[data-ending-style]]:rounded-b-(--mystic-radius-toast) has-[+[data-starting-style]]:rounded-b-(--mystic-radius-toast) ${curves}`,
}

type HeaderProps = Omit<React.ComponentProps<"header">, "children"> & {
  /**
   * The bar, and how its menus open. "card" floats and has a small panel under the word. "full" goes over the whole
   * width and grows down. "wide" floats, with a panel as wide as itself. "parts" has the logo, the words and the
   * actions on grounds of their own, and the one with the words grows. "island" hangs from the upper edge and grows.
   * "button" has no words: a button opens a menu that fills the window.
   */
  shape?: HeaderShape
  /** The name or the logo, usually as a link to the first page. */
  logo?: React.ReactNode
  /** What is always in view at the end: a search, one or two buttons. */
  actions?: React.ReactNode
  /** The buttons at the bottom of the menu where there is little room. Without it, the `actions` again. */
  menuActions?: React.ReactNode
  /** Names the navigation for screen readers. */
  label?: string
  /** Where there is little room: the name of the button that opens everything, and its title. */
  menuLabel?: string
  closeLabel?: string
  /**
   * An element with a position. The menu that fills the window then fills only this one, for a preview or a frame.
   * Not for "card", whose menu is a Drawer.
   */
  container?: HTMLElement | null
  /** HeaderLinks and HeaderMenus. */
  children?: React.ReactNode
}

/** The bar at the top of a page. All its menus share one panel, which slides from one to the next. */
function Header({
  shape = "card",
  logo,
  actions,
  menuActions = actions,
  label = "Main",
  menuLabel = "Menu",
  closeLabel = "Close",
  container,
  className,
  children,
  ...props
}: HeaderProps) {
  React.useEffect(keepSpeed, [])
  const [open, setOpen] = React.useState<string | null>(null)
  const [bar, setBar] = React.useState<HTMLElement | null>(null)
  const [words, setWords] = React.useState<HTMLElement | null>(null)
  const place = usePlace(open !== null, bar)
  // Somebody comes to the bar, so the pictures of its menus can get ready
  const [near, setNear] = React.useState(false)
  const growing = grows(shape)
  const parts = shape === "parts"
  const ground = parts ? words : bar

  // Between the name and the actions the menu may be as wide as both leave it
  React.useLayoutEffect(() => {
    if (!parts || !bar || !words || open === null) return
    const measure = () => {
      const sides = [bar.firstElementChild, bar.lastElementChild].map(
        (side) => (side?.firstElementChild ?? side)?.clientWidth ?? 0
      )
      const room = bar.clientWidth - 2 * Math.max(...sides) - 32
      words.style.setProperty("--header-room", `${room}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [parts, bar, words, open])

  const change = (
    next: string | null,
    details: NavigationMenu.Root.ChangeEventDetails
  ) => {
    // The word gets the focus back that was in its menu
    if (next === null && details.reason === "escape-key")
      bar?.querySelector<HTMLElement>("[data-popup-open]")?.focus()
    setOpen(next)
  }

  const name = logo ? (
    // On touch a link takes the press over the whole height of the bar
    <div
      data-slot="header-logo"
      className={cn(
        "relative flex h-(--mystic-height-button) shrink-0 items-center ps-2 pe-1 pointer-coarse:[&>a]:after:absolute pointer-coarse:[&>a]:after:inset-x-0 pointer-coarse:[&>a]:after:-inset-y-2",
        // On the line that the menu and the page have
        shape === "full" && "ps-0 pe-3"
      )}
    >
      {logo}
    </div>
  ) : null

  const menus =
    shape === "button" ? null : (
      <NavigationMenu.Root
        aria-label={label}
        value={open}
        onValueChange={change}
        className={cn("min-w-0", "@max-3xl/header:hidden")}
      >
        <Patched rows="[data-slot=header-item]" chosen={open}>
          <NavigationMenu.List className="flex">
            <PlaceContext value="bar">{children}</PlaceContext>
          </NavigationMenu.List>
        </Patched>
        {growing ? (
          <NavigationMenu.Portal
            container={ground}
            // Behind the words, on the ground they stand on
            className="absolute inset-0 -z-10"
          >
            <NavigationMenu.Positioner
              anchor={ground}
              className={cn(
                "top-full! right-auto! bottom-auto! left-1/2! w-(--positioner-width) [transform:translateX(-50%)]! outline-none",
                shape === "full" && "w-full"
              )}
            >
              <div
                aria-hidden="true"
                data-slot="header-ground"
                className={cn(
                  "absolute bottom-auto left-1/2 h-[calc(var(--positioner-height)+var(--header-bar))] min-w-(--anchor-width) -translate-x-1/2 border-(--mystic-edge) bg-mystic-card [transition:width_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),border-radius_var(--mystic-duration)_var(--mystic-ease)] -top-(--header-bar) has-[+[data-ending-style]]:h-(--header-bar) has-[+[data-ending-style]]:w-(--anchor-width) has-[+[data-starting-style]]:h-(--header-bar) has-[+[data-starting-style]]:w-(--anchor-width) motion-reduce:transition-none",
                  grounds[shape]
                )}
              />
              <NavigationMenu.Popup
                data-slot="header-panel"
                className={cn(
                  "relative mx-auto h-(--popup-height,auto) w-(--popup-width,auto) text-start text-sm/5 text-mystic-ink outline-none [clip-path:inset(0_0_0_0_round_0_0_var(--mystic-radius-card)_var(--mystic-radius-card))] [transition:width_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),clip-path_var(--mystic-duration)_var(--mystic-ease)] motion-reduce:transition-none",
                  shape === "full"
                    ? "w-full [clip-path:inset(0_0_0_0)] data-ending-style:[clip-path:inset(0_0_100%_0)] data-starting-style:[clip-path:inset(0_0_100%_0)]"
                    : "min-w-(--anchor-width) data-ending-style:[clip-path:inset(0_calc((100%-var(--anchor-width))/2)_100%_calc((100%-var(--anchor-width))/2)_round_0_0_var(--mystic-radius-toast)_var(--mystic-radius-toast))] data-starting-style:[clip-path:inset(0_calc((100%-var(--anchor-width))/2)_100%_calc((100%-var(--anchor-width))/2)_round_0_0_var(--mystic-radius-toast)_var(--mystic-radius-toast))]"
                )}
              >
                <NavigationMenu.Viewport className="relative flex size-full justify-center overflow-clip" />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        ) : (
          <NavigationMenu.Portal
            data-surface={place.surface}
            data-density={place.density}
            data-icons={place.icons}
            className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
          >
            <NavigationMenu.Positioner
              align="start"
              anchor={shape === "wide" ? bar : undefined}
              // The text of the rows starts where the word above them does
              alignOffset={shape === "wide" ? 0 : -12}
              // The bar reaches 8px past the word
              sideOffset={shape === "wide" ? place.gap : place.gap + 8}
              collisionPadding={shape === "wide" ? 0 : 12}
              className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) outline-none [transition:top_var(--mystic-duration)_var(--mystic-ease),left_var(--mystic-duration)_var(--mystic-ease),right_var(--mystic-duration)_var(--mystic-ease)] before:absolute before:inset-x-0 before:-top-6 before:h-6 data-instant:transition-none motion-reduce:transition-none"
            >
              <NavigationMenu.Popup
                data-slot="header-panel"
                className={cn(
                  "mystic-sheet relative h-(--popup-height,auto) w-(--popup-width,auto) origin-top rounded-(--mystic-radius-card) text-start text-sm/5 text-mystic-ink outline-none [transition:width_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),translate_var(--mystic-duration)_var(--mystic-ease),scale_var(--mystic-duration)_var(--mystic-ease),opacity_.18s_ease] data-ending-style:-translate-y-2 data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-180 data-starting-style:-translate-y-4 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
                  shape === "wide" && "w-(--anchor-width)"
                )}
              >
                <NavigationMenu.Viewport className="relative size-full overflow-clip rounded-[inherit]" />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        )}
      </NavigationMenu.Root>
    )

  const everything = children ? (
    shape === "card" ? (
      <div className="@3xl/header:hidden">
        <Everything
          title={menuLabel}
          closeLabel={closeLabel}
          actions={menuActions}
        >
          {children}
        </Everything>
      </div>
    ) : (
      <div
        className={cn(
          shape === "button"
            ? undefined
            : parts
              ? "@3xl/header:hidden"
              : "@3xl/header:hidden"
        )}
      >
        <HeaderWindow
          bar={bar}
          container={container}
          large={shape === "button"}
          label={label}
          menuLabel={menuLabel}
          closeLabel={closeLabel}
          logo={name}
          actions={menuActions}
        >
          <PlaceContext value={shape === "button" ? "large" : "window"}>
            {children}
          </PlaceContext>
        </HeaderWindow>
      </div>
    )
  ) : null

  return (
    <header
      data-slot="header"
      data-shape={shape}
      className={cn(
        "w-full",
        growing && "isolate",
        // Beside its parts the page can be pressed
        (parts || shape === "island" || shape === "button") &&
          "pointer-events-none [&_[data-slot=header-bar]>*]:pointer-events-auto",
        className
      )}
      {...props}
    >
      {growing ? (
        // The page steps back while the menu is open
        <div
          aria-hidden="true"
          data-slot="header-backdrop"
          data-shown={open !== null ? "" : undefined}
          className="pointer-events-none fixed inset-0 -z-10 bg-(--mystic-backdrop) opacity-0 transition-opacity duration-350 data-shown:opacity-100 motion-reduce:transition-none"
        />
      ) : null}
      {/* It goes by its own width: with a sidebar beside it there is less room than the window has */}
      <div className="@container/header">
        <ShapeContext value={shape}>
          {near ? (
            <div hidden>
              <PlaceContext value="ahead">{children}</PlaceContext>
            </div>
          ) : null}
          <div
            ref={setBar}
            onPointerEnter={() => setNear(true)}
            onFocus={() => setNear(true)}
            data-slot="header-bar"
            className={cn(
              "flex h-(--header-bar) items-center gap-2 text-start text-sm/5 text-mystic-ink",
              growing && "relative isolate",
              bars[shape],
              shape === "island" && curves
            )}
          >
            {parts ? (
              <>
                <div className="flex">
                  <div className={cn(side, "@3xl/header:px-3")}>{name}</div>
                </div>
                <div
                  ref={setWords}
                  className={cn(
                    plate,
                    "relative isolate flex h-(--header-bar) items-center rounded-(--mystic-radius-toast) p-(--mystic-pad-row) @max-3xl/header:hidden"
                  )}
                >
                  {menus}
                </div>
                <div className="ms-auto flex justify-end">
                  <div
                    className={cn(
                      side,
                      "gap-(--mystic-gap) @3xl/header:p-(--mystic-pad-row) @3xl/header:empty:hidden"
                    )}
                  >
                    {actions}
                    {everything}
                  </div>
                </div>
              </>
            ) : (
              <>
                {name}
                {menus}
                <div className="ms-auto flex shrink-0 items-center gap-(--mystic-gap)">
                  {actions}
                  {everything}
                </div>
              </>
            )}
          </div>
        </ShapeContext>
      </div>
    </header>
  )
}

/** A part with a ground of its own. Where there is little room, all of them stand on that of the bar. */
const side =
  "flex shrink-0 items-center @3xl/header:pointer-events-auto @3xl/header:h-(--header-bar) @3xl/header:rounded-(--mystic-radius-toast) @3xl/header:bg-mystic-card @3xl/header:shadow-[inset_0_0_0_1px_var(--mystic-edge)]"

/** All menus and links of a narrow header, one below the other. */
function Everything({
  title,
  closeLabel,
  actions,
  children,
}: {
  title: string
  closeLabel: string
  actions?: React.ReactNode
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  // It has done its work once it leads somewhere
  const leave = ({ target }: React.MouseEvent) => {
    if (target instanceof Element && target.closest("a[href]")) setOpen(false)
  }
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        icon={<ListIcon />}
        aria-label={title}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      />
      <DrawerContent title={title}>
        <DrawerBody className="gap-0" onClick={leave}>
          <PlaceContext value="drawer">{children}</PlaceContext>
        </DrawerBody>
        {actions ? (
          <DrawerActions onClick={leave}>{actions}</DrawerActions>
        ) : null}
        <DrawerClose
          aria-label={closeLabel}
          className="absolute end-1 -top-1"
          render={<Button size="sm" variant="ghost" icon={<CloseIcon />} />}
        />
      </DrawerContent>
    </Drawer>
  )
}

type HeaderMenuProps = {
  label: string
  /** How many HeaderLinks stand side by side in the panel. */
  columns?: 1 | 2 | 3 | 4
  /** Quieter HeaderLinks after the others: beside them under a bar over the full width, else below them. */
  more?: React.ReactNode
  /** Keeps room beside the links for the `preview` of the one that is pointed at. */
  previews?: boolean
  /** Shows one preview after the other until something is pointed at. */
  cycle?: boolean
  /** Stands beside the links: a card with what is new, for example. Where there is little room it is left out. */
  aside?: React.ReactNode
  /** HeaderLinks. */
  children: React.ReactNode
}

/** Which link of a menu is shown beside the links, and where. */
const PreviewContext = React.createContext<{
  stage: HTMLElement | null
  shown: string | null
  point: (id: string) => void
  enter: (id: string) => () => void
} | null>(null)

/** A word in the bar with a panel under it. */
function HeaderMenu({
  label,
  columns = 1,
  more,
  previews = false,
  cycle = false,
  aside,
  children,
}: HeaderMenuProps) {
  const id = React.useId()
  const place = React.useContext(PlaceContext)
  const shape = React.useContext(ShapeContext)

  if (place === "window" || place === "large")
    return (
      <WindowMenu label={label} large={place === "large"}>
        {children}
        {more}
      </WindowMenu>
    )
  if (place === "ahead")
    return (
      <>
        {children}
        {more}
      </>
    )
  if (place === "drawer")
    return (
      <section aria-labelledby={id} className="not-first:pt-4">
        <h3
          id={id}
          className="px-(--mystic-pad) pb-1 text-[0.8125rem]/5 text-mystic-mute"
        >
          {label}
        </h3>
        {children}
        {more}
      </section>
    )
  // These are as wide as the bar, the others as what is in them
  const fills = shape === "full" || shape === "wide"
  const links = (
    <Patched
      rows="[data-slot=header-link]"
      className={cn(
        previews ? "w-68 shrink-0" : fills && "min-w-0 flex-1",
        shape === "full" && !previews && "@max-5xl/header:flex-none",
        previews && "grid",
        // The words of the rows stand on the line of the logo
        shape === "full" &&
          "has-[a:first-child[data-slot=header-link]]:-ms-(--mystic-pad-small)"
      )}
    >
      <div
        className={cn(
          "grid gap-x-3",
          previews ? "auto-rows-fr" : "content-start"
        )}
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, ${fills ? "1fr" : "17rem"}))`,
        }}
      >
        {children}
      </div>
    </Patched>
  )
  const quiet = more ? (
    <Patched
      rows="[data-slot=header-link]"
      className={
        shape === "full" ? "w-60 shrink-0 @max-5xl/header:w-full" : undefined
      }
    >
      <div
        className={cn(
          "grid",
          shape === "full"
            ? "content-start @max-5xl/header:auto-cols-fr @max-5xl/header:grid-flow-col"
            : "auto-cols-fr grid-flow-col"
        )}
      >
        {more}
      </div>
    </Patched>
  ) : null
  const beside = shape === "full" || shape === "card"

  return (
    <NavigationMenu.Item value={id}>
      <NavigationMenu.Trigger
        data-slot="header-item"
        className={cn(word, "gap-1 pe-(--mystic-pad-row)")}
      >
        {label}
        <ChevronDownIcon className="transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic in-data-popup-open:rotate-180 motion-reduce:transition-none" />
      </NavigationMenu.Trigger>
      <NavigationMenu.Content
        className={cn(
          "flex w-max max-w-[calc(100vw-1.5rem)] gap-3 p-(--mystic-pad-small) [transition:opacity_.2s_ease,translate_var(--mystic-duration)_var(--mystic-ease)] data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0 data-[activation-direction=left]:data-ending-style:translate-x-10 data-[activation-direction=left]:data-starting-style:-translate-x-10 data-[activation-direction=right]:data-ending-style:-translate-x-10 data-[activation-direction=right]:data-starting-style:translate-x-10 motion-reduce:transition-none",
          fills && "w-full max-w-none",
          // With little room the quieter links stand below, so that the names keep theirs
          shape === "full" &&
            !previews &&
            "@max-5xl/header:flex-col @max-5xl/header:gap-3",
          shape === "full" &&
            "gap-5 px-(--header-side) pt-1 pb-(--header-end) [--header-end:calc(2rem+var(--mystic-step))]",
          (shape === "parts" || shape === "island") &&
            "shrink-0 pt-1 data-ending-style:left-1/2! data-ending-style:[transform:translateX(-50%)]",
          shape === "parts" && "max-w-(--header-room)",
          shape === "island" && "max-w-[calc(100cqw-3rem)]"
        )}
      >
        <PlaceContext value="panel">
          <Previews on={previews} cycle={cycle}>
            {beside || !more ? (
              links
            ) : (
              <div className={cn("grid gap-2", fills && "min-w-0 flex-1")}>
                {links}
                {quiet}
              </div>
            )}
          </Previews>
          {beside ? quiet : null}
          {aside}
        </PlaceContext>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  )
}

/** The place beside the links, where one preview fades into the next. */
function Previews({
  on,
  cycle,
  children,
}: {
  on: boolean
  cycle: boolean
  children: React.ReactNode
}) {
  const [stage, setStage] = React.useState<HTMLElement | null>(null)
  const [links, setLinks] = React.useState<string[]>([])
  const [at, setAt] = React.useState<string | null>(null)
  const [held, setHeld] = React.useState(false)
  const shown = at ?? links[0] ?? null

  React.useEffect(() => {
    if (!on || !cycle || held || links.length < 2 || prefersReducedMotion())
      return
    const timer = setInterval(
      () =>
        setAt(
          (last) => links[(links.indexOf(last ?? links[0]) + 1) % links.length]
        ),
      3600
    )
    return () => clearInterval(timer)
  }, [on, cycle, held, links])

  const context = React.useMemo(
    () => ({
      stage,
      shown,
      point: (id: string) => {
        setHeld(true)
        setAt(id)
      },
      enter: (id: string) => {
        setLinks((all) => [...all, id])
        return () => setLinks((all) => all.filter((one) => one !== id))
      },
    }),
    [stage, shown]
  )
  if (!on) return children
  return (
    <PreviewContext value={context}>
      {children}
      <div
        ref={setStage}
        aria-hidden="true"
        data-slot="header-stage"
        className="mystic-well relative grid min-h-64 w-120 min-w-0 flex-auto grid-cols-[minmax(0,1fr)] overflow-clip rounded-(--mystic-radius-button)"
      />
    </PreviewContext>
  )
}

const word =
  "relative flex h-(--mystic-height-button) cursor-pointer items-center rounded-(--mystic-radius-button) px-(--mystic-pad-small) font-medium whitespace-nowrap text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-250 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 aria-[current]:text-mystic-ink data-popup-open:text-mystic-ink"

const row =
  "relative flex min-h-[calc(2.25rem+var(--mystic-step))] cursor-pointer items-center gap-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) py-(--mystic-pad-row) text-start outline-0 -outline-offset-2 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:min-h-11 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5"

const cardLink =
  "group/card relative block cursor-pointer rounded-(--mystic-radius-button) pb-2 text-start outline-0 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2"

/** One after the other when the menu opens. */
const comes =
  "[transition:opacity_.24s_ease,translate_var(--mystic-duration)_var(--mystic-ease)] in-data-starting-style:translate-y-3 in-data-starting-style:opacity-0 nth-2:delay-35 nth-3:delay-70 nth-4:delay-105 motion-reduce:transition-none"

type HeaderLinkProps = Omit<
  React.ComponentPropsWithRef<"a">,
  "className" | "children"
> & {
  /** Only in a HeaderMenu. */
  icon?: React.ReactNode
  /** A second, quieter line. Only in a HeaderMenu, or in the menu of `shape="button"`. */
  description?: React.ReactNode
  /** At the end of the first line, such as a price. Only in a HeaderMenu. */
  end?: React.ReactNode
  /** Makes it a card with an `<img>` on top. With `shape="button"`, the picture beside the words. */
  picture?: React.ReactNode
  /** The color behind the picture, as `#rrggbb`. Without it a photo fills the card. */
  ground?: string
  /** What the place beside the links shows while it is pointed at. Only with `previews`. */
  preview?: React.ReactNode
  /** This page. */
  active?: boolean
  /** The Link of a framework. */
  render?: React.ReactElement
  className?: string
  children: React.ReactNode
}

/** A word in the bar, or a row in a HeaderMenu. */
function HeaderLink({
  icon,
  description,
  end,
  picture,
  ground,
  preview,
  active,
  className,
  children,
  ...props
}: HeaderLinkProps) {
  const place = React.useContext(PlaceContext)
  const current = active ? ("page" as const) : undefined

  if (place === "ahead") return picture
  if (place === "bar")
    return (
      <NavigationMenu.Item>
        <NavigationMenu.Link
          data-slot="header-item"
          aria-current={current}
          className={cn(word, className)}
          {...props}
        >
          {children}
        </NavigationMenu.Link>
      </NavigationMenu.Item>
    )

  if (place === "window" || place === "large")
    return (
      <WindowLink
        large={place === "large"}
        aria-current={current}
        {...{ icon, description, end, picture, ground, className }}
        {...props}
      >
        {children}
      </WindowLink>
    )
  if (place === "panel" && picture)
    return (
      <NavigationMenu.Link
        closeOnClick
        data-slot="header-card"
        aria-current={current}
        className={cn(cardLink, comes, className)}
        {...props}
      >
        <span
          data-slot="header-picture"
          className={cn(
            "mystic-well block aspect-4/3 overflow-clip rounded-(--mystic-radius-button) *:size-full *:transition-[scale] *:duration-(--mystic-duration) *:ease-mystic group-hover/card:*:scale-105 group-focus-visible/card:*:scale-105 motion-reduce:*:transition-none",
            ground ? "p-3 *:object-contain" : "*:object-cover"
          )}
          style={{ background: ground }}
        >
          {picture}
        </span>
        <span className="flex items-baseline justify-between gap-3 px-2 pt-3 text-[0.9375rem]/5 font-medium">
          <span className="min-w-0 truncate">{children}</span>
          {end ? <span className="shrink-0 tabular-nums">{end}</span> : null}
        </span>
        {description ? (
          <span className="line-clamp-2 px-2 pt-0.5 text-[0.8125rem]/5 text-pretty text-mystic-mute">
            {description}
          </span>
        ) : null}
      </NavigationMenu.Link>
    )
  if (place === "panel" && preview)
    return (
      <PreviewLink
        {...{ icon, description, end, preview, className }}
        aria-current={current}
        {...props}
      >
        {children}
      </PreviewLink>
    )

  const shared = {
    "data-slot": "header-link",
    "aria-current": current,
    ...props,
    className: cn(
      row,
      // Two lines make a 60px row
      description && "py-[calc(0.625rem+var(--mystic-half))]",
      // Larger, for a thumb
      place === "drawer" &&
        "min-h-[calc(3rem+var(--mystic-step))] px-(--mystic-pad) text-[1.0625rem]/6 tracking-[-0.01em] pointer-coarse:min-h-[calc(3rem+var(--mystic-step))]",
      className
    ),
    children: <Face {...{ icon, description, end }}>{children}</Face>,
  }
  return place === "panel" ? (
    <NavigationMenu.Link closeOnClick {...shared} />
  ) : (
    <Plain {...shared} />
  )
}

/** The parts of a row. */
function Face({
  icon,
  description,
  end,
  children,
}: Pick<HeaderLinkProps, "icon" | "description" | "end" | "children">) {
  return (
    <>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{children}</span>
        {description ? (
          <span className="line-clamp-2 text-[0.8125rem]/5 text-pretty text-mystic-mute">
            {description}
          </span>
        ) : null}
      </span>
      {end ? (
        <span className="shrink-0 text-mystic-mute tabular-nums">{end}</span>
      ) : null}
    </>
  )
}

/** A row that has something to show in the place beside it. */
function PreviewLink({
  icon,
  description,
  end,
  preview,
  className,
  children,
  onPointerEnter,
  onFocus,
  ...props
}: HeaderLinkProps) {
  const id = React.useId()
  const context = React.useContext(PreviewContext)
  const enter = context?.enter
  React.useLayoutEffect(() => enter?.(id), [enter, id])
  const shown = context?.shown === id
  return (
    <NavigationMenu.Link
      closeOnClick
      data-slot="header-link"
      data-shown={shown ? "" : undefined}
      className={cn(row, "py-[calc(0.625rem+var(--mystic-half))]", className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (event.pointerType === "mouse") context?.point(id)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        context?.point(id)
      }}
      {...props}
    >
      <Face {...{ icon, description, end }}>{children}</Face>
      {context?.stage
        ? createPortal(
            <span
              data-slot="header-preview"
              data-shown={shown ? "" : undefined}
              className="group/preview col-start-1 row-start-1 grid translate-y-2 opacity-0 [transition:opacity_.15s_ease,translate_var(--mystic-duration)_var(--mystic-ease)] data-shown:translate-y-0 data-shown:opacity-100 data-shown:[transition:opacity_.25s_ease_.1s,translate_var(--mystic-duration)_var(--mystic-ease)_.1s] motion-reduce:transition-none! [&>img]:size-full [&>img]:object-cover"
            >
              {preview}
            </span>,
            context.stage
          )
        : null}
    </NavigationMenu.Link>
  )
}

function Plain({ render = <a />, ref, ...props }: HeaderLinkProps) {
  return useRender({ render, ref, props })
}

/**
 * One patch slides to what the pointer is on. It goes back to the word whose panel is open, and without one
 * to this page.
 */
function Patched({
  rows,
  chosen,
  className,
  children,
}: {
  /** Selects what it can lie behind. */
  rows: string
  /** Changes when a panel opens or closes. */
  chosen?: string | null
  className?: string
  children: React.ReactNode
}) {
  const area = React.useRef<HTMLDivElement>(null)
  const patch = React.useRef<HTMLSpanElement>(null)
  const shown = React.useContext(PreviewContext)?.shown
  const pointed = React.useRef<HTMLElement | null>(null)

  const place = React.useCallback(() => {
    const root = area.current
    const piece = patch.current
    if (!root || !piece) return
    const find = (state: string) =>
      [...root.querySelectorAll<HTMLElement>(rows)].find((row) =>
        row.matches(state)
      )
    const target =
      pointed.current ??
      find("[data-popup-open], [data-shown]") ??
      find("[aria-current]")
    if (!target?.offsetWidth) {
      delete piece.dataset.shown
      return
    }
    const around = root.getBoundingClientRect()
    const box = target.getBoundingClientRect()
    // Out of sight, it moves first and then appears
    const jumps = getComputedStyle(piece).opacity === "0"
    if (jumps) piece.style.transition = "none"
    piece.style.translate = `${box.left - around.left}px ${box.top - around.top}px`
    piece.style.width = `${target.offsetWidth}px`
    piece.style.height = `${target.offsetHeight}px`
    if (jumps) {
      void piece.offsetWidth
      piece.style.transition = ""
    }
    piece.dataset.shown = ""
  }, [rows])

  React.useLayoutEffect(place, [place, chosen, shown, children])
  React.useEffect(() => {
    if (!area.current) return
    const observer = new ResizeObserver(place)
    observer.observe(area.current)
    return () => observer.disconnect()
  }, [place])

  const point = (element: HTMLElement | null) => {
    if (pointed.current === element) return
    pointed.current = element
    place()
  }

  return (
    <div
      ref={area}
      className={cn("relative", className)}
      onPointerOver={(event) => {
        if (event.pointerType !== "mouse") return
        const { target } = event
        if (target instanceof Element) point(target.closest<HTMLElement>(rows))
      }}
      onPointerLeave={() => point(null)}
    >
      <span
        ref={patch}
        aria-hidden="true"
        data-slot="header-patch"
        className="mystic-highlight pointer-events-none absolute top-0 left-0 rounded-(--mystic-radius-button) opacity-0 [transition:translate_var(--mystic-duration-fast)_var(--mystic-ease),width_var(--mystic-duration-fast)_var(--mystic-ease),height_var(--mystic-duration-fast)_var(--mystic-ease),opacity_.2s_ease] data-shown:opacity-100 motion-reduce:transition-none"
      />
      {children}
    </div>
  )
}

export {
  Header,
  HeaderLink,
  HeaderMenu,
  type HeaderLinkProps,
  type HeaderMenuProps,
  type HeaderProps,
  type HeaderShape,
}
