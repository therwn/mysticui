import { Button } from "@/components/mystic/button"

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-(--mystic-gap)">
      <Button>Save changes</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="danger">Delete project</Button>
    </div>
  )
}
