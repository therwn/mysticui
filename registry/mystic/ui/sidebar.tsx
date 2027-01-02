"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { useRender } from "@base-ui/react/use-render"

import { cn } from "@/lib/utils"
import {
  keepSpeed,
  prefersReducedMotion,
  speedOf,
  springOn,
  springTo,
} from "@/lib/mystic-motion"
import { Button } from "@/components/mystic/button"
import { Drawer, DrawerClose, DrawerContent } from "@/components/mystic/drawer"
import {
  ChevronDownIcon,
  CloseIcon,
  PanelIcon,
} from "@/components/mystic/icons"
import { useMac } from "@/components/mystic/kbd"
import { fadeEdges, ScrollBar } from "@/components/mystic/list"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLink,
  MenuTrigger,
} from "@/components/mystic/menu"
import { RollingNumber } from "@/components/mystic/rolling-number"
import { Tooltip, TooltipGroup } from "@/components/mystic/tooltip"

type SidebarState = {
  folded: boolean
  /** Folded, nothing is left of it. */
  away: boolean
  /** Whether there is room for it beside the page. Otherwise it is a drawer. */
  wide: boolean
  drawer: boolean
  setDrawer: (open: boolean) => void
  toggle: () => void
  /** Whether Ctrl B folds it too. */
  keys: boolean
  /** Where the parts are: on the page, in the panel, in the drawer, or in the menu of a folded row. */
  place: "page" | "panel" | "drawer" | "menu"
}

const SidebarContext = React.createContext<SidebarState>({
  folded: false,
  away: false,
  wide: true,
  drawer: false,
  setDrawer: () => {},
  toggle: () => {},
  keys: false,
  place: "page",
})

const SubContext = React.createContext(false)

type SidebarFrameProps = React.ComponentProps<"div"> & {
  /** What is left when it folds: its icons, or nothing. For nothing, put a SidebarToggle on the page. */
  folds?: "icons" | "away"
  folded?: boolean
  defaultFolded?: boolean
  onFoldedChange?: (folded: boolean) => void
  /** Ctrl B, or Command B on a Mac, folds it too. */
  shortcut?: boolean
}

