import * as React from "react"

import { prefersReducedMotion, springOf, springTo } from "@/lib/mystic-motion"

/*
 * What is typed into a text field rises into its place, the letters behind it make room, and what is taken back falls.
 * The text of an input cannot move by itself, so while something moves, its letters are drawn over it one by one. As
 * soon as all of them stand still, it is the input alone again: selecting, spelling and writing go on as ever.
 */

type Letter = { sign: string; node: HTMLElement }
type Drawing = {
  layer: HTMLElement
  row: HTMLElement
  letters: Letter[]
  /** Counts what was started, so only the last of it puts the drawing away. */
  turn: number
}

/** Letters that stand alone. Those of other scripts join or build signs together, and stay with the input. */
const alone =
  /^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}\p{N}\p{P}\p{S}\p{Zs}]*$/u
/** In a field from right to left, only these run from left to right as a whole. A mark at an end changes sides. */
const whole = /^(\p{L}([^]*[\p{L}\p{N}])?)?$/u
const kinds = new Set(["text", "email", "search", "url", "tel", "password"])
/** More than this and nobody sees a single letter. */
const most = 90

const values = new WeakMap<HTMLInputElement, string>()
const drawings = new WeakMap<HTMLInputElement, Drawing>()
/** Those that have been typed into since the last frame. */
const typing = new WeakSet<HTMLInputElement>()

const isText = (node: unknown): node is HTMLInputElement =>
  node instanceof HTMLInputElement && kinds.has(node.type)

/** Its text is transparent, because the field draws it by itself, as PhoneField and CodeField do. */
const drawsItself = (input: HTMLInputElement) =>
  input.dataset.turning !== undefined ||
  /^rgba\(.*, 0\)$/.test(getComputedStyle(input).color)

/** Shows the text of the input itself again, at once. */
function putAway(input: HTMLInputElement) {
  drawings.get(input)?.layer.remove()
  drawings.delete(input)
  input.style.removeProperty("-webkit-text-fill-color")
}

const same = [
  "direction",
  "fontFamily",
  "fontSize",
  "fontStyle",
  "fontWeight",
  "fontVariantNumeric",
  "fontFeatureSettings",
  "letterSpacing",
  "textTransform",
  "paddingTop",
  "paddingBottom",
] as const

function letterOf(sign: string): Letter {
  const node = document.createElement("span")
  node.textContent = sign
  node.style.cssText = "display:inline-block;white-space:pre"
  return { sign, node }
}

/** The same text at the same place, in letters that can move. */
function draw(input: HTMLInputElement, signs: string[]): Drawing | null {
  const ground = input.offsetParent
  if (!(ground instanceof HTMLElement)) return null
  const style = getComputedStyle(input)
  const layer = document.createElement("span")
  const row = document.createElement("span")
  layer.setAttribute("aria-hidden", "true")
  layer.dataset.slot = "typing"
  layer.style.cssText = `position:absolute;box-sizing:border-box;display:flex;align-items:center;pointer-events:none;user-select:none;z-index:${style.zIndex};line-height:normal;font-kerning:none;font-variant-ligatures:none`
  for (const name of same) layer.style[name] = style[name]
  layer.style.color = style.webkitTextFillColor || style.color
  // What is longer than the field is cut where the input cuts it, but a letter may rise from below
  const line = document.createElement("span")
  line.style.cssText = `flex:1;min-width:0;overflow-x:clip;margin-left:${style.paddingLeft};margin-right:${style.paddingRight}`
  row.style.cssText = `position:relative;display:block;white-space:pre;text-align:${style.textAlign === "start" ? (style.direction === "rtl" ? "right" : "left") : style.textAlign}`
  if (input.type === "password")
    row.style.setProperty("-webkit-text-security", "disc")
  const letters = signs.map(letterOf)
  row.append(...letters.map(({ node }) => node))
  line.append(row)
  layer.append(line)
  ground.append(layer)
  const drawing = { layer, row, letters, turn: 0 }
  drawings.set(input, drawing)
  return drawing
}

/** The field may have grown or been scrolled since. */
function place(input: HTMLInputElement, { layer, row }: Drawing) {
  layer.style.left = `${input.offsetLeft}px`
  layer.style.top = `${input.offsetTop}px`
  layer.style.width = `${input.offsetWidth}px`
  layer.style.height = `${input.offsetHeight}px`
  // Without a transform, which would move the letters onto whole pixels and away from those of the input
  row.style.left = `${-input.scrollLeft}px`
}

const slideOf = (node: HTMLElement) =>
  node.getAnimations().length
    ? parseFloat(getComputedStyle(node).translate) || 0
    : 0

