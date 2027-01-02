/* Colors are text, such as "#3b82f6", or "#3b82f680" when they are see-through. ColorPicker reads and writes them with this. */

/** Hue from 0 to 360, the rest from 0 to 1. */
export type Shade = { h: number; s: number; v: number; a: number }

const byte = (part: number) =>
  Math.round(Math.min(Math.max(part, 0), 1) * 255)
    .toString(16)
    .padStart(2, "0")

export function hexOf(shade: Shade) {
  const [r, g, b] = rgbOf(shade).map(byte)
  return `#${r}${g}${b}${shade.a < 1 ? byte(shade.a) : ""}`
}

/** Only for "#rrggbb" and "#rrggbbaa". A gray has no hue, so it keeps the one it is given. */
export function shadeOf(hex: string, hue = 0): Shade {
  const [r, g, b, a = 1] = (hex.slice(1).match(/../g) ?? []).map(
    (part) => parseInt(part, 16) / 255
  )
  const v = Math.max(r, g, b)
  const wide = v - Math.min(r, g, b)
  const turn =
    wide === 0
      ? hue / 60
      : v === r
        ? ((g - b) / wide + 6) % 6
        : v === g
          ? (b - r) / wide + 2
          : (r - g) / wide + 4
  return { h: turn * 60, s: v ? wide / v : 0, v, a }
}

