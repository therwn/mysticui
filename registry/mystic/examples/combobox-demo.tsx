"use client"

import * as React from "react"

import { Combobox } from "@/components/mystic/combobox"

const countries = [
  { value: "at", label: "Austria" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "ci", label: "Côte d’Ivoire", keywords: "Ivory Coast" },
  { value: "dk", label: "Denmark" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "in", label: "India" },
  { value: "jp", label: "Japan" },
  { value: "mx", label: "Mexico" },
  { value: "nl", label: "Netherlands", keywords: "Holland" },
  { value: "es", label: "Spain" },
  { value: "tr", label: "Türkiye", keywords: "Turkey" },
  { value: "gb", label: "United Kingdom", keywords: "UK Great Britain" },
  { value: "us", label: "United States", keywords: "USA America" },
]

export default function ComboboxDemo() {
  const [country, setCountry] = React.useState<string | null>(null)

  return (
    <div className="w-full max-w-md">
      <Combobox
        label="Country"
        options={countries}
        value={country}
        onValueChange={setCountry}
        placeholder="Type a name"
        empty="No country with that name."
        clearLabel="Clear country"
      />
    </div>
  )
}
