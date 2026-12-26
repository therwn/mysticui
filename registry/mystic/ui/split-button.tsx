"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/mystic/button"
import { ChevronDownIcon } from "@/components/mystic/icons"
import { Menu, MenuContent, MenuTrigger } from "@/components/mystic/menu"

type SplitButtonProps = Omit<ButtonProps, "children" | "variant"> & {
  /** What most people want. The button does it at once. */
  children: React.ReactNode
  /** The other ways, as rows of Menu: MenuItem, MenuRadioGroup, MenuSeparator. */
  menu: React.ReactNode
  /** The name of the arrow for screen readers, such as "More ways to save". */
  menuLabel: string
  variant?: "primary" | "secondary" | "danger"
  /** Applies to both parts together, for example a width. */
  className?: string
}

/** One action, and beside it an arrow with the others. The width stays the same in every state. */
function SplitButton({
  children,
  menu,
  menuLabel,
  variant = "primary",
  size = "md",
  fullWidth,
  icon,
  status,
  loadingText,
  successText,
  errorText,
  disabled,
  className,
  ...props
}: SplitButtonProps) {
  const [whole, setWhole] = React.useState<HTMLDivElement | null>(null)
  const loading = status === "loading"
  // As wide as the longest of them from the start. Each one but the first has a sign before it
  const words = [
    { label: children, icon },
    ...(status === undefined
      ? []
      : [loadingText, successText, errorText].map((label) => ({
          label: label ?? children,
          icon: true,
        }))),
  ]

  return (
    <div
      ref={setWhole}
      role="group"
      data-slot="split-button"
      className={cn(
        // One tray for both, so between them there is no second line
        "inline-flex max-w-full items-center gap-0.5 bg-(--mystic-tray) text-start shadow-[0_0_0_var(--mystic-tray-gap)_var(--mystic-tray),0_0_0_calc(var(--mystic-tray-gap)+1px)_var(--mystic-tray-line)]",
        size === "sm"
          ? "rounded-(--mystic-radius-small)"
          : "rounded-(--mystic-radius-button)",
        fullWidth && "flex w-full",
        className
      )}
    >
      <div className="mystic-inlay grid min-w-0 flex-1">
        {words.map((word, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              "invisible col-start-1 row-start-1 flex h-0 gap-2 overflow-clip font-semibold whitespace-nowrap",
              size === "sm"
                ? "px-(--mystic-pad-small) text-[0.8125rem]/5"
                : "px-(--mystic-pad) text-sm/5",
              word.icon &&
                (size === "sm"
                  ? "ps-(--mystic-pad-row)"
                  : "ps-(--mystic-pad-small)")
            )}
          >
            {word.icon ? <span className="w-4.5 shrink-0" /> : null}
            {word.label}
          </span>
        ))}
        <Button
          variant={variant}
          size={size}
          fullWidth
          icon={icon}
          status={status}
          loadingText={loadingText}
          successText={successText}
          errorText={errorText}
          disabled={disabled}
          className="col-start-1 row-start-1 rounded-e-(--mystic-radius-key) focus-visible:z-1"
          {...props}
        >
          {children}
        </Button>
      </div>
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant={variant}
              size={size}
              // Another way while the first one is still at it would do both
              disabled={disabled || loading}
              aria-label={menuLabel}
              icon={
                <ChevronDownIcon className="transition-[rotate] [transition-duration:calc(var(--mystic-duration)*var(--mystic-icons,1))] ease-mystic group-data-popup-open/arrow:rotate-180 motion-reduce:transition-none" />
              }
              className="mystic-inlay group/arrow rounded-s-(--mystic-radius-key) focus-visible:z-1"
            />
          }
          // It takes the color of what has happened, so the two stay one button
          data-status={
            status === "success" || status === "error" ? status : undefined
          }
        />
        <MenuContent anchor={whole} align="end">
          {menu}
        </MenuContent>
      </Menu>
    </div>
  )
}

export { SplitButton, type SplitButtonProps }