function change(input: HTMLInputElement, was: string, now: string) {
  const fromRight = getComputedStyle(input).direction === "rtl"
  const letterwise =
    (!fromRight || (whole.test(now) && whole.test(was))) &&
    alone.test(now) &&
    alone.test(was) &&
    now.length <= most &&
    was.length <= most
  const can =
    // What leaves as a whole may be of any script
    (letterwise || !now) &&
    input.offsetWidth > 0 &&
    !drawsItself(input) &&
    !prefersReducedMotion() &&
    !matchMedia("(forced-colors: active)").matches
  if (!can) return putAway(input)
  const old = drawings.get(input)
  const drawing =
    old && old.letters.map(({ sign }) => sign).join("") === was
      ? old
      : (putAway(input), draw(input, letterwise ? [...was] : [was]))
  if (!drawing) return
  place(input, drawing)
  const { row, letters } = drawing
  // One by one, the letters would follow the direction of the field and stand in the wrong order
  if (letterwise) row.dir = "ltr"
  const spring = springOf(input)
  const turn = ++drawing.turn

  // What is the same at the start and at the end stays
  const signs = [...now]
  const least = Math.min(signs.length, letters.length)
  let start = 0
  while (start < least && signs[start] === letters[start].sign) start++
  let end = 0
  while (
    end < least - start &&
    signs[signs.length - 1 - end] === letters[letters.length - 1 - end].sign
  )
    end++
  const gone = letters.slice(start, letters.length - end)
  const after = letters.slice(letters.length - end)
  const stays = [...letters.slice(0, start), ...after]
  const fresh = signs.slice(start, signs.length - end).map(letterOf)

  // Everything is read before the first of them moves
  const before = stays.map(({ node }) => node.offsetLeft + slideOf(node))
  const lefts = gone.map(({ node }) => node.offsetLeft + slideOf(node))
  gone.forEach(({ node }, index) => {
    node.getAnimations().forEach((animation) => animation.cancel())
    node.style.position = "absolute"
    node.style.top = "0"
    node.style.left = `${lefts[index]}px`
  })
  const next = after[0]?.node ?? null
  for (const { node } of fresh) row.insertBefore(node, next)
  drawing.letters = [...letters.slice(0, start), ...fresh, ...after]
  const places = stays.map(({ node }) => node.offsetLeft)

  const running: Animation[] = []
  stays.forEach(({ node }, index) => {
    const from = before[index] - places[index]
    if (Math.abs(from) < 0.5) return
    // One that is still rising goes on with that
    node
      .getAnimations()
      .filter(({ id }) => id === "slide")
      .forEach((animation) => animation.cancel())
    running.push(
      springTo(
        node,
        { translate: [`${from}px 0`, "0 0"] },
        { id: "slide" },
        spring
      )
    )
  })
  const step = Math.min(45, 270 / fresh.length)
  fresh.forEach(({ node }, index) =>
    running.push(
      springTo(
        node,
        { transform: ["translateY(0.6rem)", "none"], opacity: [0, 1] },
        { delay: index * step },
        spring
      )
    )
  )
  for (const { node } of gone) {
    const fall = node.animate(
      { opacity: [1, 0], transform: ["none", "translateY(0.4rem)"] },
      { duration: 160, easing: "ease-out", fill: "forwards" }
    )
    fall.onfinish = () => node.remove()
    running.push(fall)
  }

  // An empty field shows what it asks for
  if (now)
    input.style.setProperty(
      "-webkit-text-fill-color",
      "transparent",
      "important"
    )
  else input.style.removeProperty("-webkit-text-fill-color")
  Promise.allSettled(running.map(({ finished }) => finished)).then(() => {
    const stopped = drawing.letters
      .flatMap(({ node }) => node.getAnimations())
      .every(({ playState }) => playState === "finished")
    if (drawings.get(input) === drawing && drawing.turn === turn && stopped)
      putAway(input)
  })
}

/** Moves whatever is different from what this input said last. */
function look(input: HTMLInputElement) {
  const was = values.get(input)
  const now = input.value
  values.set(input, now)
  if (was !== undefined && was !== now) change(input, was, now)
}

type Host = React.RefObject<HTMLElement | null>
const hosts = new Set<Host>()

/** The field of an event, if it is one of ours. A field in a popup may have come long after its component. */
const oursOf = ({ target }: Event) =>
  isText(target) && [...hosts].some((host) => host.current?.contains(target))
    ? target
    : null

function before(event: Event) {
  const input = oursOf(event)
  if (input) values.set(input, input.value)
}

function typed(event: Event) {
  const input = oursOf(event)
  if (!input) return
  typing.add(input)
  // By then whoever holds the value has had their say about it, and nothing was painted yet
  requestAnimationFrame(() => {
    typing.delete(input)
    look(input)
  })
}

function scrolled({ target }: Event) {
  const drawing = isText(target) && drawings.get(target)
  if (drawing) place(target as HTMLInputElement, drawing)
}

function hold(host: Host) {
  if (!hosts.size) {
    document.addEventListener("beforeinput", before, true)
    document.addEventListener("input", typed, true)
    document.addEventListener("scroll", scrolled, true)
  }
  hosts.add(host)
  return () => {
    hosts.delete(host)
    if (hosts.size) return
    document.removeEventListener("beforeinput", before, true)
    document.removeEventListener("input", typed, true)
    document.removeEventListener("scroll", scrolled, true)
  }
}

