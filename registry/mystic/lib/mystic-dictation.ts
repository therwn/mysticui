/* Speech turned into text while it is spoken. Prompt takes anything that has this form. */

/**
 * Starts to listen. `hear` gets everything that was understood since the start, not only the last word. `end` is
 * called when it stops by itself, with a sentence if something went wrong. What it returns stops it.
 */
export type Dictate = (
  hear: (text: string) => void,
  end: (problem?: string) => void
) => () => void

type Heard = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}
type Listener = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: Heard) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}

const english = {
  denied: "The microphone is blocked. Allow it in the settings of the browser.",
  missing: "This browser cannot write down what you say.",
  failed: "It could not hear you. Try again.",
}

/** Edge listens to "en-US", but gives up at "en". The country comes from the browser if it speaks the same language. */
function withRegion(tag: string) {
  try {
    const { language, region } = new Intl.Locale(tag)
    if (region) return tag
    const own = navigator.languages.find((one) =>
      one.startsWith(`${language}-`)
    )
    return own ?? `${language}-${new Intl.Locale(tag).maximize().region}`
  } catch {
    return tag
  }
}

/**
 * Uses what the browser has built in. Chrome sends the sound to Google for it, Safari to Apple, and Firefox cannot do
 * it. For anything private, write a Dictate of your own that sends the sound to your server.
 *
 * It hears one language only, and writes wrong words for any other. Without `language` that is the one of the browser
 * and not of the page: on an English page people still speak their own.
 */
export function browserDictation(
  language?: string,
  texts?: Partial<typeof english>
): Dictate {
  const words = { ...english, ...texts }
  return (hear, end) => {
    const own = window as unknown as Record<
      string,
      (new () => Listener) | undefined
    >
    const Recognition = own.SpeechRecognition ?? own.webkitSpeechRecognition
    if (!Recognition) {
      end(words.missing)
      return () => {}
    }
    const listener = new Recognition()
    let problem: string | undefined
    listener.lang = withRegion(language ?? (navigator.language || "en"))
    listener.continuous = true
    listener.interimResults = true
    listener.onresult = ({ results }) =>
      hear(
        Array.from(results, (result) => result[0].transcript.trim())
          .filter(Boolean)
          .join(" ")
      )
    listener.onerror = ({ error }) => {
      // Nobody has said anything, or it was stopped: that is no mistake
      if (error === "no-speech" || error === "aborted") return
      problem = /not-allowed|service/.test(error) ? words.denied : words.failed
    }
    listener.onend = () => end(problem)
    listener.start()
    return () => {
      listener.onresult = null
      listener.onend = null
      listener.abort()
    }
  }
}
