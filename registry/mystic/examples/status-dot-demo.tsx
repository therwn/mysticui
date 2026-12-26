import { Avatar } from "@/components/mystic/avatar"
import { StatusDot, type Presence } from "@/components/mystic/status-dot"

const people: { name: string; status: Presence; note: string }[] = [
  { name: "Mara Lindqvist", status: "online", note: "Here" },
  { name: "Tom Okafor", status: "busy", note: "In a meeting until three" },
  { name: "June Park", status: "away", note: "Back in ten minutes" },
]

/** Who can be asked right now. */
export default function StatusDotDemo() {
  return (
    <ul className="grid w-full max-w-sm gap-4 text-sm/5">
      {people.map(({ name, status, note }) => (
        <li key={name} className="flex items-center gap-3">
          <StatusDot status={status}>
            <Avatar name={name} />
          </StatusDot>
          <span className="min-w-0">
            <span className="block truncate font-medium">{name}</span>
            <span className="block truncate text-[0.8125rem]/5 text-mystic-mute">
              {note}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
