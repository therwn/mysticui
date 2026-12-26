import { Card, CardText } from "@/components/mystic/card"
import { ScrollArea } from "@/components/mystic/scroll-area"

/** A long text in a card. The card keeps its size, and the text goes on below the edge. */
export default function ScrollAreaDemo({
  notes,
}: {
  notes: { version: string; text: string }[]
}) {
  return (
    <Card title="Release notes" className="w-full max-w-md">
      <ScrollArea label="Release notes" className="max-h-64">
        <CardText className="grid gap-4 first:pt-0">
          {notes.map(({ version, text }) => (
            <div key={version}>
              <h3 className="font-semibold">{version}</h3>
              <p className="text-pretty text-mystic-mute">{text}</p>
            </div>
          ))}
        </CardText>
      </ScrollArea>
    </Card>
  )
}
