import { cva } from "class-variance-authority"

/** The look without the behavior. Lives in its own file so that server components can use it on links. */
const buttonVariants = cva(
  "mystic-plate relative inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold whitespace-nowrap outline-0 select-none [-webkit-tap-highlight-color:transparent] data-[status=loading]:cursor-progress not-data-[status=loading]:data-disabled:cursor-not-allowed not-data-[status=loading]:data-disabled:opacity-38 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  {
    variants: {
      // Height, corner and side padding belong together: corner = height / 2 - 4px.
      // The side that holds an icon is 4px tighter, because an icon brings its own air.
      // On touch both take presses on 44px, also where they are lower.
      size: {
        sm: "h-(--mystic-height-small) rounded-(--mystic-radius-small) px-(--mystic-pad-small) text-[0.8125rem]/5 data-icon:ps-(--mystic-pad-row) data-collapsed:w-(--mystic-height-small) pointer-coarse:after:absolute pointer-coarse:after:-inset-x-1 pointer-coarse:data-collapsed:after:inset-x-[calc(var(--mystic-half)-.375rem)] pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.375rem)]",
        md: "h-(--mystic-height-button) rounded-(--mystic-radius-button) px-(--mystic-pad) text-sm/5 data-icon:ps-(--mystic-pad-small) data-collapsed:w-(--mystic-height-button) pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:data-collapsed:after:inset-x-[calc(var(--mystic-half)-.125rem)] pointer-coarse:after:inset-y-[calc(var(--mystic-half)-.125rem)]",
      },
      fullWidth: {
        // Shrinks evenly, so two of them can share a row. A label that does not fit is cut, but not the room for a finger
        true: "flex w-full min-w-0 shrink overflow-clip pointer-coarse:overflow-y-visible",
        false: "",
      },
    },
    defaultVariants: { size: "md", fullWidth: false },
  }
)

export { buttonVariants }
