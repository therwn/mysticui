import { lexer, type Token, type Tokens } from "marked"

/*
 * Markdown as a tree of pieces that counts its words. So an answer can be shown up to any word, and
 * whatever that word lies in, such as a list or a link, is there with it.
 */

type Group =
  | { kind: "paragraph" | "quote" | "item" | "strong" | "em" | "del" }
  | { kind: "heading"; depth: number }
  | { kind: "list"; start: number | null }
  | { kind: "link"; href: string }
  | { kind: "code"; code: string; language: string }
  | { kind: "table"; align: (string | null)[] }
  | { kind: "row" | "cell" }

/** What is shown at once: a word, or something as small as one. */
export type Word =
  | { kind: "word"; text: string }
  | { kind: "snippet"; text: string }
  | { kind: "task"; checked: boolean }
  | { kind: "line" }
  | { kind: "break" }

export type Block = Group & {
  /** What it was made of. The same source is the same piece. */
  raw: string
  words: number
  pieces: Piece[]
}

export type Piece = Word | Block

export const isBlock = (piece: Piece): piece is Block => "pieces" in piece

export const wordsIn = (pieces: Piece[]) =>
  pieces.reduce((sum, piece) => sum + (isBlock(piece) ? piece.words : 1), 0)

const group = (kind: Group, raw: string, pieces: Piece[]): Block => ({
  ...kind,
  raw,
  pieces,
  words: wordsIn(pieces),
})

/* Languages that do not put spaces between their words */
const joined =
  "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}\\p{Script=Lao}\\p{Script=Khmer}\\p{Script=Myanmar}"
const word = new RegExp(
  `\\s*(?:[${joined}]\\p{M}*|[^\\s${joined}]+)\\s*|\\s+`,
  "gu"
)
const unfinishedWord = new RegExp(`[^\\s${joined}]+$`, "u")

export const splitWords = (text: string): Word[] =>
  (text.match(word) ?? []).map((text) => ({ kind: "word", text }))

const signs: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  hellip: "…",
  mdash: "—",
  ndash: "–",
}

