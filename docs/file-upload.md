# FileUpload

Install: `npx shadcn@latest add @mystic/file-upload`

Takes files by dropping or choosing them, and shows how each one is doing. The sheets of paper fan out when files come near, and every file flies from where it was let go into its own row.

```tsx
import { FileUpload, type UploadFile } from "@/components/mystic/file-upload"
```

## Two ways to use it

- **Files that are sent with a form.** Pass `name` and leave `files` out. The list is kept here, and the files are in the `FormData` of the form.
- **Files that are uploaded at once.** Pass `files` and `onAdd`. You start the upload and write its progress into `files`. The component does not send anything itself.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `ReactNode` | required | What to do: "Drop your photos, or choose them" |
| `description` | `ReactNode` | | What fits: "PDF or images, up to 10 MB" |
| `accept` | `string` | | As for a native input: `"image/*,.pdf"`. Dropped files are checked too |
| `multiple` | `boolean` | `false` | |
| `maxSize` | `number` | | In bytes, for each file: `10_000_000` |
| `maxFiles` | `number` | | Together with those in the list |
| `files` | `UploadFile[]` | | `{ id, name, size?, progress?, status?, message? }`. `progress` goes from 0 to 100, `null` while nobody can tell. `status` is `"idle"`, `"success"` or `"error"` |
| `onAdd` | `(files: File[]) => void` | | New files that fit. Add them to `files` with an `id` of your own |
| `onValueChange` | `(files: File[]) => void` | | Without `files`: everything that is chosen now |
| `onRemove` | `(id: string) => void` | | Adds the cross to each row. Stop the upload here if it still runs |
| `onRetry` | `(id: string) => void` | | Adds a button to rows with `status: "error"` |
| `rejectText` | `(file, reason) => string` | in English | `reason` is `"type"`, `"size"` or `"count"`. Always pass it in the language of the page |
| `removeLabel`, `retryLabel` | `(name) => string` | `"Remove …"`, `"Try … again"` | For screen readers |
| `locale` | `string` | `lang` of the page | For the sizes |
| `message`, `status` | | | One line below the files, for the whole field. What was left out is said there by itself, in place of your `message`, until the next files come |
| `name`, `required`, `disabled`, `id` | | | |
| `ref` | `Ref<HTMLInputElement>` | | The native input. Focusing it focuses the zone |
| `className` | `string` | | Goes to the whole field |

## Behavior

- `onAdd` only gets files that fit. The others are named in the message below, and the zone shakes.
- For a file that is missing on submit, set `status="error"` and a `message`, as in Input. A form without a file still sends one empty `File`, as every native input does, so check its `size`.
- Without `multiple`, a new file takes the place of the last one. With `files`, replace it yourself.
- The rows are Progress in the shape `"upload"`. Do not put a second Progress beside it.
- A file without `progress` and `status` is only listed, with its size.
- `fetch` cannot tell how much has been sent. Use `XMLHttpRequest` and its `upload.onprogress`, or pass `progress: null`.
- Files let go beside the zone do nothing, so the browser does not leave the page and open them.
- There is no preview of images in it. For one picture of a person, an Avatar and a Button are enough.

## Examples

```tsx
"use client"

import * as React from "react"

import { FileUpload, type UploadFile } from "@/components/mystic/file-upload"

/** Counts up by itself here. Set `progress` from your own upload instead. */
export default function FileUploadDemo() {
  const [files, setFiles] = React.useState<UploadFile[]>([])
  const next = React.useRef(0)
  const running = files.some((file) => file.status === "idle")

  React.useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      setFiles((now) =>
        now.map((file) => {
          if (file.status !== "idle") return file
          const progress = Math.min((file.progress ?? 0) + 12, 100)
          return progress < 100
            ? { ...file, progress }
            : { ...file, progress, status: "success", message: "Uploaded" }
        })
      )
    }, 400)
    return () => clearInterval(timer)
  }, [running])

  return (
    <FileUpload
      className="w-full max-w-md"
      label="Drop your files here, or choose them"
      description="PDF or images, up to 10 MB each"
      accept=".pdf,image/*"
      multiple
      maxSize={10_000_000}
      maxFiles={5}
      files={files}
      onAdd={(added) =>
        setFiles([
          ...files,
          ...added.map(
            (file): UploadFile => ({
              id: String(next.current++),
              name: file.name,
              size: file.size,
              progress: 0,
              status: "idle",
            })
          ),
        ])
      }
      onRemove={(id) => setFiles(files.filter((file) => file.id !== id))}
    />
  )
}
```
