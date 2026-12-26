/* Finds who is mentioned in a text. MentionField uses it, and a server that has only the text can use it too. */

type Named = { value: string; label: string }

/** Cuts a text at its mentions. The longest name wins, so "Ada Lovelace" is not taken for "Ada". */
export function mentionPieces<Option extends Named>(
  text: string,
  options: readonly Option[],
  trigger = "@"
) {
  const pieces: { text: string; option?: Option }[] = []
  const names = [...options].sort((a, b) => b.label.length - a.label.length)
  let rest = 0
  let from = 0
  while (true) {
    const at = text.indexOf(trigger, from)
    if (at < 0) break
    from = at + trigger.length
    if (/[\p{L}\p{N}]$/u.test(text.slice(0, at))) continue
    const option = names.find(
      ({ label }) =>
        label &&
        text.startsWith(label, from) &&
        !/^[\p{L}\p{N}]/u.test(text.slice(from + label.length))
    )
    if (!option) continue
    if (at > rest) pieces.push({ text: text.slice(rest, at) })
    rest = from + option.label.length
    pieces.push({ text: text.slice(at, rest), option })
    from = rest
  }
  if (rest < text.length || !pieces.length)
    pieces.push({ text: text.slice(rest) })
  return pieces
}

/** The `value` of everyone who is mentioned in a text, each once. Also for a server, which has only the text. */
export function mentionsIn(
  text: string,
  options: readonly Named[],
  trigger = "@"
) {
  const found = mentionPieces(text, options, trigger).flatMap(({ option }) =>
    option ? [option.value] : []
  )
  return [...new Set(found)]
}
