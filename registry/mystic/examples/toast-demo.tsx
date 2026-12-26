"use client"

import { Button } from "@/components/mystic/button"
import { toast } from "@/components/mystic/toast"

/** Archives at once and offers a way back. Needs one <Toaster /> in the root layout. */
export default function ToastDemo() {
  return (
    <Button
      variant="secondary"
      onClick={() =>
        toast.success("Project archived", {
          description: "You find it under Archive.",
          action: {
            label: "Undo",
            onClick: () => toast("Project is back"),
          },
        })
      }
    >
      Archive project
    </Button>
  )
}
