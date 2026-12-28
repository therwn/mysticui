# Prompt

Install: `npx shadcn@latest add @mystic/prompt`

Chat input with attachments and a stop button. It grows with the question, takes files, and its send button turns into one that stops the answer.

```tsx
import { Prompt } from "@/components/mystic/prompt"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Its name for screen readers. It is not shown |
| `placeholder` | `string` | `"Ask anything"` | |
| `onSend` | `(text: string, files: File[]) => void \| boolean` | required | The text without the space around it. The field is empty afterwards. Return `false` to keep everything |
| `busy` | `boolean` | `false` | An answer is on its way. The next question can be typed, but not sent |
| `onStop` | `() => void` | | While busy, the send button calls it, and so does Escape. Without it the button only waits |
| `queue` | `boolean` | `false` | Can be sent while busy too. With something in the field the button sends, with nothing in it it stops |
| `value`, `onValueChange` | `string`, `(value: string) => void` | | To hold the text yourself. Or `defaultValue` |
| `attach` | `boolean` | `false` | A button for files. They can also be dropped and pasted |
| `add` | `ReactNode` | | Rows of a Menu. The button for files turns into a plus that opens them, and files are the first row |
| `dictate` | `Dictate` | | A microphone beside the send button. `browserDictation()` from `@/lib/mystic-dictation`, or a function of your own |
| `below` | `ReactNode` | | One row under the field, such as the folder, the branch and the model |
| `accept` | `string` | | As for a native input: `"image/*,.pdf"` |
| `maxSize`, `maxFiles` | `number` | | Bytes for each file, and how many |
| `files`, `onFilesChange` | `File[]`, `(files: File[]) => void` | | To hold the files yourself |
| `children` | `ReactNode` | | At the start of the lower row. Buttons with `size="sm" variant="ghost"` |
| `end` | `ReactNode` | | Beside the send button, such as a Menu that picks the model |
| `rows`, `maxRows` | `number` | `1`, `8` | How high it starts, and up to where it grows before it scrolls |
| `status` | `"idle" \| "error"` | `"idle"` | |
| `message` | `ReactNode` | | One line below. Makes its own room |
| `disabled`, `autoFocus`, `id`, `ref`, `className` | | | `ref` is the textarea |
| `sendLabel`, `stopLabel`, `attachLabel`, `addLabel`, `dictateLabel` | `string` | `"Send"`, `"Stop"`, `"Add files"`, `"Add"`, `"Dictate"` | Names of the buttons |
| `removeLabel` | `(name: string) => string` | `"Remove …"` | |
| `rejectText` | `(file: File, reason: "type" \| "size" \| "count") => string` | in English | Why a file was left out |
| `locale` | `string` | the page's | For the sizes of the files |

## Behavior

- It draws no conversation and talks to no model. With the AI SDK: `onSend={(text) => sendMessage({ text })}`, `busy={status === "submitted" || status === "streaming"}` and `onStop={stop}`.
- A text that you put in with `value`, such as an idea that was picked, comes in from its start to its end by itself. Words that you add to the end, as with dictation, simply stand there.
- With files, `text` can be empty: files alone can be sent too. If your model needs a question, return `false` and say so with `status="error"` and `message`.
- `onSend` does not wait for a promise. Set `busy` at once. If sending fails later, put the text back with `value` and say so with `status="error"` and `message`.
- With `queue`, put what comes while busy into a MessageQueue above it. Without it, people can type the next question but have to wait before they send it.
- Enter sends, Shift and Enter makes a new line. On a phone, Enter makes a new line and the button sends. Words that are still being composed, in Japanese for example, are not sent. Do not add key handlers for any of this.
- It is a form of its own. Do not put it inside another `<form>`, and do not add a second send button.
- The `File`s come as they are. Upload them yourself. If each needs a progress of its own, use FileUpload.
- A switch in the lower row, such as searching the web, is a small ghost Button with `aria-pressed` and `className="aria-pressed:bg-(--mystic-picked)"`. Two or three buttons at most: the row has to fit a phone.
- Under a conversation it stays at the bottom of the window: `sticky bottom-4`, as wide as the text above it, usually `max-w-2xl`.
- More than two things to add go behind the plus, with `add`: files, commands, connected apps with `<MenuCheckboxItem mark="switch">`. Do not put a second plus into the row.
- `dictate` is `(hear, end) => stop`. `hear` gets everything that was understood so far, not only the last word. What is said comes after what was typed, and is not sent by itself.
- `browserDictation()` uses the browser: Chrome sends the sound to Google, Safari to Apple, Firefox cannot do it. Write that into your privacy policy, or send the sound to your own server.
- It hears one language, that of the browser, also on a page in another one. Give it the one your user has chosen, if you know it: `browserDictation("tr-TR")`. In any other language it writes wrong words.
- For a comment or a message in a form, use Textarea.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { GlobeIcon } from "@/components/mystic/icons"
import { Prompt } from "@/components/mystic/prompt"

/** The timer stands for the answer. With the AI SDK, busy comes from its status and onStop is its stop. */
export default function PromptDemo() {
  const [busy, setBusy] = React.useState(false)
  const [web, setWeb] = React.useState(false)
  const answer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(answer.current), [])

  return (
    <Prompt
      className="w-full max-w-xl"
      label="Ask about this project"
      placeholder="Ask about this project"
      attach
      accept="image/*,.pdf"
      maxFiles={4}
      busy={busy}
      onSend={() => {
        setBusy(true)
        answer.current = window.setTimeout(() => setBusy(false), 4000)
      }}
      onStop={() => {
        window.clearTimeout(answer.current)
        setBusy(false)
      }}
    >
      <Button
        size="sm"
        variant="ghost"
        aria-pressed={web}
        icon={<GlobeIcon />}
        className="aria-pressed:bg-(--mystic-picked)"
        onClick={() => setWeb(!web)}
      >
        Web
      </Button>
    </Prompt>
  )
}
```
