"use client"

import * as React from "react"

import { PageDots } from "@/components/mystic/page-dots"

const tips = [
  "Drag a file onto a folder to move it.",
  "Press the name of a file to change it.",
  "Everything you delete stays for thirty days.",
]

/** Three short tips, one at a time. */
export default function PageDotsDemo() {
  const [tip, setTip] = React.useState(0)
  return (
    <div className="grid w-full max-w-sm justify-items-center gap-3 text-center text-sm/5">
      <p key={tip} className="mystic-swap-in" aria-live="polite">
        {tips[tip]}
      </p>
      <PageDots
        label="Tips"
        count={tips.length}
        value={tip}
        onValueChange={setTip}
      />
    </div>
  )
}
