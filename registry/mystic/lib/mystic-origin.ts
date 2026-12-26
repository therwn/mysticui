/* Where something that opens over the page comes from: Dialog and Drawer share this. */

// What opens belongs to what was clicked. Most of it is opened by a state change and not by its
// own trigger, so the last click is remembered here.
let clicked: { element: HTMLElement; time: number } | null = null
if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (event) => {
      const element =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(
              "button, a[href], [role=button], [role=menuitem]"
            )
          : null
      clicked = element && { element, time: event.timeStamp }
    },
    true
  )
}

/** Nothing, when it opens later than the click, for example after a request. */
export function clickedJustNow() {
  if (!clicked || performance.now() - clicked.time > 300) return null
  return clicked.element
}

/** What stays on the page: the element itself, or the button or area that opened the menu it is in. */
export function ownerOf(element: HTMLElement | null) {
  let owner = element
  for (;;) {
    const menu = owner?.closest("[role=menu]")
    if (!menu) return owner
    // A menu that opens at the pointer has no button to be named by
    const id = menu.getAttribute("data-owner") ?? menu.getAttribute("aria-labelledby")
    owner = id ? document.getElementById(id) : null
  }
}

/** The page steps back from the middle of the window, wherever it is scrolled to. */
export function stepBackFrom(element: HTMLElement | null) {
  const page =
    element?.closest<HTMLElement>(".mystic-page") ??
    document.querySelector<HTMLElement>(".mystic-page")
  if (!page) return
  const { top } = page.getBoundingClientRect()
  page.style.transformOrigin = `50% ${window.innerHeight / 2 - top}px`
}

/**
 * A click beside a popover in a dialog closes the popover, and leaves the dialog alone. Goes on
 * whatever covers the window behind the dialog, and says whether the click was meant for something
 * that is open in there.
 */
export function meantForInner(event: { currentTarget: Element; target: EventTarget }) {
  return (
    event.target === event.currentTarget &&
    // The list of Command is always open, and not over anything
    event.currentTarget.querySelector(
      "[data-popup-open]:not([data-slot=command-input])"
    ) !== null
  )
}
