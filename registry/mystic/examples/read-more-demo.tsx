import { ReadMore } from "@/components/mystic/read-more"

/** A review with its first three lines. A shorter one would have no button. */
export default function ReadMoreDemo() {
  return (
    <ReadMore lines={3} className="max-w-md text-sm/6">
      <p>
        We came for a weekend and stayed for a week. The house stands right
        above the bay, and in the morning you hear nothing but the boats going
        out. The kitchen has everything, down to a good knife.
      </p>
      <p className="pt-3">
        The path to the beach is steep, so bring shoes. There is a small shop at
        the bottom that opens at seven and sells bread that is still warm.
      </p>
    </ReadMore>
  )
}
