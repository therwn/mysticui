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

/**
 * The same spring for what no keyframe can follow, such as a place that is still being scrolled. Calls `paint` in
 * every frame with how far it is: 0 at the start, 1 at the end, and a little more where it swings over. Gives a
 * function that stops it.
 */
export function springAlong(
  element: Element,
  paint: (at: number) => void,
  done?: () => void,
  /** How fast it already moves, in whole ways per millisecond. */
  speed = 0
) {
  if (prefersReducedMotion()) {
    paint(1)
    done?.()
    return () => {}
  }
  const spring = springOf(element)
  const clock = element.animate(null, spring)
  if (speed) {
    const { easing, longer } = moving(spring.easing, speed * spring.duration)
    clock.effect!.updateTiming({ easing, duration: spring.duration * longer })
    startNow(clock)
  }
  let frame = 0
  const run = () => {
    const at = clock.effect?.getComputedTiming().progress
    if (at === null || at === undefined) {
      paint(1)
      done?.()
      return
    }
    paint(at)
    frame = requestAnimationFrame(run)
  }
  run()
  return () => {
    cancelAnimationFrame(frame)
    clock.cancel()
  }
}

/** A short sideways shake. It says no without a word. */
export function shake(element: Element) {
  return element.animate(
    { translate: ["0", "-9px", "8px", "-6px", "4px", "-2px", "0"] },
    { duration: 460, easing: "ease-out" }
  )
}

/** How fast each number of a moving style changes, per millisecond. */
type Speed = Record<string, { at: number[]; speed: number[]; units: string }>

type Move = { easing: string; duration: number; start: number } & Record<
  "from" | "to",
  Record<string, string>
>

/** Plays nothing. It only tells how far an easing is at a given time. */
let clock: Animation | null = null
let shown = ""

function progressAt(easing: string, duration: number, time: number) {
  clock ??= new Animation(new KeyframeEffect(null, null, { fill: "both" }))
  // Reading a curve takes longer than asking it, so it is read once
  if (shown !== easing + duration)
    clock.effect!.updateTiming({ easing, duration })
  shown = easing + duration
  clock.currentTime = Math.min(Math.max(time, 0), duration)
  return clock.effect!.getComputedTiming().progress ?? 1
}

const springs = new Map<string, { swing: number; damping: number }>()

/** What kind of spring a linear() curve is, from its highest point. Its time is counted from 0 to 1. */
function nature(easing: string) {
  const known = springs.get(easing)
  if (known) return known
  let top = 0
  let when = 1
  for (let at = 0; at < 1; at += 0.01) {
    const now = progressAt(easing, 1000, at * 1000)
    if (now > top) [top, when] = [now, at]
  }
  const over = Math.log(Math.max(top - 1, 0.0001))
  const damping = -over / Math.hypot(Math.PI, over)
  const spring = {
    swing: Math.PI / (when * Math.sqrt(1 - damping ** 2)),
    damping,
  }
  springs.set(easing, spring)
  return spring
}

/** The same spring, but already moving when it starts. `speed` is in whole ways per duration. */
function moving(easing: string, speed: number) {
  const { swing, damping } = nature(easing)
  const fall = damping * swing
  const turn = swing * Math.sqrt(1 - damping ** 2)
  const at = (time: number) =>
    1 +
    Math.exp(-fall * time) *
      (((speed - fall) / turn) * Math.sin(turn * time) - Math.cos(turn * time))
  const points: number[] = []
  const step = 1 / 40
  let most = 1
  for (let time = 0; time < 2; time += step) {
    const now = at(time)
    points.push(now)
    most = Math.max(most, Math.abs(now - 1))
    if (time >= 1 && Math.abs(now - 1) < 0.006 * most) break
  }
  points[points.length - 1] = 1
  return {
    easing: `linear(${points.map((point) => +point.toFixed(4)).join(",")})`,
    longer: (points.length - 1) * step,
  }
}

const numbers = (value = "") =>
  (value.match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number)

