import * as React from "react"

import { litPieces, wordsOf } from "@/lib/mystic-words"

type HighlightProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The whole text. */
  children: string
  /** What was looked for: a text whose words count one by one, or a list of phrases. */
  words: string | readonly string[]
  /** Neutral like everything that is chosen, or in the accent color. */
  tone?: "neutral" | "accent"
}

/** Marks what was looked for. Finds it without its accents and capitals, as the searches of Mystic do. */
function Highlight({
  children,
  words,
  tone = "neutral",
  className,
  ...props
}: HighlightProps) {
  const wanted =
    typeof words === "string"
      ? wordsOf(words)
      : words.map((phrase) => wordsOf(phrase).join(" ")).filter(Boolean)
  return (
    <span data-slot="highlight" className={className} {...props}>
      {wanted.length
        ? litPieces(wanted, children, true).map((piece, index) =>
            piece.lit ? (
              <mark
                // The patch is drawn anew where the words begin somewhere else, and stays where they only get longer
                key={index}
                data-tone={tone}
                className="mystic-lit"
              >
                {piece.text}
              </mark>
            ) : (
              piece.text
            )
          )
        : children}
    </span>
  )
}

export { Highlight, type HighlightProps }
