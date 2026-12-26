/*
 * Texts with a fixed shape, such as the number of a card. A mask says what goes where: 0 is a digit, A is a letter,
 * * is one or the other. Letters become capitals. Everything else in it stands as it is, and comes by itself.
 */

/** A mask, or a function that finds it by what has been typed so far. */
export type Mask = string | ((value: string) => string)

const slots: Record<string, RegExp> = {
  "0": /[0-9]/,
  A: /[A-Z]/,
  "*": /[0-9A-Z]/,
}

const maskOf = (mask: Mask, value: string) =>
  typeof mask === "string" ? mask : mask(value)

/** The signs in a text that fit, without what the mask adds. Text that was copied may have other signs between. */
export function readMask(text: string, mask: Mask) {
  const signs = [...text.toUpperCase()]
  const shape = maskOf(
    mask,
    signs.filter((sign) => slots["*"].test(sign)).join("")
  )
  let value = ""
  let at = 0
  for (const place of shape) {
    const slot = slots[place]
    if (!slot) {
      if (signs[at] === place) at++
      continue
    }
    while (at < signs.length && !slot.test(signs[at])) at++
    if (at === signs.length) break
    value += signs[at++]
  }
  return value
}

/** The value as it is written, and the places that are still empty. */
export function writeMask(value: string, mask: Mask) {
  const shape = [...maskOf(mask, value)]
  let text = ""
  let between = ""
  let at = 0
  let index = 0
  for (; index < shape.length && at < value.length; index++) {
    if (!slots[shape[index]]) between += shape[index]
    else {
      text += between + value[at++]
      between = ""
    }
  }
  const rest = shape
    .slice(index)
    .map((sign) => ({ sign, empty: slots[sign] !== undefined }))
  return { text, rest, full: at > 0 && !rest.some(({ empty }) => empty) }
}

/** Where the cursor stands after this many signs of the value. */
export function placeInMask(count: number, mask: Mask, value: string) {
  return writeMask(value.slice(0, count), () => maskOf(mask, value)).text.length
}

/** What the keyboard of a phone should show. */
export const isNumeric = (mask: Mask) => !/[A*]/.test(maskOf(mask, ""))

/** The number of a payment card: four groups of four, and 4-6-5 for American Express. */
export const cardMask = (value: string) =>
  /^3[47]/.test(value) ? "0000 000000 00000" : "0000 0000 0000 0000"
