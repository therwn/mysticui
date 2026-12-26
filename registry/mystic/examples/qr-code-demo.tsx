"use client"

import { QRCode } from "@/components/mystic/qr-code"

export default function QRCodeDemo() {
  return (
    <div className="grid justify-items-center gap-3 text-sm/5">
      <QRCode value="https://mysticui.com" label="Opens mysticui.com" />
      <a href="https://mysticui.com" className="text-mystic-mute">
        mysticui.com
      </a>
    </div>
  )
}
