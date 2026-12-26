"use client"

import * as React from "react"

import { ChoiceCards } from "@/components/mystic/choice-cards"
import { LayersIcon, PersonIcon } from "@/components/mystic/icons"

/** A plan, chosen from two cards. A form gets it under "plan". */
export default function ChoiceCardsDemo() {
  const [plan, setPlan] = React.useState("team")

  return (
    <ChoiceCards
      label="Plan"
      name="plan"
      columns={2}
      value={plan}
      onValueChange={setPlan}
      options={[
        {
          value: "solo",
          label: "Solo",
          icon: <PersonIcon />,
          description: "For one person and three projects.",
          note: "$9 a month",
        },
        {
          value: "team",
          label: "Team",
          icon: <LayersIcon />,
          description: "Up to ten people, and as many projects as you like.",
          note: "$29 a month",
        },
      ]}
      message="You can change it at any time."
      className="w-full max-w-lg"
    />
  )
}
