import { Avatar, AvatarGroup } from "@/components/mystic/avatar"

const team = ["Ada Wells", "Noor Haddad", "Tom Reyes", "Mia Sato", "Leo Brandt", "Ines Costa"]

/** Without a picture here. Pass the address of one as `src`. */
export default function AvatarDemo() {
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex items-center gap-4">
        <Avatar name="Ada Wells" size="lg" />
        <Avatar name="Noor Haddad" />
        <Avatar name="Tom Reyes" size="sm" />
        <Avatar name="Mia Sato" size="xs" />
      </div>
      <AvatarGroup max={4} aria-label="Team">
        {team.map((name) => (
          <Avatar key={name} name={name} />
        ))}
      </AvatarGroup>
    </div>
  )
}
