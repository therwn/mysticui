"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Rating } from "@/components/mystic/rating"
import { Textarea } from "@/components/mystic/textarea"

const words = ["Poor", "Fair", "Good", "Great", "Perfect"]

/** A review. The stars have to be there, the text does not. */
export default function RatingDemo({
  onSend = () => {},
}: {
  onSend?: (review: { stars: number; text: string }) => void
}) {
  const [stars, setStars] = React.useState<number | null>(null)
  const [missing, setMissing] = React.useState(false)

  return (
    <Card title="Review your stay" className="w-full max-w-md">
      <form
        noValidate
        className="grid gap-(--mystic-gap)"
        onSubmit={(event) => {
          event.preventDefault()
          if (!stars) return setMissing(true)
          const text = String(new FormData(event.currentTarget).get("text"))
          onSend({ stars, text })
        }}
      >
        <Rating
          label="How was it?"
          className="px-(--mystic-indent)"
          words={words}
          value={stars}
          onValueChange={(stars) => {
            setStars(stars)
            setMissing(false)
          }}
          status={missing ? "error" : "idle"}
          message={missing ? "Choose how many stars." : undefined}
        />
        <Textarea label="What should others know?" name="text" />
        <Button type="submit" fullWidth>
          Post review
        </Button>
      </form>
    </Card>
  )
}
