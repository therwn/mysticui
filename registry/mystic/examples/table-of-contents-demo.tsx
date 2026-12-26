import { TableOfContents } from "@/components/mystic/table-of-contents"

const parts = [
  { id: "why", title: "Why we moved" },
  { id: "plan", title: "The plan" },
  { id: "photos", title: "Photos and films", depth: 1 as const },
  { id: "day", title: "The day itself" },
  { id: "after", title: "What we learned" },
]

/** A long text, and its headings in a column that stays in view. */
export default function TableOfContentsDemo() {
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-6 py-12 lg:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="grid gap-12">
        {parts.map(({ id, title, depth }) => {
          const Heading = depth ? "h3" : "h2"
          return (
            <section key={id} className="grid gap-3">
              <Heading id={id} className="scroll-mt-20 text-xl/7 font-semibold">
                {title}
              </Heading>
              <p className="min-h-80 text-mystic-mute">
                Your text stands here. It is long enough to be scrolled.
              </p>
            </section>
          )
        })}
      </article>
      <TableOfContents
        items={parts}
        className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] self-start lg:flex"
      />
    </div>
  )
}
