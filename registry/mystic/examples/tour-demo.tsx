"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { PlusIcon, SearchIcon } from "@/components/mystic/icons"
import { Tour } from "@/components/mystic/tour"

/** Begins with a press. With `defaultOpen` and `remember="welcome"` it begins once, by itself. */
export default function TourDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="grid w-full max-w-md gap-6">
      <div className="flex justify-between">
        <Button id="tour-search" variant="secondary" icon={<SearchIcon />}>
          Search
        </Button>
        <Button id="tour-new" icon={<PlusIcon />}>
          New project
        </Button>
      </div>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Show me around
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            title: "Welcome",
            text: "Two things, and you know your way around.",
          },
          {
            target: "#tour-new",
            title: "Everything starts here",
            text: "A project holds your files, tasks and people.",
          },
          {
            target: "#tour-search",
            title: "Find anything",
            text: "Names, files and people, also inside of documents.",
          },
        ]}
      />
    </div>
  )
}
