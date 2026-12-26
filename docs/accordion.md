# Accordion

Install: `npx shadcn@latest add @mystic/accordion`

Splits long content into titles that open in place. What is below moves along on the same spring.

```tsx
import { Accordion, AccordionItem } from "@/components/mystic/accordion"

<Accordion defaultValue={["cancel"]}>
  <AccordionItem value="cancel" title="Can I cancel at any time?">
    Yes. Everything stays open until the end of the period you paid for.
  </AccordionItem>
</Accordion>
```

Two components. There is no `AccordionTrigger` or `AccordionContent`.

## Props

| Prop | Of | Type | Notes |
|---|---|---|---|
| `defaultValue`, `value` | `Accordion` | `string[]` | The open items. Always a list, also when only one can be open |
| `onValueChange` | `Accordion` | `(value: string[]) => void` | |
| `multiple` | `Accordion` | `boolean` | Several can be open at once. Without it, opening one closes the other. There is no `type` and no `collapsible`: the open one can always be closed |
| `level` | `Accordion` | `2` to `6` | The heading level of the titles, `3` by default. One below the heading above it |
| `value` | `AccordionItem` | `string`, required | |
| `title` | `AccordionItem` | `ReactNode`, required | A question or a name. The whole row opens it |
| `description` | `AccordionItem` | `ReactNode` | A second, quieter line that stays in view |
| `icon` | `AccordionItem` | `ReactNode` | 18px, before the title. On every item or on none |
| `disabled` | `AccordionItem`, `Accordion` | `boolean` | |

## Behavior

- Each item is its own raised surface, with the gap between them built in. Do not put the accordion inside another plate, and do not add dividers.
- The content sets its own padding and quiet text color. For fields inside, add `className="text-mystic-ink"` to a wrapper around them.
- Closed content is not in the way of the keyboard, but the browser's find-in-page finds it and opens the item.
- Closed content stays in the page, so what was typed in it is still there when it opens again.
- Use it for what most people skip: questions, advanced settings. If everybody needs it, show it. If the sections replace each other in one place, use Tabs.

## Examples

```tsx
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
```
