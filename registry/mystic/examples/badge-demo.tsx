import { Avatar } from "@/components/mystic/avatar"
import { Badge } from "@/components/mystic/badge"

const people = [
  {
    name: "Ada Wells",
    email: "ada@studio.com",
    state: "Joined",
    tone: "success",
  },
  {
    name: "Noor Haddad",
    email: "noor@studio.com",
    state: "Pending",
    tone: "warning",
  },
  {
    name: "Tom Reyes",
    email: "tom@studio.com",
    state: "Left",
    tone: "neutral",
  },
] as const

export default function BadgeDemo() {
  return (
    <ul className="grid w-full max-w-md">
      {people.map(({ name, email, state, tone }) => (
        <li
          key={email}
          className="flex items-center gap-3 py-(--mystic-pad-row) text-sm/5"
        >
          <Avatar name={name} aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{name}</p>
            <p className="truncate text-[0.8125rem]/5 text-mystic-mute">
              {email}
            </p>
          </div>
          <Badge tone={tone} dot>
            {state}
          </Badge>
        </li>
      ))}
    </ul>
  )
}
