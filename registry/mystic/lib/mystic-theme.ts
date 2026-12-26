import { prefersReducedMotion } from "@/lib/mystic-motion"

export type Theme = "light" | "dark"
export type ThemeChoice = Theme | "system"

/* The name and the values are those of next-themes, so one can take over from the other */
const KEY = "theme"

/**
 * Goes into the head of the page, so it has its theme before anything is seen:
 * `<script dangerouslySetInnerHTML={{ __html: themeScript }} />`, and `suppressHydrationWarning` on the html element.
 */
export const themeScript = `(()=>{let t;try{t=localStorage.getItem("${KEY}")}catch{}
const d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches),c=document.documentElement.classList;c.toggle("dark",d);c.toggle("light",!d)})()`

/** What was chosen in this browser. Without a choice it is that of the system. */
export function readChoice(): ThemeChoice {
  try {
    const kept = localStorage.getItem(KEY)
    return kept === "light" || kept === "dark" ? kept : "system"
  } catch {
    return "system"
  }
}

export const systemTheme = (): Theme =>
  window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"

/** What the page looks like now. */
export const readTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light"

const show = (theme: Theme) => {
  const { classList } = document.documentElement
  classList.toggle("dark", theme === "dark")
  classList.toggle("light", theme === "light")
}

const listeners = new Set<() => void>()
const tell = () => listeners.forEach((listener) => listener())

/** Calls back when the choice or the system changes, in another window of the site too. */
export function subscribeTheme(listener: () => void) {
  const system = window.matchMedia("(prefers-color-scheme: dark)")
  const follow = () => {
    const choice = readChoice()
    show(choice === "system" ? systemTheme() : choice)
    listener()
  }
  listeners.add(listener)
  system.addEventListener("change", follow)
  window.addEventListener("storage", follow)
  return () => {
    listeners.delete(listener)
    system.removeEventListener("change", follow)
    window.removeEventListener("storage", follow)
  }
}

/** Chooses a theme and keeps it. With `from`, the new one grows out of that element until it covers the page. */
export function chooseTheme(choice: ThemeChoice, from?: Element | null) {
  try {
    if (choice === "system") localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, choice)
  } catch {
    // A private window may refuse to keep it. It still holds on this page
  }
  const theme = choice === "system" ? systemTheme() : choice
  if (theme === readTheme()) return tell()
  flip(() => {
    show(theme)
    tell()
  }, from)
}

function flip(change: () => void, from?: Element | null) {
  const root = document.documentElement
  if (!from || !document.startViewTransition || prefersReducedMotion())
    return change()
  const { top, right, bottom, left, height } = from.getBoundingClientRect()
  root.dataset.mysticFlipping = ""
  const flight = document.startViewTransition(change)
  flight.ready
    .then(() =>
      root.animate(
        {
          clipPath: [
            `inset(${top}px ${innerWidth - right}px ${innerHeight - bottom}px ${left}px round ${height / 2}px)`,
            "inset(0 0 0 0 round 0px)",
          ],
        },
        {
          duration: 720,
          easing: "cubic-bezier(0.45, 0, 0.1, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      )
    )
    .catch(() => {})
  flight.finished.finally(() => delete root.dataset.mysticFlipping)
}
