import { Image } from "@/components/mystic/image"

export default function ImageDemo() {
  return (
    <Image
      src="https://mysticui.com/pictures/fjord.webp"
      alt="A lake between dark hills"
      width={960}
      height={640}
      caption="The lake behind the harbor"
      className="max-w-md"
    />
  )
}
