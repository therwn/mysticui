import { FileCard } from "@/components/mystic/file-card"

export default function FileCardDemo() {
  return (
    <div className="grid w-full max-w-sm gap-2">
      <FileCard
        name="Prices for the summer season 2027.pdf"
        size={2413000}
        detail="12 pages"
        href="/prices-2027.pdf"
        download
      />
      <FileCard name="Harbor.webp" size={318000} detail="Yesterday" />
    </div>
  )
}