/** The color as "#rrggbb", whatever CSS calls it: "38f", "tomato", "rgb(59 130 246)", "oklch(0.6 0.2 260)". Null when it is none. */
export function readColor(words: string): string | null {
  const text = words.trim().toLowerCase()
  const digits = text.replace(/^#/, "")
  if (/^([\da-f]{6}|[\da-f]{8})$/.test(digits)) return clean(`#${digits}`)
  if (/^[\da-f]{3,4}$/.test(digits))
    return clean(`#${[...digits].map((digit) => digit + digit).join("")}`)
  if (typeof document === "undefined" || !text) return null
  if (
    !CSS.supports("color", text) ||
    /^(inherit|initial|unset|revert|current)/.test(text)
  )
    return null
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const pen = canvas.getContext("2d", { willReadFrequently: true })
  if (!pen) return null
  pen.fillStyle = text
  pen.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data
  return clean(`#${[r, g, b, a].map((part) => byte(part / 255)).join("")}`)
}

/** One that is not see-through does without its last two digits. */
const clean = (hex: string) =>
  hex.length === 9 && hex.endsWith("ff") ? hex.slice(0, 7) : hex

/** The ways a color can be written. The value itself is always "hex". */
export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch"

/** One number of a color, such as the red of "rgb". */
export type ColorPart = {
  /** One letter: "R", "H", "A". */
  sign: string
  value: number
  max: number
  /** Places behind the point. */
  digits: number
}

type Three = [number, number, number]

const kept = (part: number) => Math.min(Math.max(part, 0), 1)

/** Red, green and blue from 0 to 1. */
function rgbOf({ h, s, v }: Shade): Three {
  const part = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return [part(5), part(3), part(1)]
}

/** Without the detour over the hex text, which would round it. */
function shadeOfRgb([r, g, b]: Three, old: Shade): Shade {
  const v = Math.max(r, g, b)
  const wide = v - Math.min(r, g, b)
  if (wide < 1e-4) return { h: old.h, s: 0, v, a: old.a }
  const turn =
    v === r
      ? ((g - b) / wide + 6) % 6
      : v === g
        ? (b - r) / wide + 2
        : (r - g) / wide + 4
  return { h: turn * 60, s: wide / v, v, a: old.a }
}

const linear = (part: number) =>
  part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
const curved = (part: number) =>
  part <= 0.0031308 ? part * 12.92 : 1.055 * part ** (1 / 2.4) - 0.055

/** Lightness, strength and hue as the eye sees them. */
function oklchOf(rgb: Three): Three {
  const [r, g, b] = rgb.map(linear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(x, y),
    ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360,
  ]
}

function fromOklch([light, strength, hue]: Three): Three {
  const x = strength * Math.cos((hue * Math.PI) / 180)
  const y = strength * Math.sin((hue * Math.PI) / 180)
  const l = (light + 0.3963377774 * x + 0.2158037573 * y) ** 3
  const m = (light - 0.1055613458 * x - 0.0638541728 * y) ** 3
  const s = (light - 0.0894841775 * x - 1.291485548 * y) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((part) => (part <= 0 ? part : curved(part))) as Three
}

/** Not every color of oklch can be shown. One that cannot gets weaker, and keeps its hue and lightness. */
function shown([light, strength, hue]: Three): Three {
  const fits = (c: number) =>
    fromOklch([light, c, hue]).every((part) => part > -0.001 && part < 1.001)
  let [low, high] = [0, strength]
  if (!fits(high))
    for (let step = 0; step < 14; step++) {
      const middle = (low + high) / 2
      if (fits(middle)) low = middle
      else high = middle
    }
  else low = high
  return fromOklch([light, low, hue]).map(kept) as Three
}

/** The numbers of a color, for fields that change them one by one. */
export function partsOf(
  shade: Shade,
  format: Exclude<ColorFormat, "hex">,
  opacity = false
): ColorPart[] {
  const rgb = rgbOf(shade)
  const whole = (sign: string, value: number, max: number) => ({
    sign,
    value: Math.round(value),
    max,
    digits: 0,
  })
  const alpha = opacity ? [whole("A", shade.a * 100, 100)] : []
  if (format === "rgb")
    return [
      ...rgb.map((part, index) => whole("RGB"[index], part * 255, 255)),
      ...alpha,
    ]
  if (format === "hsl") {
    const l = shade.v * (1 - shade.s / 2)
    const s = l <= 0 || l >= 1 ? 0 : (shade.v - l) / Math.min(l, 1 - l)
    return [
      whole("H", shade.h, 360),
      whole("S", s * 100, 100),
      whole("L", l * 100, 100),
      ...alpha,
    ]
  }
  const [l, c, h] = oklchOf(rgb)
  return [
    { sign: "L", value: Math.round(l * 1000) / 10, max: 100, digits: 1 },
    { sign: "C", value: Math.round(c * 1000) / 1000, max: 0.4, digits: 3 },
    whole("H", c < 0.002 ? 0 : h, 360),
    ...alpha,
  ]
}

/** The other way round: the color with these numbers. */
export function shadeFrom(
  numbers: readonly number[],
  format: Exclude<ColorFormat, "hex">,
  old: Shade
): Shade {
  const [x, y, z, alpha] = numbers
  const last = alpha === undefined ? old : { ...old, a: alpha / 100 }
  if (format === "rgb") return shadeOfRgb([x / 255, y / 255, z / 255], last)
  if (format === "oklch") return shadeOfRgb(shown([x / 100, y, z]), last)
  const l = z / 100
  const v = l + (y / 100) * Math.min(l, 1 - l)
  return { h: x % 360, s: v ? 2 * (1 - l / v) : last.s, v, a: last.a }
}

/** The color as it is written in CSS, such as "oklch(62% 0.188 260)". */
export function writeColor(shade: Shade, format: ColorFormat) {
  if (format === "hex") return hexOf(shade)
  const [x, y, z] = partsOf(shade, format).map(({ value }) => value)
  const end = shade.a < 1 ? ` / ${Math.round(shade.a * 100)}%` : ""
  if (format === "rgb") return `rgb(${x} ${y} ${z}${end})`
  if (format === "hsl") return `hsl(${x} ${y}% ${z}%${end})`
  return `oklch(${x}% ${y} ${z}${end})`
}

const steps = [0.97, 0.93, 0.87, 0.79, 0.71, 0.63, 0.55, 0.47, 0.39, 0.31, 0.24]

/** The same color in eleven tones, from almost white to almost black. It stands among them itself. */
export function tonesOf(hex: string): string[] {
  const own = shadeOf(hex)
  const [light, strength, hue] = oklchOf(rgbOf(own))
  const near = steps.reduce(
    (best, step, index) =>
      Math.abs(step - light) < Math.abs(steps[best] - light) ? index : best,
    0
  )
  return steps.map((step, index) => {
    if (index === near) return hex
    // Strong in the middle, and quieter toward white and black
    const share = Math.min(1, (1 - step) / 0.3, step / 0.4)
    const rgb = shown([step, strength * share, hue])
    return hexOf(shadeOfRgb(rgb, own))
  })
}

function lightOf(rgb: Three) {
  const [r, g, b] = rgb.map(linear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** How well a color is seen on a ground, from 1 to 21. Text needs 4.5, large text 3. */
export function contrastOf(hex: string, ground: string) {
  const [top, below] = [shadeOf(hex), shadeOf(ground)]
  const under = rgbOf(below)
  const over = rgbOf(top).map(
    (part, index) => part * top.a + under[index] * (1 - top.a)
  ) as Three
  const [a, b] = [lightOf(over), lightOf(under)]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

/** The nearest color of the same hue that can be read on this ground. */
export function readableOn(hex: string, ground: string, least = 4.5) {
  const own = { ...shadeOf(hex), a: 1 }
  const [light, strength, hue] = oklchOf(rgbOf(own))
  for (let away = 0; away <= 1; away += 0.005)
    for (const step of [light - away, light + away]) {
      if (step < 0 || step > 1) continue
      const next = hexOf(shadeOfRgb(shown([step, strength, hue]), own))
      if (contrastOf(next, ground) >= least) return next
    }
  return hex
}
