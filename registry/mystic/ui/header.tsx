"use client"

import * as React from "react"
import { NavigationMenu } from "@base-ui/react/navigation-menu"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import { Button } from "@/components/mystic/button"
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
} from "@/components/mystic/drawer"
import { ChevronDownIcon, CloseIcon, ListIcon } from "@/components/mystic/icons"
import { usePlace } from "@/components/mystic/popup"

/** Where the parts are: in the bar, in the panel under it, or in the drawer of a narrow header. */
const PlaceContext = React.createContext<"bar" | "panel" | "drawer">("bar")

type HeaderProps = Omit<React.ComponentProps<"header">, "children"> & {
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
  /** HeaderLinks and HeaderMenus. */
  children?: React.ReactNode
}

/** The bar at the top of a page. All its menus share one panel, which slides from one to the next. */
function Header({
  logo,
  actions,
  menuActions = actions,
  label = "Main",
  menuLabel = "Menu",
  closeLabel = "Close",
  className,
  children,
  ...props
}: HeaderProps) {
  const [open, setOpen] = React.useState<string | null>(null)
  const [bar, setBar] = React.useState<HTMLElement | null>(null)
  const place = usePlace(open !== null, bar)

  return (
    <header
      data-slot="header"
      // It goes by its own width: with a sidebar beside it there is less room than the window has
      className={cn("@container/header w-full", className)}
      {...props}
    >
      <div
        ref={setBar}
        data-slot="header-bar"
        // 8px around controls of 40px, whose corners are 16px
        className="flex h-[calc(var(--mystic-height-button)+2*var(--mystic-pad-row))] items-center gap-2 rounded-(--mystic-radius-toast) bg-mystic-card p-(--mystic-pad-row) text-start text-sm/5 text-mystic-ink shadow-[inset_0_0_0_1px_var(--mystic-edge)] transition-[background-color,box-shadow] duration-350 forced-colors:border"
      >
        {logo ? (
          // On touch a link takes the press over the whole height of the bar
          <div className="relative flex h-(--mystic-height-button) shrink-0 items-center ps-2 pe-1 pointer-coarse:[&>a]:after:absolute pointer-coarse:[&>a]:after:inset-x-0 pointer-coarse:[&>a]:after:-inset-y-2">
            {logo}
          </div>
        ) : null}
        <NavigationMenu.Root
          aria-label={label}
          value={open}
          onValueChange={setOpen}
          className="min-w-0 @max-3xl/header:hidden"
        >
          <Patched rows="[data-slot=header-item]" chosen={open}>
            <NavigationMenu.List className="flex">
              <PlaceContext value="bar">{children}</PlaceContext>
            </NavigationMenu.List>
          </Patched>
          <NavigationMenu.Portal
            data-surface={place.surface}
            data-density={place.density}
            data-icons={place.icons}
            className={cn("absolute inset-x-0 top-0 z-50", place.theme)}
          >
            <NavigationMenu.Positioner
              align="start"
              // The text of the rows starts where the word above them does
              alignOffset={-12}
              // The bar reaches 8px past the word
              sideOffset={place.gap + 8}
              collisionPadding={12}
              className="z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) outline-none [transition:top_var(--mystic-duration)_var(--mystic-ease),left_var(--mystic-duration)_var(--mystic-ease),right_var(--mystic-duration)_var(--mystic-ease)] before:absolute before:inset-x-0 before:-top-6 before:h-6 data-instant:transition-none motion-reduce:transition-none"
            >
              <NavigationMenu.Popup
                data-slot="header-panel"
                className="mystic-sheet relative h-(--popup-height,auto) w-(--popup-width,auto) origin-top rounded-(--mystic-radius-card) text-start text-sm/5 text-mystic-ink outline-none [transition:width_var(--mystic-duration)_var(--mystic-ease),height_var(--mystic-duration)_var(--mystic-ease),translate_var(--mystic-duration)_var(--mystic-ease),scale_var(--mystic-duration)_var(--mystic-ease),opacity_.18s_ease] data-ending-style:-translate-y-2 data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-180 data-starting-style:-translate-y-4 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none"
              >
                <NavigationMenu.Viewport className="relative size-full overflow-clip rounded-[inherit]" />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        </NavigationMenu.Root>
        <div className="ms-auto flex shrink-0 items-center gap-(--mystic-gap)">
          {actions}
          {children ? (
            <div className="@3xl/header:hidden">
              <Everything
                title={menuLabel}
                closeLabel={closeLabel}
                actions={menuActions}
              >
                {children}
              </Everything>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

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
  columns?: 1 | 2 | 3
  /** Stands beside the links: a card with what is new, for example. In the drawer it is left out. */
  aside?: React.ReactNode
  /** HeaderLinks. */
  children: React.ReactNode
}

/** A word in the bar with a panel under it. */
function HeaderMenu({ label, columns = 1, aside, children }: HeaderMenuProps) {
  const id = React.useId()

  if (React.useContext(PlaceContext) === "drawer")
    return (
      <section aria-labelledby={id} className="not-first:pt-4">
        <h3
          id={id}
          className="px-(--mystic-pad) pb-1 text-[0.8125rem]/5 text-mystic-mute"
        >
          {label}
        </h3>
        {children}
      </section>
    )
  return (
    <NavigationMenu.Item value={id}>
      <NavigationMenu.Trigger
        data-slot="header-item"
        className={cn(word, "gap-1 pe-(--mystic-pad-row)")}
      >
        {label}
        <ChevronDownIcon className="transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic in-data-popup-open:rotate-180 motion-reduce:transition-none" />
      </NavigationMenu.Trigger>
      <NavigationMenu.Content className="flex w-max max-w-[calc(100vw-1.5rem)] gap-3 p-(--mystic-pad-small) [transition:opacity_.2s_ease,translate_var(--mystic-duration)_var(--mystic-ease)] data-ending-style:pointer-events-none data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0 data-[activation-direction=left]:data-ending-style:translate-x-10 data-[activation-direction=left]:data-starting-style:-translate-x-10 data-[activation-direction=right]:data-ending-style:-translate-x-10 data-[activation-direction=right]:data-starting-style:translate-x-10 motion-reduce:transition-none">
        <PlaceContext value="panel">
          <Patched rows="[data-slot=header-link]">
            <div
              className="grid content-start"
              style={{
                gridTemplateColumns: `repeat(${columns}, minmax(0, 17rem))`,
              }}
            >
              {children}
            </div>
          </Patched>
          {aside}
        </PlaceContext>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  )
}

const word =
  "relative flex h-(--mystic-height-button) cursor-pointer items-center rounded-(--mystic-radius-button) px-(--mystic-pad-small) font-medium whitespace-nowrap text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-250 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 aria-[current]:text-mystic-ink data-popup-open:text-mystic-ink"

const row =
  "relative flex min-h-[calc(2.25rem+var(--mystic-step))] cursor-pointer items-center gap-3 rounded-(--mystic-radius-button) px-(--mystic-pad-small) py-(--mystic-pad-row) text-start outline-0 -outline-offset-2 outline-(--mystic-ring) select-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 pointer-coarse:min-h-11 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5"

type HeaderLinkProps = Omit<
  React.ComponentPropsWithRef<"a">,
  "className" | "children"
> & {
  /** Only in a HeaderMenu. */
  icon?: React.ReactNode
  /** A second, quieter line. Only in a HeaderMenu. */
  description?: React.ReactNode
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
  active,
  className,
  children,
  ...props
}: HeaderLinkProps) {
  const place = React.useContext(PlaceContext)
  const current = active ? ("page" as const) : undefined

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
    children: (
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
      </>
    ),
  }
  return place === "panel" ? (
    <NavigationMenu.Link closeOnClick {...shared} />
  ) : (
    <Plain {...shared} />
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
  children,
}: {
  /** Selects what it can lie behind. */
  rows: string
  /** Changes when a panel opens or closes. */
  chosen?: string | null
  children: React.ReactNode
}) {
  const area = React.useRef<HTMLDivElement>(null)
  const patch = React.useRef<HTMLSpanElement>(null)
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
      pointed.current ?? find("[data-popup-open]") ?? find("[aria-current]")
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

  React.useLayoutEffect(place, [place, chosen, children])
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
      className="relative"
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
}
