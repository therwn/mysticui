import { Spinner } from "@/components/mystic/spinner"

/** Stands in the place of a map, as high as the map will be. */
export default function SpinnerDemo() {
  return (
    <div className="mystic-well grid h-48 w-full max-w-md place-items-center rounded-(--mystic-radius-control)">
      <Spinner label="Loading the map" showLabel delay={300} />
    </div>
  )
}
