"use client"

import { Button } from "@/components/mystic/button"
import { BoldIcon, ItalicIcon, UnderlineIcon } from "@/components/mystic/icons"
import { Tooltip, TooltipGroup } from "@/components/mystic/tooltip"

const tools = [
  { label: "Bold", keys: "Ctrl B", icon: <BoldIcon /> },
  { label: "Italic", keys: "Ctrl I", icon: <ItalicIcon /> },
  { label: "Underline", keys: "Ctrl U", icon: <UnderlineIcon /> },
]

/** A toolbar of icons. One bubble slides from button to button. */
export default function TooltipDemo({
  onFormat = () => {},
}: {
  onFormat?: (format: string) => void
}) {
  return (
    <TooltipGroup>
      <div role="group" aria-label="Text format" className="flex gap-1">
        {tools.map(({ label, keys, icon }) => (
          <Tooltip key={label} content={label} shortcut={keys}>
            <Button
              variant="ghost"
              size="sm"
              aria-label={label}
              onClick={() => onFormat(label)}
              icon={icon}
            />
          </Tooltip>
        ))}
      </div>
    </TooltipGroup>
  )
}
