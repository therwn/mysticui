/*
 * Reads code well enough to color it, in the languages a guide usually has. It never loads anything, so it runs
 * on a server, in the browser and on code that is still being written. CodeBlock draws with it.
 */

type CodeKind =
  | "note"
  | "text"
  | "pattern"
  | "words"
  | "tag"
  | "prop"
  | "word"
  | "number"
  | "sign"

type CodePiece = { text: string; kind?: CodeKind }

type Grammar = Partial<Record<CodeKind, RegExp>>

const number = /(?<![\w-])\d[\d_.]*\b/
const quoted = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/
const words = (list: string, flags = "") =>
  new RegExp(`\\b(?:${list.split(" ").join("|")})\\b`, flags)

/* The order counts: what comes first wins */
const script: Grammar = {
  note: /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/,
  // A lone ' is mostly an apostrophe between tags, so it has to come after a sign
  text: /"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`|(?<=[(,=:[{!&|?;<>+]\s*|\b(?:from|import|return|case)\s+)'(?:\\.|[^'\\\n])*'/,
  // Not a division
  pattern:
    /(?<=[(,=:[!&|?;]\s*)\/(?![*/>])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\[\n])+\/[dgimsuvy]*/,
  // Words between tags, so that "new" or "for" in a sentence is not taken for code
  words: /(?<=[^=\s]>)[^<>{}=;()]*(?=[<{])/,
  tag: /(?<=<\/?)[A-Za-z][\w.]*/,
  prop: /[A-Za-z_][\w-]*(?==["{])/,
  word: /\b(?:import|export|from|default|function|return|const|let|var|type|interface|extends|implements|class|if|else|for|of|in|while|do|switch|case|break|continue|new|typeof|instanceof|keyof|as|satisfies|async|await|try|catch|finally|throw|null|undefined|true|false|void|this|super|static|readonly|enum|declare|namespace)\b(?!-|\s*[:?]?:)/,
  number,
  sign: /(?:=>|<\/|\/>|[<>{}()[\]=;:,.|&?!+*@%^~-])+/,
}

const json: Grammar = {
  note: script.note,
  prop: /"(?:\\.|[^"\\\n])*"(?=\s*:)/,
  text: /"(?:\\.|[^"\\\n])*"?/,
  word: words("true false null"),
  number: /-?\b\d[\d.eE+-]*\b/,
  sign: /[{}[\]:,]+/,
}

const css: Grammar = {
  note: /\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/,
  text: quoted,
  word: /@[\w-]+|!important/,
  prop: /(?<=[{;]\s*|^\s*)--?[\w-]+(?=\s*:)|(?<=[{;]\s*|^\s+)[a-z][\w-]*(?=\s*:[^{]*(?:;|\}|$))/m,
  tag: /(?<=^|[\s,>+~])[.#&]?[A-Za-z][\w-]*(?=[^;{}()]*\{)/m,
  number: /#[\da-f]{3,8}\b|(?<![\w-])-?\d*\.?\d+(?:%|[a-z]+)?/i,
  sign: /[{}()[\]:;,>+~=]+/,
}

const html: Grammar = {
  note: /<!--[\s\S]*?(?:-->|(?![\s\S]))/,
  text: /(?<==)(?:"[^"]*"|'[^']*')/,
  tag: /(?<=<\/?)[A-Za-z][\w:-]*/,
  prop: /(?<=\s)[A-Za-z_:@][\w:.-]*(?==|(?=[^<]*>))(?![^<>]*<)/,
  sign: /<!|<\/|\/>|[<>=]/,
}

const shell: Grammar = {
  note: /(?<=^|\s)#[^\n]*/m,
  text: quoted,
  // The command at the start of a line, or after a pipe
  tag: /(?<=(?:^|[|;]|&&)\s*(?:[A-Z_]+=\S+\s+)*)[\w./-]+(?=\s|$)/m,
  prop: /(?<=\s)--?[A-Za-z][\w-]*|\$\{?\w+\}?/,
  number,
  sign: /[|&;<>=\\]+/,
}

const python: Grammar = {
  note: /#[^\n]*/,
  text: /[frbFRB]{0,2}(?:"""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/,
  tag: /@[\w.]+|(?<=\b(?:def|class)\s+)\w+/,
  prop: /\b\w+(?==[^=\s])/,
  word: words(
    "and as assert async await break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield match case self"
  ),
  number,
  sign: /[{}()[\]=:,.+*/%<>!|&^~-]+/,
}

const sql: Grammar = {
  note: /--[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/,
  text: quoted,
  word: words(
    "select from where and or not null insert into values update set delete create table alter drop index primary key foreign references unique default join left right inner outer full on group by order having limit offset as distinct union all exists in is like between case when then else end asc desc with returning true false",
    "i"
  ),
  number,
  sign: /[(),;.*=<>+]+/,
}

const yaml: Grammar = {
  note: /(?<=^|\s)#[^\n]*/m,
  text: quoted,
  prop: /(?<=^\s*(?:-\s+)?)[\w./$-]+(?=:(?:\s|$))/m,
  word: words("true false null yes no"),
  number,
  sign: /(?<=^\s*)-(?=\s)|[:{}[\],|>]+/m,
}

const known: Record<string, Grammar> = {
  ...of(script, "tsx ts jsx js mjs cjs mts cts typescript javascript"),
  ...of(json, "json jsonc json5"),
  ...of(css, "css scss less"),
  ...of(html, "html xml svg vue svelte"),
  ...of(shell, "bash sh shell zsh console powershell terminal"),
  ...of(python, "python py"),
  ...of(sql, "sql"),
  ...of(yaml, "yaml yml toml"),
}

function of(grammar: Grammar, names: string) {
  return Object.fromEntries(names.split(" ").map((name) => [name, grammar]))
}

const ready = new Map<Grammar, RegExp>()

function tokenOf(grammar: Grammar) {
  let token = ready.get(grammar)
  if (!token) {
    const kinds = Object.entries(grammar)
    const flags = new Set(kinds.flatMap(([, { flags }]) => [...flags]))
    token = new RegExp(
      kinds.map(([kind, { source }]) => `(?<${kind}>${source})`).join("|"),
      ["g", ...flags].join("")
    )
    ready.set(grammar, token)
  }
  return token
}

/** The code cut into pieces that have one color each. Together they are the whole code. */
function piecesOf(code: string, language = ""): CodePiece[] {
  const grammar = Object.hasOwn(known, language.toLowerCase())
    ? known[language.toLowerCase()]
    : undefined
  if (!grammar) return [{ text: code }]
  const pieces: CodePiece[] = []
  let at = 0
  for (const match of code.matchAll(tokenOf(grammar))) {
    const [kind] =
      Object.entries(match.groups ?? {}).find(([, found]) => found) ?? []
    if (!kind || kind === "words") continue
    if (match.index > at) pieces.push({ text: code.slice(at, match.index) })
    pieces.push({ text: match[0], kind: kind as CodeKind })
    at = match.index + match[0].length
  }
  if (at < code.length) pieces.push({ text: code.slice(at) })
  return pieces
}

/** The same, line by line. A note over three lines is a note on each of them. */
function linesOf(code: string, language?: string): CodePiece[][] {
  const lines: CodePiece[][] = [[]]
  for (const { text, kind } of piecesOf(code, language)) {
    text.split("\n").forEach((part, index) => {
      if (index) lines.push([])
      if (part) lines.at(-1)!.push({ text: part, kind })
    })
  }
  return lines
}

export { linesOf, piecesOf, type CodeKind, type CodePiece }