/** "&amp;" is an "&" in Markdown too. */
const decode = (text: string) =>
  text.replace(
    /&(?:#(\d{1,7})|#x([\da-f]{1,6})|(\w+));/gi,
    (all, ten, sixteen, name) => {
      const code = ten ? Number(ten) : sixteen ? parseInt(sixteen, 16) : 0
      if (code) return code <= 0x10ffff ? String.fromCodePoint(code) : all
      return signs[name] ?? all
    }
  )

/** Only addresses that lead somewhere. A model can be talked into writing any other kind. */
const safe = (href: string) =>
  /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(href.trim()) ? href.trim() : null

function inline(tokens: Token[] = []): Piece[] {
  return tokens.flatMap((token): Piece[] => {
    switch (token.type) {
      case "strong":
      case "em":
      case "del":
        return [group({ kind: token.type }, token.raw, inline(token.tokens))]
      case "link":
      case "image": {
        // A picture would be loaded from wherever the answer says, together with what the address gives away
        const href = safe(token.href)
        const pieces = token.tokens?.length
          ? inline(token.tokens)
          : splitWords(token.text || token.href)
        return href
          ? [group({ kind: "link", href }, token.raw, pieces)]
          : pieces
      }
      case "codespan":
        return [{ kind: "snippet", text: token.text }]
      case "checkbox":
        return [{ kind: "task", checked: Boolean(token.checked) }]
      case "br":
        return [{ kind: "break" }]
      case "html":
        return /^<br\s*\/?>$/i.test(token.text.trim())
          ? [{ kind: "break" }]
          : splitWords(token.text)
      case "escape":
        return splitWords(token.text)
      default:
        return "tokens" in token && token.tokens
          ? inline(token.tokens)
          : splitWords(decode("text" in token ? String(token.text) : token.raw))
    }
  })
}

function blocks(tokens: Token[] = []): Piece[] {
  return tokens.flatMap((token): Piece[] => {
    const { raw } = token
    switch (token.type) {
      case "space":
      case "def":
        return []
      case "heading":
        return [
          group(
            { kind: "heading", depth: token.depth },
            raw,
            inline(token.tokens)
          ),
        ]
      case "list": {
        const list = token as Tokens.List
        const items = list.items.map((item) =>
          group({ kind: "item" }, item.raw, blocks(item.tokens))
        )
        const start = list.ordered ? Number(list.start) || 1 : null
        return [group({ kind: "list", start }, raw, items)]
      }
      case "blockquote":
        return [group({ kind: "quote" }, raw, blocks(token.tokens))]
      case "code": {
        const language = (token.lang ?? "").split(/\s/)[0]
        return [
          group(
            { kind: "code", code: token.text, language },
            raw,
            splitWords(token.text)
          ),
        ]
      }
      case "table": {
        const table = token as Tokens.Table
        const rows = [table.header, ...table.rows].map((cells) =>
          group(
            { kind: "row" },
            "",
            cells.map((cell) =>
              group({ kind: "cell" }, cell.text, inline(cell.tokens))
            )
          )
        )
        return [group({ kind: "table", align: table.align }, raw, rows)]
      }
      case "hr":
        return [{ kind: "line" }]
      case "html":
        return [
          group({ kind: "paragraph" }, raw, splitWords(token.text.trim())),
        ]
      // The words of a list item stand in a token of their own, without a paragraph around them
      case "text":
      case "paragraph":
        return [
          group({ kind: "paragraph" }, raw, inline(token.tokens ?? [token])),
        ]
      default:
        return inline([token])
    }
  })
}

const written = (piece: Piece) => !isBlock(piece) || piece.words > 0

export const readMarkdown = (text: string) =>
  blocks(lexer(text)).filter(written)

/**
 * Reads an answer, again and again while it is being written. Then it gives only what cannot turn into
 * something else, and does not read the parts again that are complete.
 */
export function createReader() {
  let done = ""
  let before: Piece[] = []

  return (text: string, unfinished: boolean) => {
    if (!unfinished) return readMarkdown(text)
    text = text.replace(/\r\n?/g, "\n")
    if (!text.startsWith(done)) {
      done = ""
      before = []
    }
    const tokens = lexer(certain(text.slice(done.length)))
    // Only the last part can still go on
    let last = tokens.length - 1
    while (last > 0 && tokens[last].type === "space") last--
    const complete = tokens.slice(0, Math.max(last, 0))
    if (complete.length) {
      done += complete.map((token) => token.raw).join("")
      before = [...before, ...blocks(complete).filter(written)]
    }
    return [...before, ...blocks(tokens.slice(complete.length)).filter(written)]
  }
}

/**
 * Half a word may still grow and move to the next line, half a link looks like brackets, and a table
 * changes the width of its columns with every row. So they wait until they are whole. Bold and code that
 * have begun are closed for now.
 */
function certain(text: string) {
  text = text.replace(unfinishedWord, "")
  const lines = text.split("\n")

  let fence = ""
  for (const line of lines) {
    const mark = line.match(
      /^\s*(?:[-*+]\s+|\d+[.)]\s+|>\s*)*(`{3,}|~{3,})/
    )?.[1]
    if (!mark) continue
    if (!fence) fence = mark
    else if (mark[0] === fence[0] && mark.length >= fence.length) fence = ""
  }
  if (fence) return text

  // A table that is still open
  let end = lines.length
  if (!lines[end - 1].trim() && lines[end - 2]?.trim()) end--
  let start = end
  while (start > 0 && /^\s*\|/.test(lines[start - 1])) start--
  if (start < end) lines.length = start

  text = lines.join("\n")
  const from = text.lastIndexOf("\n\n") + 1
  // A sign without anything behind it yet. One "-" below a line would make a title of that line
  return (text.slice(0, from) + closed(text.slice(from))).replace(
    /(^|\n)[\s>]*(?:[-*+=]+(?: \[[ xX]\])?|\d+[.)]?|#{1,6}|>)[ \t]*$/,
    "$1"
  )
}

/** Closes what has begun in the last part, in the order it was opened. */
function closed(text: string) {
  const code = /(`+)(?:(?!`)[\s\S])*?\1(?!`)/g
  // As many signs as before, so every place stays the same
  let bare = text.replace(code, (all) => "x".repeat(all.length))
  const tick = bare.search(/`/)
  if (tick >= 0) {
    const ticks = bare.slice(tick).match(/^`+/)![0]
    return `${text.trimEnd()}${ticks}`
  }

  const link = bare.search(/!?\[(?:[^\]\n]*|[^\]\n]*\]\([^)\n]*)$/)
  if (link >= 0) {
    text = text.slice(0, link)
    bare = bare.slice(0, link)
  }

  const open: { mark: string; at: number }[] = []
  for (const { 0: mark, index } of bare.matchAll(/\\.|\*\*|__|~~|\*|_/g)) {
    if (mark[0] === "\\") continue
    const before = bare[index - 1] ?? " "
    const after = bare[index + mark.length] ?? " "
    const known = open.findIndex((other) => other.mark === mark)
    const inWord = mark[0] === "_" && /\w/.test(before) && /\w/.test(after)
    if (inWord) continue
    if (known >= 0 && /\S/.test(before)) open.length = known
    else if (
      known < 0 &&
      (/\S/.test(after) || index + mark.length === bare.length)
    )
      open.push({ mark, at: index })
  }
  if (!open.length) return text
  // One that was opened just now has nothing to hold
  while (
    open.length &&
    !bare.slice(open.at(-1)!.at + open.at(-1)!.mark.length).trim()
  )
    text = text.slice(0, open.pop()!.at)
  return (
    text.trimEnd() +
    open
      .map(({ mark }) => mark)
      .reverse()
      .join("")
  )
}
