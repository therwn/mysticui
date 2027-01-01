"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { CheckboxGroup } from "@/components/mystic/checkbox"
import {
  Drawer,
  DrawerActions,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerTrigger,
} from "@/components/mystic/drawer"
import { Slider, type SliderRange } from "@/components/mystic/slider"

const kinds = [
  { value: "flat", label: "Flat" },
  { value: "house", label: "House" },
  { value: "studio", label: "Studio" },
]

const anyRent: SliderRange = [500, 4000]

/** Filters beside the list they belong to. They apply at once, so there is nothing to save. */
export default function DrawerDemo() {
  const [rent, setRent] = React.useState(anyRent)
  const [kind, setKind] = React.useState<string[]>([])

  return (
    <Drawer>
      <DrawerTrigger>Filters</DrawerTrigger>
      <DrawerContent
        title="Filters"
        description="The list only shows homes that fit."
      >
        <DrawerBody>
          <Slider
            className="px-(--mystic-indent)"
            label="Monthly rent"
            min={anyRent[0]}
            max={anyRent[1]}
            step={50}
            value={rent}
            onValueChange={setRent}
            format={{
              style: "currency",
              currency: "EUR",
              maximumFractionDigits: 0,
            }}
            thumbLabels={["Lowest rent", "Highest rent"]}
          />
          <CheckboxGroup
            className="px-(--mystic-indent)"
            label="Kind of home"
            options={kinds}
            value={kind}
            onValueChange={setKind}
          />
        </DrawerBody>
        <DrawerActions>
          <Button
            variant="secondary"
            onClick={() => {
              setRent(anyRent)
              setKind([])
            }}
          >
            Clear all
          </Button>
          <DrawerClose render={<Button />}>Show homes</DrawerClose>
        </DrawerActions>
      </DrawerContent>
    </Drawer>
  )
}
