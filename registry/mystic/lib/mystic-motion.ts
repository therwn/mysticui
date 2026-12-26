/** Whether the person asked their system for less motion. */
export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** The Mystic spring as this element has it, from its --mystic-ease and --mystic-duration tokens. */
export function springOf(element: Element) {
  const style = getComputedStyle(element)
  const easing = style.getPropertyValue("--mystic-ease").trim() || "ease-out"
  const raw = style.getPropertyValue("--mystic-duration").trim()
  // Build tools may rewrite 580ms as .58s
  const duration = parseFloat(raw) * (raw.endsWith("ms") ? 1 : 1000) || 580
  return { duration, easing }
}

/**
 * Plays keyframes on the Mystic spring, so CSS and script always move alike. Reading the spring makes
 * the browser work out its styles: with many elements at once, read it with springOf before the first change.
 */
export function springTo(
  element: Element,
  keyframes: PropertyIndexedKeyframes,
  options?: KeyframeAnimationOptions,
  spring = springOf(element)
) {
  return element.animate(keyframes, {
    ...spring,
    fill: "backwards",
    ...options,
  })
}

/** A short sideways shake. It says no without a word. */
export function shake(element: Element) {
  return element.animate(
    { translate: ["0", "-9px", "8px", "-6px", "4px", "-2px", "0"] },
    { duration: 460, easing: "ease-out" }
  )
}
