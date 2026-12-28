import { Image } from "@/components/mystic/image"

export default function ImageDemo() {
  return (
    <Image
      src="https://mysticui.com/pictures/fjord.webp"
      alt="A fjord between steep mountains"
      width={1200}
      height={800}
      caption="The fjord behind the harbor"
      className="max-w-md"
    />
  )
}
