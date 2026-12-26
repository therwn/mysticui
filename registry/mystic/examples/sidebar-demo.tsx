"use client"

import * as React from "react"

import {
  BellIcon,
  CalendarIcon,
  FolderIcon,
  HouseIcon,
  SettingsIcon,
} from "@/components/mystic/icons"
import {
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarFrame,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarSub,
  SidebarToggle,
} from "@/components/mystic/sidebar"

/** Buttons that change what is shown. In an app with routes, the rows get an href or render={<Link />}. */
export default function SidebarDemo() {
  const [page, setPage] = React.useState("Home")
  const row = (name: string) => ({
    children: name,
    active: page === name,
    onClick: () => setPage(name),
  })

  return (
    <SidebarFrame className="[--frame:30rem]">
      <Sidebar label="Menu">
        <SidebarHeader>
          <SidebarItem icon={<HouseIcon />} {...row("Home")} />
        </SidebarHeader>
        <SidebarBody>
          <SidebarGroup label="Work">
            <SidebarItem icon={<BellIcon />} badge={3} {...row("Inbox")} />
            <SidebarItem icon={<CalendarIcon />} {...row("Calendar")} />
            <SidebarSub icon={<FolderIcon />} label="Projects">
              <SidebarItem {...row("Harbor House")} />
              <SidebarItem {...row("Quarry Lane")} />
            </SidebarSub>
          </SidebarGroup>
        </SidebarBody>
        <SidebarFooter>
          <SidebarItem icon={<SettingsIcon />} {...row("Settings")} />
          <SidebarToggle />
        </SidebarFooter>
      </Sidebar>
      <main className="min-w-0 flex-1 p-4 md:px-6">
        <div className="flex min-h-(--mystic-height-button) items-center gap-1">
          <span className="-ms-2 md:hidden">
            <SidebarToggle />
          </span>
          <h1 className="text-2xl/8 font-semibold tracking-tight">{page}</h1>
        </div>
      </main>
    </SidebarFrame>
  )
}
