export type Box = {
  left: number
  top: number
  width: number
  height: number
  radius: string
  color: string
}

/** Where an element is inside what has opened, and what it looks like. */
export function boxOf(element: HTMLElement, root: HTMLElement): Box {
  const around = root.getBoundingClientRect()
  const rect = element.getBoundingClientRect()
  let { width, height } = rect
  let x = rect.left + width / 2
  let y = rect.top + height / 2

  // The page may be one step back. The button is wanted where it will be when the page has returned
  const page = element.closest<HTMLElement>(".mystic-page")
  if (page) {
    const { left, top, width: seen } = page.getBoundingClientRect()
    const scale = seen / page.offsetWidth
    const [originX, originY] = getComputedStyle(page)
      .transformOrigin.split(" ")
      .map(parseFloat)
    const still = { x: left + originX * scale, y: top + originY * scale }
    x = still.x + (x - still.x) / scale
    y = still.y + (y - still.y) / scale
    // A button that was just pressed is a little smaller. This is its real size
    width = element.offsetWidth
    height = element.offsetHeight
  }

  return {
    left: x - width / 2 - around.left,
    top: y - height / 2 - around.top,
    width,
    height,
    radius: getComputedStyle(element).borderRadius,
    color: solidColor(element),
  }
}

/** Keyframes from one box to the other. */
export const between = (from: Box, to: Box) => ({
  left: [`${from.left}px`, `${to.left}px`],
  top: [`${from.top}px`, `${to.top}px`],
  width: [`${from.width}px`, `${to.width}px`],
  height: [`${from.height}px`, `${to.height}px`],
  right: ["auto", "auto"],
  bottom: ["auto", "auto"],
  borderRadius: [from.radius, to.radius],
  backgroundColor: [from.color, to.color],
})

/** Shows only what lies in the box. */
export const cut = (box: Box, full: Box) =>
  `inset(${box.top}px ${full.width - box.left - box.width}px ${full.height - box.top - box.height}px ${box.left}px round ${box.radius})`

export const ride = (box: Box, full: Box) =>
  `translate(${box.left + (box.width - full.width) / 2}px, ${box.top + (box.height - full.height) / 2}px) scale(0.8)`

/** The color as it appears on the page, also when the fill of a button is see-through. */
function solidColor(element: Element) {
  const context = document.createElement("canvas").getContext("2d", {
    // Read back from the graphics card, one pixel can hold up the whole page while the card is busy
    willReadFrequently: true,
  })
  if (!context) return getComputedStyle(element).backgroundColor
  const layers: string[] = []
  for (let at: Element | null = element; at; at = at.parentElement) {
    layers.unshift(getComputedStyle(at).backgroundColor)
  }
  for (const color of layers) {
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
  }
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
  return `rgb(${red}, ${green}, ${blue})`
}

/** False once the button is gone, for example with the toast or the menu it was in. */
export function isOnPage(element: HTMLElement) {
  return element.isConnected && element.getClientRects().length > 0
}
