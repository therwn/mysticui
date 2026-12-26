"use client"

import { Button } from "@/components/mystic/button"
import { toast } from "@/components/mystic/toast"

/** One toast from start to end. Pass the request as `onExport`. */
export default function ToastPromiseDemo({
  onExport = () => new Promise((resolve) => setTimeout(resolve, 1500)),
}: {
  onExport?: () => Promise<unknown>
}) {
  const run = () =>
    void toast.promise(onExport(), {
      loading: "Preparing the file",
      success: { title: "File is ready", description: "It is in your downloads." },
      error: {
        title: "File was not prepared",
        description: "The connection was lost.",
        action: { label: "Try again", onClick: () => run() },
      },
    })

  return (
    <Button variant="secondary" onClick={run}>
      Export
    </Button>
  )
}
