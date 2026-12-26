import * as React from "react"

/**
 * Whether this browser has seen something, and a function that says it has. For what is shown once, such as news or
 * a tour. Without a name nothing is kept. On the server nobody knows, so there it was not seen.
 */
export function useMemory(name: string | undefined) {
  const read = () => {
    try {
      return Boolean(name && localStorage.getItem(name))
    } catch {
      return false
    }
  }
  const known = React.useSyncExternalStore(
    () => () => {},
    read,
    () => false
  )
  const keep = () => {
    try {
      if (name) localStorage.setItem(name, "1")
    } catch {
      // Without storage it is only gone until the next visit
    }
  }
  return [known, keep] as const
}
