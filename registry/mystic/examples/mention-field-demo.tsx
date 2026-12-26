"use client"

import * as React from "react"

import { Avatar } from "@/components/mystic/avatar"
import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { MentionField } from "@/components/mystic/mention-field"

const team = [
  { value: "mara", label: "Mara Lindqvist", description: "Design" },
  { value: "tom", label: "Tom Okafor", description: "Operations" },
  { value: "june", label: "June Park", description: "Photography" },
  { value: "elias", label: "Elias Brandt", description: "Finance" },
].map((person) => ({
  ...person,
  icon: <Avatar name={person.label} size="xs" />,
}))

/** A comment. Whoever is mentioned gets a mail, so the ids go along with the text. */
export default function MentionFieldDemo({
  onSend = () => {},
}: {
  onSend?: (comment: { text: string; mentions: string[] }) => void
}) {
  const [text, setText] = React.useState("")
  const [mentions, setMentions] = React.useState<string[]>([])

  return (
    <Card title="Comment" className="w-full max-w-md">
      <form
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          if (!text.trim()) return
          onSend({ text, mentions })
          setText("")
          setMentions([])
        }}
      >
        <MentionField
          label="Write a comment"
          placeholder="Type @ to mention someone"
          options={team}
          value={text}
          onValueChange={(text, mentions) => {
            setText(text)
            setMentions(mentions)
          }}
        />
        <Button type="submit" fullWidth>
          Send
        </Button>
      </form>
    </Card>
  )
}
