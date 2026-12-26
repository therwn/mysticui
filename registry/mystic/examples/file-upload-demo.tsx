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