const units = (value = "") => value.replace(/-?[\d.]+(e-?\d+)?/g, "#")

/** "none" has no numbers: it is 1 for a scale and 0 for the rest. */
const filled = (name: string, list: number[], length: number) =>
  Array.from(
    { length },
    (_, index) => list[index] ?? (name === "scale" ? 1 : 0)
  )

/** Every simple way written alike, so "translateX(100%)" and "translate(40px, 0px)" can be compared. */
function inPixels(value: string, element: Element | null) {
  const box = element instanceof HTMLElement ? element : null
  const sizes = [box?.offsetWidth ?? 0, box?.offsetHeight ?? 0]
  const pixels = (length: string, axis: number) =>
    [...length.replace(/- /g, "-").matchAll(/(-?[\d.]+)(%|px)/g)].reduce(
      (sum, [, number, unit]) =>
        sum + Number(number) * (unit === "%" ? sizes[axis] / 100 : 1),
      0
    )
  const matrix = value.match(/^matrix\(1, 0, 0, 1, (.+), (.+)\)$/)
  if (matrix) return `translate(${matrix[1]}px, ${matrix[2]}px)`
  const one = value.match(/^translate([XY])\((.+)\)$/)
  if (one)
    return one[1] === "X"
      ? `translate(${pixels(one[2], 0)}px, 0px)`
      : `translate(0px, ${pixels(one[2], 1)}px)`
  const both = value.match(/^translate\((.+?)(?:, (.+))?\)$/)
  if (both)
    return `translate(${pixels(both[1], 0)}px, ${pixels(both[2] ?? "", 1)}px)`
  // The style of the same name: "100% 0px" or "calc(50% + 4px) 0px"
  const parts = value.match(/calc\([^)]*\)|[^\s]+/g) ?? []
  return /^(calc|-?[\d.]+(px|%))/.test(value) && parts.length < 3
    ? `${pixels(parts[0] ?? "", 0)}px ${pixels(parts[1] ?? "", 1)}px`
    : value
}

function stylesOf(animation: Animation) {
  const { target } = animation.effect as KeyframeEffect
  const frames = (animation.effect as KeyframeEffect).getKeyframes()
  return [frames[0], frames[frames.length - 1]].map((frame) => {
    const styles = { ...frame } as unknown as Record<string, string>
    for (const name of ["translate", "transform"])
      if (styles[name]) styles[name] = inPixels(styles[name], target)
    return styles
  })
}

/** A color or a fade has no weight, so it keeps no speed. */
const moves = (name: string) =>
  !/^(offset|computedOffset|easing|composite|opacity|visibility)$|color$/i.test(
    name
  )

function speedAt(move: Move, time: number): Speed | null {
  const spent = time - move.start
  if (spent <= 0 || spent >= move.duration) return null
  const progress = (at: number) => progressAt(move.easing, move.duration, at)
  const [before, after] = [
    Math.max(spent - 8, 0),
    Math.min(spent + 8, move.duration),
  ]
  const now = progress(spent)
  const rate = (progress(after) - progress(before)) / (after - before)
  const speeds: Speed = {}
  for (const name of Object.keys(move.to)) {
    if (!moves(name)) continue
    const ends = [numbers(move.from[name]), numbers(move.to[name])]
    const length = Math.max(ends[0].length, ends[1].length)
    const [from, to] = ends.map((end) => filled(name, end, length))
    speeds[name] = {
      at: from.map((start, index) => start + (to[index] - start) * now),
      speed: from.map((start, index) => (to[index] - start) * rate),
      units: units(ends[1].length ? move.to[name] : move.from[name]),
    }
  }
  return speeds
}

/**
 * How fast an animation moves right now, or null when it stands still. Ask before you cancel it, and give the
 * answer to `springOn`.
 */
export function speedOf(...animations: (Animation | null | undefined)[]) {
  const speeds = animations.map(speedOfOne).filter((one) => one !== null)
  return speeds.length ? (Object.assign({}, ...speeds) as Speed) : null
}

