import { Meter } from "@/components/mystic/meter"

/** What takes the room, and how much of it is left. */
export default function MeterDemo() {
  return (
    <Meter
      label="Storage"
      max={50}
      text="31 of 50 GB"
      parts={[
        { label: "Photos", value: 18, text: "18 GB" },
        { label: "Films", value: 9, text: "9 GB" },
        { label: "Documents", value: 4, text: "4 GB" },
      ]}
      className="w-full max-w-md"
    />
  )
}
