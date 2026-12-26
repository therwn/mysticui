"use client"

import * as React from "react"

/** The language the page is written in, from the lang of its html element. */
export const pageLanguage = () =>
  (typeof document === "undefined"
    ? "en"
    : document.documentElement.lang || navigator.language) || "en"

/** The language that was asked for, or the one of the page. The browser may well be set to another one. */
export function useLanguage(asked?: string) {
  const page = React.useSyncExternalStore(
    () => () => {},
    pageLanguage,
    () => "en"
  )
  return asked ?? page
}
