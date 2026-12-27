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