/** Holds the Sidebar and the page beside it. */
function SidebarFrame({
  folds = "icons",
  folded: given,
  defaultFolded = false,
  onFoldedChange,
  shortcut = true,
  className,
  children,
  ...props
}: SidebarFrameProps) {
  const [own, setOwn] = React.useState(defaultFolded)
  const [drawer, setDrawer] = React.useState(false)
  const frame = React.useRef<HTMLDivElement>(null)
  const wide = useWide()
  const folded = given ?? own
  const away = folds === "away"

  const toggle = React.useCallback(() => {
    if (!wide) return setDrawer((open) => !open)
    setOwn(!folded)
    onFoldedChange?.(!folded)
  }, [wide, folded, onFoldedChange])
  const context = React.useMemo<SidebarState>(
    () => ({
      folded,
      away,
      wide,
      drawer,
      setDrawer,
      toggle,
      keys: shortcut,
      place: "page",
    }),
    [folded, away, wide, drawer, toggle, shortcut]
  )

  const press = React.useEffectEvent((event: KeyboardEvent) => {
    const keys = event.ctrlKey !== event.metaKey && !event.shiftKey
    if (!keys || event.altKey || event.repeat || event.defaultPrevented) return
    if (event.key.toLowerCase() !== "b") return
    // There, these keys make the text bold
    if (event.target instanceof HTMLElement && event.target.isContentEditable)
      return
    // With several on one page, the one that is seen
    const place = frame.current?.getBoundingClientRect()
    if (!place || place.bottom <= 0 || place.top >= window.innerHeight) return
    event.preventDefault()
    toggle()
  })
  React.useEffect(() => {
    if (!shortcut) return
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [shortcut])

  return (
    <div
      ref={frame}
      data-slot="sidebar-frame"
      className={cn(
        "flex min-h-(--frame) w-full gap-2 [--frame:100dvh] md:p-2",
        // It waits outside, past the edge
        away && "md:overflow-x-clip",
        className
      )}
      {...props}
    >
      <SidebarContext value={context}>{children}</SidebarContext>
    </div>
  )
}

type SidebarProps = Omit<React.ComponentProps<"nav">, "title"> & {
  /** Names it for screen readers, and is the title of the drawer on a phone. */
  label: string
  /** Names the button that closes the drawer. */
  closeLabel?: string
}

/** Beside the page, or a drawer where there is no room for it. */
function Sidebar({
  label,
  closeLabel = "Close",
  className,
  children,
  ...props
}: SidebarProps) {
  React.useEffect(keepSpeed, [])
  const context = React.useContext(SidebarContext)
  const { folded, away, wide, drawer, setDrawer } = context
  const gone = folded && away
  const inPanel = React.useMemo<SidebarState>(
    // Where all of it goes, its rows stay as they are on the way
    () => ({ ...context, folded: folded && !away, place: "panel" }),
    [context, folded, away]
  )
  const inDrawer = React.useMemo<SidebarState>(
    () => ({ ...context, folded: false, place: "drawer" }),
    [context]
  )

  return (
    <>
      <TooltipGroup>
        <nav
          data-slot="sidebar"
          data-folded={folded && !away ? "" : undefined}
          data-gone={gone ? "" : undefined}
          inert={gone}
          aria-label={label}
          className={cn(
            // Rows of 36px and 12px around them: folded it is 60px wide, and no icon leaves its place
            "group/sidebar sticky top-2 flex h-[calc(var(--frame)-1rem)] w-(--wide) shrink-0 flex-col self-start overflow-clip rounded-(--mystic-radius-card) bg-mystic-card text-start text-sm/5 text-mystic-ink shadow-[inset_0_0_0_1px_var(--mystic-edge)] [--wide:15rem] [transition:width_var(--mystic-duration)_var(--mystic-ease),margin_var(--mystic-duration)_var(--mystic-ease),background-color_.35s,box-shadow_.35s] data-folded:w-[calc(3.75rem+2*var(--mystic-step))] data-gone:-ms-[calc(var(--wide)+0.5rem)] max-md:hidden motion-reduce:transition-none forced-colors:border",
            className
          )}
          {...props}
        >
          <SidebarContext value={inPanel}>{children}</SidebarContext>
        </nav>
      </TooltipGroup>
      <Drawer
        open={drawer && !wide}
        onOpenChange={setDrawer}
        side={drawer && isRtl() ? "right" : "left"}
      >
        <DrawerContent title={label} className="max-w-80">
          <nav
            aria-label={label}
            className="mt-3 -mb-(--mystic-pad-small) flex min-h-0 flex-1 !shrink flex-col"
            onClick={(event) => {
              // It has done its work once a row was picked. Rows that only open something stay
              const row =
                event.target instanceof Element &&
                event.target.closest("[data-slot=sidebar-item]")
              if (row && !row.hasAttribute("aria-expanded")) setDrawer(false)
            }}
          >
            <SidebarContext value={inDrawer}>{children}</SidebarContext>
          </nav>
          <DrawerClose
            aria-label={closeLabel}
            className="absolute end-1 -top-1"
            render={<Button size="sm" variant="ghost" icon={<CloseIcon />} />}
          />
        </DrawerContent>
      </Drawer>
    </>
  )
}

/** Stays at the top: whose space it is, or a search. */
function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <Region
      data-slot="sidebar-header"
      className={cn(
        "px-(--mystic-pad-small) pt-(--mystic-pad-small) pb-(--mystic-pad-row) in-data-[slot=drawer]:px-0",
        className
      )}
      {...props}
    />
  )
}

/** The part that scrolls. */
function SidebarBody({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const body = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const element = body.current
    if (!element?.firstElementChild) return
    const observer = new ResizeObserver(() => fadeEdges(element))
    observer.observe(element)
    observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div
        ref={body}
        data-slot="sidebar-body"
        onScroll={(event) => fadeEdges(event.currentTarget)}
        className="min-h-0 flex-1 overflow-x-clip overflow-y-auto overscroll-contain px-(--mystic-pad-small) py-1 [mask-image:linear-gradient(transparent,#000_var(--above,0px),#000_calc(100%-var(--below,0px)),transparent)] [scrollbar-width:none] first:pt-(--mystic-pad-small) [&:has(+[data-slot=scroll-bar]:last-child)]:pb-(--mystic-pad-small) in-data-[slot=drawer]:-mx-(--mystic-pad-small)"
      >
        <Region
          className={cn("grid grid-cols-[minmax(0,1fr)] gap-4", className)}
          {...props}
        >
          {children}
        </Region>
      </div>
      <ScrollBar quiet />
    </>
  )
}

