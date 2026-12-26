"use client"

import * as React from "react"

import { BottomBar, BottomBarItem } from "@/components/mystic/bottom-bar"
import {
  HeartIcon,
  HouseIcon,
  MailIcon,
  PersonIcon,
  SearchIcon,
} from "@/components/mystic/icons"

const places = [
  { id: "home", name: "Home", icon: <HouseIcon /> },
  { id: "search", name: "Search", icon: <SearchIcon /> },
  { id: "saved", name: "Saved", icon: <HeartIcon /> },
  { id: "inbox", name: "Inbox", icon: <MailIcon />, count: 3 },
  { id: "you", name: "You", icon: <PersonIcon /> },
]

/**
 * In an app the places are links: `render={<Link href="/inbox" />}`, with `active` from the address, and
 * `className="md:hidden"` on the bar.
 */
export default function BottomBarDemo() {
  const [place, setPlace] = React.useState("home")

  return (
    <main className="min-h-dvh p-6 pb-28">
      <h1 className="text-xl/7 font-semibold">
        {places.find(({ id }) => id === place)?.name}
      </h1>
      <BottomBar>
        {places.map(({ id, name, icon, count }) => (
          <BottomBarItem
            key={id}
            icon={icon}
            count={count}
            active={id === place}
            onClick={() => setPlace(id)}
          >
            {name}
          </BottomBarItem>
        ))}
      </BottomBar>
    </main>
  )
}
