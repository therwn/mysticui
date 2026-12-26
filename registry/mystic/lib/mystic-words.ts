/* What is typed is compared without accents and capitals. Combobox and Command share this, and TimePicker reads times with it. */

/** "canakkale" finds "Çanakkale", and "istanbul" finds "İstanbul" in any browser language. */
export function plain(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i")
}

/** The words that were typed. */
export function wordsOf(query: string) {
  return plain(query).split(/\s+/).filter(Boolean)
}

/**
 * How well a label fits what was typed: 0 when one of the words is nowhere, more the earlier a word begins.
 * `more` is searched too, but counts less.
 */
export function fitOf(words: string[], label: string, more = "") {
  const text = plain(label)
  const rest = plain(more)
  let fit = 0
  for (const word of words) {
    const at = text.indexOf(word)
    if (at === 0) fit += 4
    else if (at > 0) fit += /[\p{L}\p{N}]/u.test(text[at - 1]) ? 2 : 3
    else if (rest.includes(word)) fit += 1
    else return 0
  }
  return fit / words.length
}

/** Cuts a label into the pieces that were typed and those that were not. With `all`, wherever they are in it. */
export function litPieces(words: string[], label: string, all = false) {
  const signs = [...label]
  // A sign can become shorter or longer without its accent, so each one remembers where it came from
  const places: number[] = []
  let text = ""
  signs.forEach((sign, index) => {
    for (const piece of plain(sign)) {
      text += piece
      for (let unit = 0; unit < piece.length; unit++) places.push(index)
    }
  })
  const lit = new Set<number>()
  for (const word of words) {
    let at = text.indexOf(word)
    while (word && at >= 0) {
      for (let unit = at; unit < at + word.length; unit++) lit.add(places[unit])
      at = all ? text.indexOf(word, at + word.length) : -1
    }
  }
  const pieces: { text: string; lit: boolean }[] = []
  signs.forEach((sign, index) => {
    const last = pieces.at(-1)
    if (last && last.lit === lit.has(index)) last.text += sign
    else pieces.push({ text: sign, lit: lit.has(index) })
  })
  return pieces
}