/** Stays at the bottom: settings, the person who is signed in, SidebarToggle. */
function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <Region
      data-slot="sidebar-footer"
      className={cn(
        "px-(--mystic-pad-small) pt-(--mystic-pad-row) pb-(--mystic-pad-small) in-data-[slot=drawer]:px-0",
        className
      )}
      {...props}
    />
  )
}

/** Rows that belong together. When it folds, a line takes the place of the words, so nothing moves up. */
function SidebarGroup({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { label?: string }) {
  return (
    <div
      role={label ? "group" : undefined}
      aria-label={label}
      data-slot="sidebar-group"
      className={cn("grid grid-cols-[minmax(0,1fr)]", className)}
      {...props}
    >
      {label ? (
        <div
          aria-hidden="true"
          className="relative flex h-7 items-center px-(--mystic-pad-small) pb-1 text-xs/4 font-medium whitespace-nowrap text-mystic-mute"
        >
          <span className="transition-opacity duration-200 group-data-folded/sidebar:opacity-0">
            {label}
          </span>
          <span className="absolute inset-x-2 top-3.5 h-px bg-(--mystic-edge) opacity-0 transition-opacity duration-200 group-data-folded/sidebar:opacity-100" />
        </div>
      ) : null}
      {children}
    </div>
  )
}

const row =
  "relative flex h-[calc(2.25rem+var(--mystic-step))] w-full min-w-0 cursor-pointer items-center rounded-(--mystic-radius-button) text-start text-mystic-mute outline-0 outline-(--mystic-ring) transition-colors duration-250 select-none [-webkit-tap-highlight-color:transparent] hover:text-mystic-ink focus-visible:outline-2 aria-[current]:text-mystic-ink data-popup-open:text-mystic-ink pointer-coarse:h-11 disabled:cursor-not-allowed disabled:opacity-42 disabled:hover:text-mystic-mute [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5"

type FaceProps = {
  icon?: React.ReactNode
  badge?: number | string
  end?: React.ReactNode
  children?: React.ReactNode
}

/** The icon keeps its place. Everything after it goes when the sidebar folds. */
function Face({ icon, badge, end, children }: FaceProps) {
  const inSub = React.useContext(SubContext)
  const fades =
    "transition-opacity duration-200 group-data-folded/sidebar:opacity-0 group-data-folded/sidebar:duration-120"
  return (
    <>
      {icon ? (
        <span className="grid size-[calc(2.25rem+var(--mystic-step))] shrink-0 place-items-center">
          {icon}
        </span>
      ) : null}
      <span
        className={cn(
          "min-w-0 flex-1 truncate pe-(--mystic-pad-small) in-data-[slot=sidebar-row]:pe-9 pointer-coarse:in-data-[slot=sidebar-row]:pe-11 pointer-coarse:in-data-ends:pe-19",
          icon
            ? "ps-0.75"
            : inSub
              ? "ps-[calc(2.4375rem+var(--mystic-step))]"
              : "ps-(--mystic-pad-small)",
          fades
        )}
      >
        {children}
      </span>
      {badge === undefined ? null : (
        <span
          className={cn(
            "flex shrink-0 items-center pe-(--mystic-pad-small) text-[0.8125rem]/5 text-mystic-mute tabular-nums",
            fades
          )}
        >
          {typeof badge === "number" ? (
            <RollingNumber value={badge}>{String(badge)}</RollingNumber>
          ) : (
            badge
          )}
        </span>
      )}
      {badge !== undefined && icon ? (
        // Folded, there is no room for a number. The dot says that there is something
        <span
          aria-hidden="true"
          className="absolute start-[calc(1.4375rem+var(--mystic-half))] top-(--mystic-pad-row) size-1.5 scale-0 rounded-full bg-mystic-ink transition-[scale] duration-(--mystic-duration) ease-mystic group-data-folded/sidebar:scale-100 motion-reduce:transition-none"
        />
      ) : null}
      {end ? (
        <span
          className={cn(
            "flex shrink-0 pe-[calc(0.5625rem+var(--mystic-half))]",
            fades
          )}
        >
          {end}
        </span>
      ) : null}
    </>
  )
}

type SidebarItemProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "className" | "children"
> & {
  /** 18px. An Avatar up to 32px fits too. Without one, nothing is left of the row when it folds. */
  icon?: React.ReactNode
  /** How many there are, or a word. Folded, it is a dot on the icon. */
  badge?: number | string
  /** Anything else at the end of the row, such as the arrows of a menu. */
  end?: React.ReactNode
  /** A small ghost Button that belongs to the row, such as the dots of a Menu. It comes with the pointer, in place of `end`. */
  actions?: React.ReactNode
  /** This page. */
  active?: boolean
  href?: string
  target?: string
  rel?: string
  /** The Link of a framework. */
  render?: React.ReactElement
  /** Only for a button. */
  disabled?: boolean
  className?: string
  children: React.ReactNode
  ref?: React.Ref<HTMLElement>
}

/** A link with `href` or `render`, or else a button. */
function SidebarItem(props: SidebarItemProps) {
  const { place } = React.useContext(SidebarContext)
  return place === "menu" ? <MenuRow {...props} /> : <Row {...props} />
}

function Row({
  icon,
  badge,
  end,
  actions,
  active,
  href,
  render,
  className,
  children,
  ref,
  tip = children,
  tips = false,
  shortcut,
  ...props
}: SidebarItemProps & {
  tip?: React.ReactNode
  /** Its bubble comes also while it is not folded. */
  tips?: boolean
  shortcut?: string
}) {
  const { folded } = React.useContext(SidebarContext)
  const element = useRender({
    render: render ?? (href === undefined ? <button type="button" /> : <a />),
    ref,
    props: {
      "data-slot": "sidebar-item",
      ...(href === undefined ? undefined : { href }),
      "aria-current": active ? "page" : undefined,
      ...props,
      className: cn(row, className),
      children: (
        <Face icon={icon} badge={badge} end={actions ? undefined : end}>
          {children}
        </Face>
      ),
    },
  })
  const line = (
    <Tooltip
      content={tip}
      shortcut={shortcut}
      side="right"
      away={12}
      disabled={!folded && !tips}
    >
      {element}
    </Tooltip>
  )
  if (!actions) return line
  return (
    <div
      data-slot="sidebar-row"
      data-ends={end ? "" : undefined}
      className="group/row relative"
    >
      {line}
      {/* Both have the same place, so the words never move. A finger does not hover: there they stand side by side */}
      <span className="pointer-events-none absolute inset-y-0 end-0.5 flex items-center transition-opacity duration-200 group-data-folded/sidebar:invisible group-data-folded/sidebar:opacity-0">
        {end ? (
          <span className="flex w-8 justify-center transition-opacity duration-150 group-focus-within/row:opacity-0 group-hover/row:opacity-0 group-has-data-popup-open/row:opacity-0 pointer-fine:absolute pointer-fine:end-0 pointer-coarse:opacity-100!">
            {end}
          </span>
        ) : null}
        <span className="pointer-events-auto flex opacity-0 transition-opacity duration-150 group-focus-within/row:opacity-100 group-hover/row:opacity-100 group-has-data-popup-open/row:opacity-100 pointer-coarse:opacity-100">
          {actions}
        </span>
      </span>
    </div>
  )
}

/** The same row in the menu that a folded SidebarSub opens. */
function MenuRow({
  icon,
  end,
  active,
  href,
  render,
  onClick,
  disabled,
  target,
  rel,
  children: text,
}: SidebarItemProps) {
  const children = end ? (
    <span className="flex items-center gap-3">
      <span className="min-w-0 flex-1 truncate">{text}</span>
      {end}
    </span>
  ) : (
    text
  )
  if (href === undefined && !render)
    return (
      <MenuItem icon={icon} onClick={onClick} disabled={disabled}>
        {children}
      </MenuItem>
    )
  return (
    <MenuLink
      icon={icon}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className="aria-[current]:font-medium"
      {...{ href, target, rel, render }}
    >
      {children}
    </MenuLink>
  )
}

type SidebarSubProps = {
  label: string
  icon?: React.ReactNode
  /** How many of its rows have something new. Only seen while they are not. Folded, it is a dot on the icon. */
  badge?: number
  open?: boolean
  /** Without it, it is open when this page is one of its rows. */
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** SidebarItems without icons. */
  children?: React.ReactNode
}

/** A row with more rows under it. Folded, they open beside it in a menu. */
function SidebarSub({
  label,
  icon,
  badge,
  open: given,
  defaultOpen,
  onOpenChange,
  children,
}: SidebarSubProps) {
  const context = React.useContext(SidebarContext)
  const { folded } = context
  const [own, setOwn] = React.useState(
    () => defaultOpen ?? holdsActive(children)
  )
  const [menu, setMenu] = React.useState(false)
  const panelId = React.useId()
  const open = given ?? own
  const shown = open && !folded
  if (menu && !folded) setMenu(false)

  const change = (next: boolean) => {
    setOwn(next)
    onOpenChange?.(next)
  }
  const inMenu = React.useMemo<SidebarState>(
    () => ({ ...context, place: "menu" }),
    [context]
  )

  return (
    <Collapsible.Root
      data-slot="sidebar-sub"
      data-shown={shown ? "" : undefined}
      open={shown}
      onOpenChange={change}
      className="group/sub"
    >
      <Menu
        open={menu && folded}
        // Beside its label the row opens what is under it, and never a menu
        onOpenChange={(next) => setMenu(next && folded)}
      >
        <Tooltip
          content={label}
          side="right"
          away={12}
          disabled={!folded || menu}
        >
          <MenuTrigger
            data-slot="sidebar-item"
            aria-haspopup={folded ? "menu" : undefined}
            aria-expanded={folded ? menu : open}
            aria-controls={shown ? panelId : undefined}
            render={<button type="button" />}
            onClick={() => {
              if (!folded) change(!open)
            }}
            className={cn(
              row,
              "group-has-[[aria-current]]/sub:text-mystic-ink"
            )}
          >
            <Face
              icon={icon}
              badge={badge && !shown ? badge : undefined}
              end={
                <ChevronDownIcon className="transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-data-shown/sub:rotate-180 motion-reduce:transition-none" />
              }
            >
              {label}
            </Face>
          </MenuTrigger>
        </Tooltip>
        {/* Past the edge of the sidebar, which is 12px from the row */}
        <MenuContent side="right" away={12}>
          <SidebarContext value={inMenu}>
            <MenuGroup label={label}>{children}</MenuGroup>
          </SidebarContext>
        </MenuContent>
      </Menu>
      <Collapsible.Panel
        id={panelId}
        keepMounted
        // The search of the browser finds the rows in it too, and opens it
        hiddenUntilFound
        className="group/panel h-(--collapsible-panel-height) overflow-clip transition-[height] [clip-path:inset(-4px_-4px_0)] [overflow-clip-margin:4px] duration-(--mystic-duration) ease-mystic data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      >
        <div className="transition-opacity duration-250 group-data-ending-style/panel:opacity-0 group-data-ending-style/panel:duration-150 group-data-starting-style/panel:opacity-0">
          <SubContext value={true}>{children}</SubContext>
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

function holdsActive(children: React.ReactNode) {
  return React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{ active?: boolean }>(child) && child.props.active
  )
}

type SidebarToggleProps = {
  foldLabel?: string
  openLabel?: string
  className?: string
}

/**
 * Folds the sidebar, and opens the drawer on a phone. It is only an icon, everywhere. In the sidebar it keeps its
 * place when that folds, and on the page it is a ghost button.
 */
function SidebarToggle({
  foldLabel = "Fold sidebar",
  openLabel = "Open sidebar",
  className,
}: SidebarToggleProps) {
  const mac = useMac()
  const { folded, wide, toggle, keys, place } = React.useContext(SidebarContext)
  // The drawer has a button of its own that closes it
  if (place === "drawer") return null
  const label = wide && !folded ? foldLabel : openLabel
  const icon = <PanelIcon className="rtl:-scale-x-100" />
  const shortcut = keys ? (mac ? "⌘B" : "Ctrl B") : undefined
  if (place === "panel")
    return (
      <Row
        icon={icon}
        onClick={toggle}
        tip={label}
        tips
        shortcut={shortcut}
        aria-label={label}
        className={cn(
          "w-[calc(2.25rem+var(--mystic-step))] overflow-clip pointer-coarse:w-11",
          className
        )}
      >
        {null}
      </Row>
    )
  return (
    <Tooltip content={label} shortcut={shortcut}>
      <Button
        variant="ghost"
        icon={icon}
        aria-label={label}
        onClick={toggle}
        className={className}
      />
    </Tooltip>
  )
}

/** A part of the sidebar with a patch behind the row of this page. */
function Region({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const area = React.useRef<HTMLDivElement>(null)
  const patch = React.useRef<HTMLSpanElement>(null)
  usePatch(area, patch)

  return (
    <div className={className} {...props}>
      <div ref={area} className="relative [display:inherit] [gap:inherit]">
        <span
          ref={patch}
          aria-hidden="true"
          data-slot="sidebar-patch"
          className="mystic-highlight pointer-events-none absolute inset-x-0 top-0 rounded-(--mystic-radius-button) opacity-0 transition-opacity duration-200 data-shown:opacity-100 motion-reduce:transition-none"
        />
        {children}
      </div>
    </div>
  )
}

/**
 * The patch slides from page to page. If the row of this page is under a closed one, it waits there. What
 * opens above it takes it along: its place always follows the row, and the slide comes on top of that.
 */
function usePatch(
  area: React.RefObject<HTMLElement | null>,
  patchRef: React.RefObject<HTMLElement | null>
) {
  React.useLayoutEffect(() => {
    const root = area.current
    const piece = patchRef.current
    if (!root || !piece) return
    let last: HTMLElement | null = null
    let slide: Animation | undefined

    const place = () => {
      const here = root.querySelector<HTMLElement>(
        "[data-slot=sidebar-item][aria-current]"
      )
      const target =
        here
          ?.closest("[data-slot=sidebar-sub]:not([data-shown])")
          ?.querySelector<HTMLElement>("[data-slot=sidebar-item]") ?? here
      if (!target) {
        last = null
        delete piece.dataset.shown
        return
      }
      const moves = last !== null && last !== target
      const seen = moves ? piece.getBoundingClientRect().top : 0
      piece.style.top = `${topIn(target, root)}px`
      piece.style.height = `${target.offsetHeight}px`
      // Written only once: the observer below would see it, and call this again
      if (piece.dataset.shown === undefined) piece.dataset.shown = ""
      if (moves && !prefersReducedMotion()) {
        const speed = speedOf(slide)
        slide?.cancel()
        const way = seen - piece.getBoundingClientRect().top
        slide = springOn(
          springTo(piece, { translate: [`0 ${way}px`, "0 0"] }),
          speed
        )
      }
      if (last !== target) reveal(target, last !== null)
      last = target
    }

    place()
    const changes = new MutationObserver(place)
    changes.observe(root, {
      subtree: true,
      childList: true,
      attributeFilter: ["aria-current", "data-shown"],
    })
    const sizes = new ResizeObserver(place)
    sizes.observe(root)
    return () => {
      changes.disconnect()
      sizes.disconnect()
    }
  }, [area, patchRef])
}

function topIn(element: HTMLElement, root: HTMLElement) {
  let top = 0
  let at: HTMLElement | null = element
  while (at && at !== root) {
    top += at.offsetTop
    at = at.offsetParent as HTMLElement | null
  }
  return top
}

/** Brings the row of a page further down the list into view. */
function reveal(target: HTMLElement, smoothly: boolean) {
  const body = target.closest<HTMLElement>("[data-slot=sidebar-body]")
  if (!body) return
  const top =
    target.getBoundingClientRect().top - body.getBoundingClientRect().top
  if (top >= 0 && top + target.offsetHeight <= body.clientHeight) return
  body.scrollTo({
    top: body.scrollTop + top - (body.clientHeight - target.offsetHeight) / 2,
    behavior: smoothly && !prefersReducedMotion() ? "smooth" : "auto",
  })
}

/** The same width as `md`, where the panel appears. */
const WIDE = "(width >= 48rem)"

function useWide() {
  return React.useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(WIDE)
      query.addEventListener("change", change)
      return () => query.removeEventListener("change", change)
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  )
}

const isRtl = () =>
  typeof document !== "undefined" &&
  getComputedStyle(document.documentElement).direction === "rtl"

export {
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarFrame,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
  type SidebarFrameProps,
  type SidebarItemProps,
  type SidebarProps,
  type SidebarSubProps,
  type SidebarToggleProps,
}