function speedOfOne(animation: Animation | null | undefined) {
  const timing = animation?.effect?.getTiming()
  if (!animation || !timing || animation.playState !== "running") return null
  const [from, to] = stylesOf(animation)
  return speedAt(
    {
      from,
      to,
      easing: timing.easing ?? "linear",
      duration: Number(timing.duration),
      start: timing.delay ?? 0,
    },
    Number(animation.currentTime)
  )
}

/** Gives a spring its first speed. False when there is none to give. */
function push(
  animation: Animation,
  speeds: Speed | null,
  duration = Number(animation.effect?.getTiming().duration)
) {
  const timing = animation.effect?.getTiming()
  if (!speeds || !timing?.easing?.startsWith("linear(")) return false
  const [from, to] = stylesOf(animation)
  let way = 0
  let own = 0
  for (const name of Object.keys(to)) {
    const last = speeds[name]
    if (!last) continue
    const ends = [numbers(from[name]), numbers(to[name])]
    const length = Math.max(ends[0].length, ends[1].length)
    if (length !== last.at.length) continue
    if (units(ends[1].length ? to[name] : from[name]) !== last.units) continue
    const [start, end] = ends.map((list) => filled(name, list, length))
    start.forEach((place, index) => {
      const distance = end[index] - place
      if (Math.abs(distance) > Math.abs(way))
        [way, own] = [distance, last.speed[index]]
    })
  }
  if (!way) return false
  bend(animation, own / way, duration)
  return true
}

/** The same spring, already moving. `rate` is in whole ways per millisecond. */
function bend(animation: Animation, rate: number, duration: number) {
  const { easing = "linear" } = animation.effect!.getTiming()
  const { easing: bent, longer } = moving(easing, rate * duration)
  animation.effect!.updateTiming({
    easing: bent,
    duration: duration * longer,
  })
}

/**
 * Lets a spring go on with the speed something already had, so what is turned around halfway slows down, turns and
 * comes back. Without this the spring starts from zero, which looks like a small jerk. Does nothing to an easing
 * that is no spring.
 */
export function springOn(animation: Animation, speeds: Speed | null) {
  if (push(animation, speeds)) startNow(animation)
  return animation
}

/** Left alone, the browser would let it stand still for a frame or two first. */
function startNow(animation: Animation) {
  const turned = Number(document.timeline.currentTime)
  requestAnimationFrame((now) => {
    if (animation.playState !== "idle") startAt(animation, turned, now)
  })
}

/** However hard it is thrown, it only goes a little past its place. In pixels per millisecond. */
const MOST = 0.9

/** The speed of a hand as `springAlong` wants it: in whole ways per millisecond. */
export const rateOf = (speed: number, way: number) =>
  way ? (MOST * Math.tanh(speed / MOST)) / way : 0

/**
 * Lets a spring go on from a hand that has let go. `speed` is in pixels per millisecond, `way` is how many pixels it
 * still has to go, both with the same direction as positive.
 */
export function thrown(animation: Animation, speed: number, way: number) {
  const { duration, easing } = animation.effect!.getTiming()
  const rate = rateOf(speed, way)
  if (!rate || !easing?.startsWith("linear(")) return animation
  bend(animation, rate, Number(duration))
  startNow(animation)
  return animation
}

/** How fast a hand moves, in pixels per millisecond. Give it every place, and ask it when the hand lets go. */
export function handSpeed() {
  let last: { place: number; time: number } | null = null
  let speed = 0
  return {
    at(place: number, time = performance.now()) {
      const passed = last ? time - last.time : 0
      if (last && passed <= 0) return
      if (last) speed = speed * 0.4 + ((place - last.place) / passed) * 0.6
      last = { place, time }
    },
    /** Nothing when it stood still before it let go. */
    end: (time = performance.now()) =>
      last && time - last.time <= 80 ? speed : 0,
  }
}

/** After a busy moment of the page it makes up for one frame only, because more would be a jump. */
const startAt = (animation: Animation, turned: number, now: number) =>
  (animation.startTime = Math.max(turned, now - 17))

