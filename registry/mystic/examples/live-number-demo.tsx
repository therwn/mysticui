"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Card, CardActions, CardText } from "@/components/mystic/card"
import { MinusIcon, PlusIcon } from "@/components/mystic/icons"
import { LiveNumber } from "@/components/mystic/live-number"

const price = 24

/** The total follows the number of seats. */
export default function LiveNumberDemo() {
  const [seats, setSeats] = React.useState(4)
  const total = seats * price

  return (
    <Card title="Team plan" className="w-full max-w-sm">
      <CardText className="flex items-end justify-between gap-4">
        <div className="grid gap-1">
          <LiveNumber
            value={total}
            format={{
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 0,
            }}
            announce
            className="text-3xl/9 font-semibold tracking-tight"
          />
          <LiveNumber
            value={seats}
            format={(count) =>
              `${count} ${count === 1 ? "seat" : "seats"}, billed monthly`
            }
            className="text-[0.8125rem]/5 text-mystic-mute"
          />
        </div>
        <div className="flex gap-(--mystic-gap)">
          <Button
            size="sm"
            variant="secondary"
            aria-label="One seat less"
            icon={<MinusIcon />}
            disabled={seats === 1}
            focusableWhenDisabled
            onClick={() => setSeats(seats - 1)}
          />
          <Button
            size="sm"
            variant="secondary"
            aria-label="One seat more"
            icon={<PlusIcon />}
            onClick={() => setSeats(seats + 1)}
          />
        </div>
      </CardText>
      <CardActions>
        <Button fullWidth>Continue</Button>
      </CardActions>
    </Card>
  )
}
