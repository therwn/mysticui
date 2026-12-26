/*
 * The way a bar moves. Values come in steps, but the work behind them does not. So the end of the bar
 * does not hop from step to step: it learns how often a value comes, and keeps its speed until the
 * next one. When no more come, it runs out softly at the last one, and never past it.
 */

export type Part = { at: number; speed: number }

/** One moment closer to the goal. Exact for any length of time, so every screen shows the same. */
export function follow(part: Part, goal: number, rate: number, time: number) {
  const away = part.at - goal
  const push = (part.speed + rate * away) * time
  const left = Math.exp(-rate * time)
  part.at = goal + (away + push) * left
  part.speed = (part.speed - rate * push) * left
}

const between = (low: number, value: number, high: number) =>
  Math.min(Math.max(value, low), high)

/** Fast enough for the end, for a new start, and for everything else that is not on its way. */
const BRISK = 11

/** The piece that runs while nobody knows how long it takes, at its shortest. It starts out like this. */
export const PIECE = 0.16

export type Glide = {
  /** Where the bar starts and ends, from 0 to 1. */
  from: number
  to: number
  /** A turn that goes on as long as the bar moves and always comes to rest after a whole one. */
  turn: number
}

export function createGlide(
  element: Element,
  paint: (glide: Glide) => void,
  still: boolean
) {
  const start: Part = { at: 0, speed: 0 }
  const end: Part = { at: 0, speed: 0 }
  const turn: Part = { at: 0, speed: 0 }
  let share: number | null = 0
  let rate = BRISK
  /** The time between two values, in seconds, and when the last one came. */
  let pace = 0.4
  let came = 0
  let fresh = true
  /** For how long it has been on its way to the last one. */
  let waited = 0
  let rest: number | null = 0
  let clock = 0
  let begun = false
  let seen = false
  let frame = 0
  let before = 0

  function show() {
    paint({ from: start.at, to: end.at, turn: turn.at % 1 })
  }

  function advance(time: number) {
    if (share === null) {
      // Nobody knows how long: a piece goes to the end and back, longer on the way than at the ends
      clock += time
      const way = (1 - Math.cos((clock * 2 * Math.PI) / 2.6)) / 2
      const length = PIECE + 0.2 * Math.sin((clock * 2 * Math.PI) / 2.6) ** 2
      follow(start, way * (1 - length), 16, time)
      follow(end, way * (1 - length) + length, 16, time)
      return
    }
    clock = 0
    waited += time
    // The next value is late, so there may be none: then it catches up instead of creeping
    if (waited > pace * 1.3 && rate < 7) rate += 7 * time
    follow(start, 0, BRISK, time)
    follow(end, share, rate, time)
    if (end.speed > 0.012) {
      const wanted = Math.min(0.7 + end.speed * 3, 1.6)
      turn.speed += (wanted - turn.speed) * (1 - Math.exp(-7 * time))
      turn.at += turn.speed * time
      rest = null
    } else {
      rest ??= Math.ceil(turn.at + turn.speed * 0.12 - 0.001)
      const away = rest - turn.at
      follow(turn, rest, Math.max(8, away > 0 ? turn.speed / away : 0), time)
    }
  }

  const calm = () =>
    share !== null &&
    rest !== null &&
    Math.abs(end.at - share) < 0.0004 &&
    Math.abs(end.speed) < 0.002 &&
    start.at < 0.0004 &&
    Math.abs(turn.at - rest) < 0.004

  function settle() {
    start.at = start.speed = end.speed = turn.at = turn.speed = rest = 0
    end.at = share ?? 1
    show()
  }

  function run(now: number) {
    advance(Math.min(Math.max(now - before, 0) / 1000, 0.05))
    before = now
    if (calm()) {
      settle()
      frame = 0
    } else {
      show()
      frame = seen ? requestAnimationFrame(run) : 0
    }
  }

  function wake() {
    if (frame || still || !seen || calm()) return
    before = performance.now()
    frame = requestAnimationFrame(run)
  }

  // Out of view it sleeps, and goes on from there
  const watcher = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting
    wake()
  })
  watcher.observe(element)

  return {
    to(next: number | null, finished: boolean) {
      const last = share
      const now = performance.now()
      share = next
      if (still || (!begun && next !== null)) {
        begun = true
        came = now
        return settle()
      }
      if (next === null) {
        if (!begun) end.at = PIECE
        begun = true
        return wake()
      }
      begun = true
      const gap = (now - came) / 1000
      if (last === null || next < last) {
        pace = 0.4
        fresh = true
      } else if (next > last) {
        // Before the first step it may have stood there for hours, which says nothing about the pace
        if (!fresh || gap < 1) pace += (Math.min(gap, 1.2) - pace) * 0.5
        fresh = false
      }
      came = now
      waited = 0
      rate =
        finished || next < end.at ? BRISK : 2 / between(0.22, pace * 1.6, 1)
      // So fast already that it would run past the goal: then it slows down sooner
      if (next > end.at) rate = Math.max(rate, end.speed / (next - end.at))
      wake()
    },
    stop() {
      watcher.disconnect()
      cancelAnimationFrame(frame)
      frame = 0
    },
  }
}
