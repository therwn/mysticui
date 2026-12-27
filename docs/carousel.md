# Carousel

Install: `npx shadcn@latest add @mystic/carousel`

Swipeable slides with dots or arrows. They are swiped, dragged, or moved with the dots or two buttons below, and the gaps open a little on the way, as if each one pulled the next one in.

```tsx
import { Carousel } from "@/components/mystic/carousel"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names it for screen readers, such as "Photos of the room" |
| `children` | elements | required | One for each slide. There is no `CarouselItem` and no `CarouselContent` |
| `slideClassName` | `string` | `"basis-full"` | The width of every slide. `"basis-4/5 sm:basis-1/2"` lets the next one look in |
| `controls` | `"dots" \| "arrows"` | `"dots"` | What stands in the middle below the slides. One of them, never both |
| `value`, `defaultValue` | `number` | `0` | Where it stands, counted from 0 |
| `onValueChange` | `(value: number) => void` | | |
| `placeText` | `(place, count) => string` | `"2 of 6"` | Read out, and the name of each dot |
| `previousLabel`, `nextLabel` | `string` | English | For screen readers |
| `className` | `string` | | |

## Behavior

- It never moves by itself: no autoplay, and there is no prop for it. What moves while someone reads is taken away from them.
- It does not go round. At the end the arrow is off, and stays focusable.
- The dots or the arrows stand in the middle below the slides, and never on them. Do not add the other kind beside them, and do not move them to a side.
- Dots say how much there is, arrows are easier to hit: `arrows` where several slides are in view and people compare them, `dots` for everything else.
- There are never more than seven dots to see. With more places the strip moves on, and gets smaller on the side where there are more.
- In a tab that is hidden for a while it keeps its place.
- All slides are as high as the highest one. Give pictures the same `aspect-video`, and `object-cover`.
- A slide that lies across the edge fades out there. Do not lay a gradient over it.
- `value` counts places, not slides. With three slides in view there are two places fewer than slides.
- The arrow keys work on the row itself, when it has the focus. A link in a slide is reached with Tab, and its slide comes into view.
- Whatever is important does not hide on the second slide. For three or four short things a grid is better, for a row of small ones ScrollArea with `orientation="horizontal"`.
- Mark the first picture `loading="eager"` and the others `loading="lazy"`.

## Examples

```tsx
import { Avatar } from "@/components/mystic/avatar"
import { Card, CardText } from "@/components/mystic/card"
import { Carousel } from "@/components/mystic/carousel"

const voices = [
  {
    name: "Mara Lindqvist",
    from: "Stayed four nights",
    text: "The house was exactly as we saw it, and the harbor wakes you up in the best way.",
  },
  {
    name: "Tom Okafor",
    from: "Stayed a week",
    text: "We asked for a cot in the morning, and it was there in the afternoon.",
  },
  {
    name: "June Park",
    from: "Stayed two nights",
    text: "Quiet, warm, and five minutes to the ferry. We come back in autumn.",
  },
  {
    name: "Elias Brandt",
    from: "Stayed three nights",
    text: "A desk with a view. I got more done here than in a month at home.",
  },
]

/** What guests say. The next one looks in from the side, so it is clear that there is more. */
export default function CarouselDemo() {
  return (
    <Carousel
      label="What guests say"
      slideClassName="basis-11/12 sm:basis-3/5"
      className="w-full max-w-2xl"
    >
      {voices.map((voice) => (
        <Card key={voice.name}>
          <CardText className="flex h-full flex-col justify-between gap-6">
            <p className="text-base/6 text-pretty">{voice.text}</p>
            <div className="flex items-center gap-3 pb-2">
              <Avatar name={voice.name} />
              <div>
                <p className="font-medium">{voice.name}</p>
                <p className="text-[0.8125rem]/5 text-mystic-mute">
                  {voice.from}
                </p>
              </div>
            </div>
          </CardText>
        </Card>
      ))}
    </Carousel>
  )
}
```
