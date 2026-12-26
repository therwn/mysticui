/* Turns a text into the squares of a QR code, after ISO/IEC 18004. QRCode uses this. */

export type QRLevel = "L" | "M" | "Q" | "H"

/* For versions 1 to 40: how many codewords correct each block, and how many blocks there are */
const EACH: Record<QRLevel, number[]> = {
  L: [
    7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28,
    28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30,
  ],
  M: [
    10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26,
    26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
    28, 28,
  ],
  Q: [
    13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26,
    30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30,
  ],
  H: [
    17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26,
    28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30,
  ],
}
const BLOCKS: Record<QRLevel, number[]> = {
  L: [
    1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12,
    12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  M: [
    1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17,
    18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23,
    25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25,
    34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
}
const LEVEL_BITS: Record<QRLevel, number> = { L: 1, M: 0, Q: 3, H: 2 }

/** The bits that are left for data and correction in a version. */
function roomIn(version: number) {
  let bits = (16 * version + 128) * version + 64
  if (version >= 2) {
    const marks = Math.floor(version / 7) + 2
    bits -= (25 * marks - 10) * marks - 55
    if (version >= 7) bits -= 36
  }
  return bits
}

const wordsIn = (version: number, level: QRLevel) =>
  Math.floor(roomIn(version) / 8) -
  EACH[level][version - 1] * BLOCKS[level][version - 1]

/** Multiplies in the field of 256 numbers that the correction counts in. */
function times(a: number, b: number) {
  let result = 0
  for (let bit = 7; bit >= 0; bit--) {
    result = (result << 1) ^ ((result >>> 7) * 0x11d)
    result ^= ((b >>> bit) & 1) * a
  }
  return result
}

function correctionOf(data: readonly number[], degree: number) {
  const divisor = new Array<number>(degree).fill(0)
  divisor[degree - 1] = 1
  let root = 1
  for (let step = 0; step < degree; step++) {
    for (let at = 0; at < degree; at++) {
      divisor[at] = times(divisor[at], root)
      if (at + 1 < degree) divisor[at] ^= divisor[at + 1]
    }
    root = times(root, 2)
  }
  const rest = new Array<number>(degree).fill(0)
  for (const word of data) {
    const factor = word ^ rest.shift()!
    rest.push(0)
    divisor.forEach((one, at) => (rest[at] ^= times(one, factor)))
  }
  return rest
}

const masks = [
  (x: number, y: number) => (x + y) % 2,
  (_: number, y: number) => y % 2,
  (x: number) => x % 3,
  (x: number, y: number) => (x + y) % 3,
  (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
  (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3),
  (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2,
  (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2,
]

/**
 * Rows of squares, true for a dark one. Null when the text is too long for any code: about 2,900 signs with the
 * lowest level, and 1,200 with the highest.
 */
export function qrOf(text: string, level: QRLevel = "M"): boolean[][] | null {
  const bytes = [...new TextEncoder().encode(text)]
  let version = 1
  const lengthBits = () => (version < 10 ? 8 : 16)
  while (4 + lengthBits() + bytes.length * 8 > wordsIn(version, level) * 8)
    if (++version > 40) return null

  // The data: what kind it is, how long it is, the bytes, and then filling
  const bits: number[] = []
  const put = (value: number, length: number) => {
    for (let bit = length - 1; bit >= 0; bit--) bits.push((value >>> bit) & 1)
  }
  const room = wordsIn(version, level) * 8
  put(4, 4)
  put(bytes.length, lengthBits())
  bytes.forEach((byte) => put(byte, 8))
  put(0, Math.min(4, room - bits.length))
  put(0, (8 - (bits.length % 8)) % 8)
  for (let filling = 0xec; bits.length < room; filling ^= 0xec ^ 0x11)
    put(filling, 8)
  const words: number[] = []
  for (let at = 0; at < bits.length; at += 8)
    words.push(parseInt(bits.slice(at, at + 8).join(""), 2))

  // In blocks, each with its own correction, and woven into each other
  const many = BLOCKS[level][version - 1]
  const each = EACH[level][version - 1]
  const all = Math.floor(roomIn(version) / 8)
  const short = many - (all % many)
  const length = Math.floor(all / many)
  const blocks: { data: number[]; correction: number[] }[] = []
  for (let index = 0, at = 0; index < many; index++) {
    const size = length - each + (index < short ? 0 : 1)
    const data = words.slice(at, (at += size))
    blocks.push({ data, correction: correctionOf(data, each) })
  }
  const stream: number[] = []
  for (let at = 0; at <= length - each; at++)
    for (const { data } of blocks) if (at < data.length) stream.push(data[at])
  for (let at = 0; at < each; at++)
    for (const { correction } of blocks) stream.push(correction[at])

  const size = version * 4 + 17
  const dark = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )
  const fixed = dark.map((row) => [...row])
  const set = (x: number, y: number, on: boolean) => {
    dark[y][x] = on
    fixed[y][x] = true
  }

  // What every code has: two dotted lines, three large corners and some small ones
  for (let at = 0; at < size; at++) {
    set(6, at, at % 2 === 0)
    set(at, 6, at % 2 === 0)
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx
        const y = cy + dy
        const far = Math.max(Math.abs(dx), Math.abs(dy))
        if (x >= 0 && x < size && y >= 0 && y < size)
          set(x, y, far !== 2 && far !== 4)
      }
  const spots: number[] = []
  if (version > 1) {
    const marks = Math.floor(version / 7) + 2
    const step = Math.floor((version * 8 + marks * 3 + 5) / (marks * 4 - 4)) * 2
    for (let at = size - 7; spots.length < marks - 1; at -= step)
      spots.unshift(at)
    spots.unshift(6)
  }
  const end = spots.length - 1
  spots.forEach((cx, i) =>
    spots.forEach((cy, j) => {
      if ((!i && !j) || (!i && j === end) || (i === end && !j)) return
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++)
          set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    })
  )

  const writeFormat = (mask: number) => {
    const data = (LEVEL_BITS[level] << 3) | mask
    let rest = data
    for (let step = 0; step < 10; step++)
      rest = (rest << 1) ^ ((rest >>> 9) * 0x537)
    const format = ((data << 10) | rest) ^ 0x5412
    const bit = (at: number) => ((format >>> at) & 1) === 1
    for (let at = 0; at <= 5; at++) set(8, at, bit(at))
    set(8, 7, bit(6))
    set(8, 8, bit(7))
    set(7, 8, bit(8))
    for (let at = 9; at < 15; at++) set(14 - at, 8, bit(at))
    for (let at = 0; at < 8; at++) set(size - 1 - at, 8, bit(at))
    for (let at = 8; at < 15; at++) set(8, size - 15 + at, bit(at))
    set(8, size - 8, true)
  }
  writeFormat(0)
  if (version >= 7) {
    let rest = version
    for (let step = 0; step < 12; step++)
      rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25)
    const value = (version << 12) | rest
    for (let at = 0; at < 18; at++) {
      const on = ((value >>> at) & 1) === 1
      const a = size - 11 + (at % 3)
      const b = Math.floor(at / 3)
      set(a, b, on)
      set(b, a, on)
    }
  }

  // The data goes up and down in pairs of columns, from the right
  let at = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let step = 0; step < size; step++)
      for (let side = 0; side < 2; side++) {
        const x = right - side
        const y = ((right + 1) & 2) === 0 ? size - 1 - step : step
        if (fixed[y][x] || at >= stream.length * 8) continue
        dark[y][x] = ((stream[at >>> 3] >>> (7 - (at & 7))) & 1) === 1
        at++
      }
  }

  // Of eight patterns laid over it, the one that a camera reads best
  const flip = (mask: number) => {
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (!fixed[y][x] && masks[mask](x, y) === 0) dark[y][x] = !dark[y][x]
  }
  let best = 0
  let least = Infinity
  for (let mask = 0; mask < 8; mask++) {
    flip(mask)
    writeFormat(mask)
    const cost = costOf(dark)
    if (cost < least) {
      least = cost
      best = mask
    }
    flip(mask)
  }
  flip(best)
  writeFormat(best)
  return dark
}

/** Long lines, blocks, anything like a corner and too much of one color are hard to read. */
function costOf(dark: boolean[][]) {
  const size = dark.length
  let cost = 0
  let sum = 0
  for (const turned of [false, true])
    for (let a = 0; a < size; a++) {
      let run = 0
      let last: boolean | undefined
      let trail = 0
      for (let b = 0; b < size; b++) {
        const on = turned ? dark[b][a] : dark[a][b]
        run = on === last ? run + 1 : 1
        last = on
        if (run === 5) cost += 3
        else if (run > 5) cost++
        trail = ((trail << 1) | (on ? 1 : 0)) & 0x7ff
        // 1:1:3:1:1 with four light ones beside it
        if (b >= 10 && (trail === 0x05d || trail === 0x5d0)) cost += 40
        if (!turned && on) sum++
        if (
          !turned &&
          a &&
          b &&
          on === dark[a - 1][b] &&
          on === dark[a][b - 1] &&
          on === dark[a - 1][b - 1]
        )
          cost += 3
      }
    }
  return cost + Math.floor(Math.abs((sum / size / size) * 100 - 50) / 5) * 10
}
