"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card, CardText } from "@/components/mystic/card"
import { ScrollArea } from "@/components/mystic/scroll-area"
import { Splitter } from "@/components/mystic/splitter"

const mails = [
  { id: "1", from: "Mara Lindqvist", title: "Keys for Friday" },
  { id: "2", from: "Tom Okafor", title: "Quote for the roof" },
  { id: "3", from: "Harbor Office", title: "Your invoice for March" },
  { id: "4", from: "June Park", title: "Photos of the garden" },
  { id: "5", from: "Elias Brandt", title: "Can we move the meeting?" },
]

/** A list and what is chosen in it. Where there is little room, one lies below the other. */
export default function SplitterDemo({
  onResize = () => {},
}: {
  onResize?: (size: number) => void
}) {
  const [open, setOpen] = React.useState(mails[0])

  return (
    <Splitter
      label="Width of the list"
      defaultSize={40}
      minStart={200}
      minEnd={240}
      onSizeCommitted={onResize}
      className="h-80 w-full max-w-3xl"
    >
      <Card title="Inbox">
        <ScrollArea label="Inbox">
          <ul>
            {mails.map((mail) => (
              <li key={mail.id}>
                <Button
                  variant="ghost"
                  fullWidth
                  aria-current={mail === open || undefined}
                  className="justify-start aria-[current]:bg-(--mystic-picked)"
                  onClick={() => setOpen(mail)}
                >
                  <span className="block truncate">{mail.title}</span>
                </Button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Card>
      <Card title={open.title} description={open.from}>
        <CardText className="text-pretty text-mystic-mute">
          Pull the space between the two parts to give this one more room, or
          use the arrow keys.
        </CardText>
      </Card>
    </Splitter>
  )
}