/**
 * Lets the letters of the text fields in this element move, or of the field itself. FieldControl does it for every
 * field that lies on it. What is already in a field when it appears stands still. With `onlyTyped`, so does what is
 * changed from outside, such as a color that is being dragged.
 */
function useTyping(field: Host, onlyTyped = false) {
  React.useLayoutEffect(() => hold(field), [field])

  // On every render: a value that was changed from outside moves too, such as one that was cleared
  React.useLayoutEffect(() => {
    const host = field.current
    if (!host) return
    const inputs =
      host instanceof HTMLInputElement
        ? [host]
        : [...host.getElementsByTagName("input")]
    for (const input of inputs.filter(isText)) {
      if (!onlyTyped) look(input)
      else if (!typing.has(input) && values.get(input) !== input.value) {
        values.set(input, input.value)
        putAway(input)
      }
    }
  })
}

/* One text turning into another in its place, letter by letter */

/** One sign on either side of a turn. A dot is drawn as a password field draws it. */
type Face = string | { dot: string }
type Turn = { pairs: string; backwards: boolean; moves: Animation[] }

const turns = new WeakMap<HTMLElement, Turn>()

/** Takes the letters away, wherever they are. */
function stopTurning(layer: HTMLElement | null) {
  if (!layer) return
  turns.delete(layer)
  layer.replaceChildren()
}

/**
 * Turns every sign of a text into the one that takes its place, from the first to the last, or `backwards` from the
 * last to the first. Two that are the same stay, and are pushed along when others get wider. The letters are drawn
 * into an empty `layer`, which has to look like the text. That one is hidden from here until `done`.
 */
function turnLetters(
  layer: HTMLElement,
  pairs: [was: Face, now: Face][],
  { backwards = false, done }: { backwards?: boolean; done: () => void }
): boolean {
  if (!pairs.length || prefersReducedMotion()) return false
  // Turned around on the way, it goes back from where it is
  const under = turns.get(layer)
  const way = JSON.stringify(pairs)
  const back = JSON.stringify(pairs.map(([was, now]) => [now, was]))
  if (under && under.backwards !== backwards && under.pairs === back) {
    turns.set(layer, { pairs: way, backwards, moves: under.moves })
    for (const move of under.moves) move.reverse()
    return true
  }

  const cells = pairs.map(([was, now]) => {
    const cell = document.createElement("span")
    cell.style.cssText = "position:relative;flex:none;white-space:pre"
    const [goes, comes] = [was, now].map((face) => {
      const node = document.createElement("span")
      const dot = typeof face !== "string"
      node.textContent = dot ? face.dot : face
      node.style.cssText = `position:absolute;left:0;top:0;${dot ? "-webkit-text-security:disc" : ""}`
      return node
    })
    const same = JSON.stringify(was) === JSON.stringify(now)
    cell.append(goes)
    if (!same) cell.append(comes)
    // It gives the cell its height, and one that stays its width
    goes.style.position = same ? "static" : "absolute"
    // One that opens between two others shows only as much as it has room for
    if (!was || !now) cell.style.overflowX = "clip"
    return { cell, goes, comes, same }
  })
  layer.replaceChildren(...cells.map(({ cell }) => cell))
  const widths = cells.map(({ goes, comes }) => [
    goes.getBoundingClientRect().width,
    comes.getBoundingClientRect().width,
  ])
  const height = Math.max(
    ...cells.map(({ goes, comes }) =>
      Math.max(goes.offsetHeight, comes.offsetHeight)
    )
  )

  const spring = springOf(layer)
  const turning = cells.filter(({ same }) => !same)
  const each = Math.min(24, 320 / turning.length)
  const moves: Animation[] = []
  cells.forEach(({ cell, goes, comes, same }, index) => {
    if (same) return
    cell.style.height = `${height}px`
    const at = turning.indexOf(cells[index])
    const delay = (backwards ? turning.length - 1 - at : at) * each
    const [from, to] = widths[index]
    moves.push(
      springTo(
        cell,
        { width: [`${from}px`, `${to}px`] },
        { delay, fill: "both" },
        spring
      ),
      springTo(
        comes,
        { opacity: [0, 1], transform: ["translateY(45%) scale(.5)", "none"] },
        { delay, fill: "both" },
        spring
      ),
      goes.animate(
        { opacity: [1, 0], transform: ["none", "translateY(-35%) scale(.6)"] },
        { duration: 140, delay, fill: "both", easing: "ease-out" }
      )
    )
  })
  if (!moves.length) {
    layer.replaceChildren()
    return false
  }
  turns.set(layer, { pairs: way, backwards, moves })
  for (const move of moves)
    move.onfinish = () => {
      if (turns.get(layer)?.moves !== moves) return
      if (moves.some(({ playState }) => playState !== "finished")) return
      stopTurning(layer)
      done()
    }
  return true
}

export { putAway as stopTyping, stopTurning, turnLetters, useTyping, type Face }