/** Lets an animation go along with another one: the same spring, from the same moment. */
export function goWith(animation: Animation, leader: Animation) {
  const { duration, easing } = leader.effect!.getTiming()
  animation.effect!.updateTiming({ duration: Number(duration), easing })
  requestAnimationFrame(() => {
    if (leader.startTime !== null && animation.playState !== "idle")
      animation.startTime = leader.startTime
  })
  return animation
}

/** After how many milliseconds a spring is as good as there. */
export function arrivalOf(animation: Animation) {
  const { duration, easing = "linear" } = animation.effect!.getTiming()
  const whole = Number(duration)
  let time = whole
  while (time > 0 && progressAt(easing, whole, time) > 0.965) time -= 8
  return time
}

/**
 * When a transition left the motion it has turned around: its event comes a frame or two later. Null when it was
 * put elsewhere in between, for then it starts there, without a speed.
 */
function turnedAt(last: Move, from: Record<string, string>, now: number) {
  const speeds = speedAt(last, now)
  if (!speeds) return null
  let most = 0
  let ago = 0
  for (const [name, { at, speed }] of Object.entries(speeds)) {
    const places = filled(name, numbers(from[name]), at.length)
    places.forEach((place, index) => {
      if (Math.abs(speed[index]) <= Math.abs(most)) return
      most = speed[index]
      ago = (at[index] - place) / most
    })
  }
  return most && ago > -8 && ago < 60 ? now - Math.max(ago, 0) : null
}

/** What a CSS transition on the spring can move. */
const movable =
  /^(translate|scale|rotate|transform|width|height|left|right|top|bottom|flex-grow|clip-path|margin|padding|grid-template)/

const running = new WeakMap<Element, Map<string, Move & { full: number }>>()

function onRun(event: TransitionEvent) {
  const { target, propertyName, pseudoElement } = event
  if (!movable.test(propertyName) || pseudoElement) return
  if (!(target instanceof Element)) return
  const all = target.getAnimations()
  const own = (animation: Animation) =>
    (animation as CSSTransition).transitionProperty
  const animation = all.find((one) => own(one) === propertyName)
  if (!animation?.effect) return
  const timing = animation.effect.getTiming()
  if (!timing.easing?.startsWith("linear(")) return

  const now = Number(document.timeline.currentTime)
  const moving =
    running.get(target) ?? new Map<string, Move & { full: number }>()
  running.set(target, moving)
  const last = moving.get(propertyName)
  const [from, to] = stylesOf(animation)
  let full = Number(timing.duration)
  const turned = last && !timing.delay ? turnedAt(last, from, now) : null
  if (last && turned !== null) {
    // CSS makes the way back shorter in time, as far as it had come. A spring takes the time it needs
    const name = Object.keys(to).find(moves)
    if (name && to[name] === last.from[name]) full = last.full
    push(animation, speedAt(last, turned), full)
    startAt(animation, turned, now)
    const hide = all.find((one) => own(one) === "visibility")
    const { duration } = animation.effect.getTiming()
    if (hide && Number(hide.effect?.getTiming().duration) < Number(duration))
      hide.effect?.updateTiming({ duration: Number(duration) })
  }
  const after = animation.effect.getTiming()
  const move = {
    from,
    to,
    full,
    easing: after.easing!,
    duration: Number(after.duration),
    start: (turned ?? now) + (timing.delay ?? 0),
  }
  moving.set(propertyName, move)
  animation.ready.then(
    () => {
      if (animation.startTime !== null)
        move.start = Number(animation.startTime) + (timing.delay ?? 0)
    },
    () => {}
  )
}

let users = 0

/**
 * Lets everything that moves with a CSS transition on the spring keep its speed when it is turned around halfway.
 * One for the whole page, however many components ask: `React.useEffect(keepSpeed, [])`.
 */
export function keepSpeed() {
  if (users++ === 0) document.addEventListener("transitionrun", onRun)
  return () => {
    if (--users === 0) document.removeEventListener("transitionrun", onRun)
  }
}
