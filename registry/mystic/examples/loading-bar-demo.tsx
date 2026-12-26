"use client"

import { usePathname } from "next/navigation"

import { LoadingBar } from "@/components/mystic/loading-bar"

/** Goes into the root layout, once. Every link of the site starts it. */
export default function LoadingBarDemo() {
  return <LoadingBar page={usePathname()} />
}
