import { Accordion, AccordionItem } from "@/components/mystic/accordion"

/** Questions below a price list. Opening one closes the other. */
export default function AccordionDemo() {
  return (
    <section className="grid gap-5">
      <h2 className="text-xl/7 font-semibold tracking-tight">Questions</h2>
      <Accordion defaultValue={["cancel"]}>
        <AccordionItem value="cancel" title="Can I cancel at any time?">
          Yes. Everything stays open until the end of the period you paid for.
        </AccordionItem>
        <AccordionItem value="data" title="What happens to my data then?">
          We keep it for 30 days. You can come back or download it in that time.
        </AccordionItem>
        <AccordionItem value="team" title="Can I add people later?">
          At any time. A new person is charged only for the days that are left.
        </AccordionItem>
      </Accordion>
    </section>
  )
}
