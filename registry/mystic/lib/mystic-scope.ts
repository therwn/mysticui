export type Scope = {
  surface?: string
  density?: string
  theme?: string
  icons?: string
}

/**
 * The surface, the density, the theme and the setting of the icons that an element lives in. What opens over
 * the page is rendered at its end, outside of a scope, so it has to take them along. What the whole page has
 * is inherited there anyway.
 */
export function scopeOf(element: Element | null | undefined): Scope {
  const root = element?.ownerDocument.documentElement
  const scoped = (selector: string) => {
    const scope = element?.closest<HTMLElement>(selector)
    return scope && scope !== root ? scope : undefined
  }
  const theme = scoped(".dark, .light")
  const surface = scoped("[data-surface]")
  return {
    // Colors follow the theme only where the surface is set as well
    surface:
      surface?.dataset.surface ??
      (theme ? (root?.dataset.surface ?? "deep") : undefined),
    theme: theme
      ? theme.classList.contains("dark")
        ? "dark"
        : "light"
      : undefined,
    density: scoped("[data-density]")?.dataset.density,
    icons: scoped("[data-icons]")?.dataset.icons,
  }
}
