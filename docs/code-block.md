# CodeBlock

Install: `npx shadcn@latest add @mystic/code-block`

Code in color, with a button that copies it. When the code changes, the lines that stay move to their new place, and only the new ones appear.

```tsx
import { CodeBlock } from "@/components/mystic/code-block"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `code` | `string` | | Empty lines around it are left out, so a template literal can begin on a line of its own |
| `language` | `string` | | `tsx`, `ts`, `jsx`, `js`, `json`, `css`, `html`, `bash`, `powershell`, `python`, `sql`, `yaml` and their other names. Any other stays in one color |
| `title` | `ReactNode` | | Above the code, usually the path of the file |
| `files` | `{ name, code, language? }[]` | | Several of them with a tab for each, instead of `code` |
| `file`, `defaultFile`, `onFileChange` | `string`, `string`, `(name) => void` | the first one | Which tab is open |
| `lineNumbers` | `boolean` | `false` | They are not copied |
| `marked` | `number \| [from, to]` | | The lines it is about, counted from 1. The others step back |
| `fold` | `number` | | Shows this many lines, with a button for the rest |
| `moreLabel`, `lessLabel` | `(lines) => string`, `string` | `"Show all 40 lines"`, `"Show less"` | |
| `copyable`, `copyLabel`, `copiedLabel` | `boolean`, `string`, `string` | `true`, `"Copy code"`, `"Copied"` | |
| `className` and the rest of a `<div>` | | | |

| Export | Notes |
|---|---|
| `CodeColors` | Only the colors, for a `<pre>` of your own or `renderCode` of an Answer: `<CodeColors code={code} language="ts" />` |

## Behavior

- Do not add Shiki, Prism or highlight.js. It reads the code itself, without loading anything, and also while the code is still being written.
- To walk through code, keep one CodeBlock and change `code` or `marked`. Do not mount a new one for every step: the lines could not move.
- For the same command with npm, pnpm and bun, use `files` with the tool as the `name`.
- Long lines scroll sideways and never wrap. Code runs from left to right on every page.
- It only shows code. To edit code, use an editor.
- One short name inside a sentence is a plain `<code>`, not a CodeBlock.
- The colors are the tokens `--mystic-code-word`, `-name`, `-prop` and `-text`.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { CodeBlock } from "@/components/mystic/code-block"

const steps = [
  {
    label: "Next: wait for it",
    code: `
export function Save() {
  return <Button onClick={save}>Save</Button>
}`,
  },
  {
    label: "Start again",
    code: `
export function Save() {
  const [status, setStatus] = useState("idle")

  return (
    <Button status={status} onClick={save}>Save</Button>
  )
}`,
    marked: 2,
  },
]

/** Walks through code. It is one CodeBlock all along, so the lines can move to their new place. */
export default function CodeBlockDemo() {
  const [step, setStep] = React.useState(0)
  const { label, ...shown } = steps[step]

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-(--mystic-gap)">
      <CodeBlock
        title="save.tsx"
        language="tsx"
        lineNumbers
        className="w-full"
        {...shown}
      />
      <Button
        size="sm"
        variant="secondary"
        onClick={() => setStep((step + 1) % steps.length)}
      >
        {label}
      </Button>
    </div>
  )
}
```
