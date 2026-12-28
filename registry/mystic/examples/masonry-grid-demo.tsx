import { Image } from "@/components/mystic/image"
import { MasonryGrid } from "@/components/mystic/masonry-grid"

const pictures = [
  { name: "dawn", width: 900, height: 1200 },
  { name: "fjord", width: 1200, height: 800 },
  { name: "mist", width: 900, height: 900 },
  { name: "dusk", width: 1200, height: 700 },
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
