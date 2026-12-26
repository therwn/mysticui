"use client"

import { Avatar } from "@/components/mystic/avatar"
import { HoverCard, HoverCardGroup } from "@/components/mystic/hover-card"

type Person = { name: string; role: string; about: string; href: string }

const team: Person[] = [
  {
    name: "Ada Winter",
    role: "Design",
    about: "Looks after the colors and the type.",
    href: "/people/ada",
  },
  {
    name: "Jonas Reed",
    role: "Engineering",
    about: "Builds the editor, and answers questions about it.",
    href: "/people/jonas",
  },
]

/** The people of a project. One card goes on from name to name. */
export default function HoverCardDemo({
  people = team,
}: {
  people?: Person[]
}) {
  return (
    <HoverCardGroup>
      <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm/5">
        {people.map(({ name, role, about, href }) => (
          <li key={name}>
            <HoverCard
              content={
                <div className="flex gap-3">
                  <Avatar name={name} />
                  <div className="min-w-0">
                    <p className="font-semibold">{name}</p>
                    <p className="text-mystic-mute">{role}</p>
                    <p className="mt-2">{about}</p>
                  </div>
                </div>
              }
            >
              <a href={href} className="underline underline-offset-4">
                {name}
              </a>
            </HoverCard>
          </li>
        ))}
      </ul>
    </HoverCardGroup>
  )
}
