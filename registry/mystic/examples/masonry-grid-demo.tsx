import { Image } from "@/components/mystic/image"
import { MasonryGrid } from "@/components/mystic/masonry-grid"

const pictures = [
  { name: "dawn", width: 720, height: 960 },
  { name: "fjord", width: 960, height: 640 },
  { name: "mist", width: 720, height: 720 },
  { name: "dusk", width: 960, height: 560 },
]

export default function MasonryGridDemo() {
  return (
    <MasonryGrid label="Pictures" minWidth={160} className="max-w-xl">
      {pictures.map(({ name, width, height }) => (
        <Image
          key={name}
          src={`https://mysticui.com/pictures/${name}.webp`}
          alt={name}
          width={width}
          height={height}
        />
      ))}
    </MasonryGrid>
  )
}
