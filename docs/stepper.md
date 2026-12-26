# Stepper

Install: `npx shadcn@latest add @mystic/stepper`

Shows how far someone is in something that takes a few steps, and holds what belongs to each. One stone goes from step to step and leaves a check behind.

```tsx
import { Stepper, StepperContent } from "@/components/mystic/stepper"
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | required | Names the steps for screen readers. It is not shown |
| `steps` | `{ value, label, description?, status? }[]` | required | `status` is `"loading"` or `"error"` and only shows on the current step |
| `value` | `string` | required | The step that is open. You hold it: there is no `defaultValue` |
| `onValueChange` | `(value) => void` | | Makes the steps that are done pressable, to go back to them. Without it none can be pressed |
| `free` | `boolean` | `false` | Every step can be opened, in any order |
| `complete` | `boolean` | `false` | The last step is done too |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Vertical has the content beside the steps where there is room for it |
| `countText` | `(step: number, count: number) => string` | `"Step 2 of 4"` | Where there is no room for the labels |
| `doneText` | `string` | `"done"` | Read out after the name of a step that is done |
| `children` | `ReactNode` | | One `StepperContent` for each step |
| `className` | `string` | | For the width |

`StepperContent` takes the `value` of its step and everything a `div` takes. It has no padding.

## Behavior

- It has no buttons. Put them below the Stepper: Back at the start, secondary. Continue at the end, primary. Continue checks the current step and then sets the next `value`.
- The button and the step say the same while something is checked: `status="loading"` on both. If it fails, `status: "error"` on the step and the message next to the field, not in the step.
- All contents stay in the page, so nothing typed is lost and a form around the whole Stepper sends everything. A hidden field that is `required` stops the browser from sending without a word, so check with your own code and `noValidate`.
- Going back does not undo anything. The steps after the current one lose their check, but their fields keep what was typed.
- Where it is narrower than 28rem, only the current step has its name shown, with "Step 2 of 4" at the end. It measures itself, not the window.
- Two to five steps in a row, more of them vertical. Labels are one or two words. A `description` is for vertical ones.
- The height eases to the new content. If the focus was in the old one, it moves to the new one.
- For sections in any order that all count the same, use Tabs. For a task that goes on by itself, use Progress. For the way to a page, use Breadcrumb.

## Examples

```tsx
"use client"

import * as React from "react"

import { Button } from "@/components/mystic/button"
import { Input } from "@/components/mystic/input"
import { Stepper, StepperContent } from "@/components/mystic/stepper"

const steps = [
  { value: "team", label: "Team" },
  { value: "address", label: "Address" },
  { value: "invite", label: "Invite" },
] as const

type Step = (typeof steps)[number]["value"]

export default function StepperDemo() {
  const [step, setStep] = React.useState<Step>("team")
  const [complete, setComplete] = React.useState(false)
  const at = steps.findIndex((one) => one.value === step)

  function go(to: Step) {
    setComplete(false)
    setStep(to)
  }

  return (
    <form
      noValidate
      className="grid w-full max-w-xl gap-8"
      onSubmit={(event) => {
        event.preventDefault()
        // Check the fields of this step here, before the next one opens
        if (at < steps.length - 1) setStep(steps[at + 1].value)
        else setComplete(true)
      }}
    >
      <Stepper
        label="New team"
        steps={steps}
        value={step}
        onValueChange={go}
        complete={complete}
      >
        <StepperContent value="team">
          <Input label="Name of the team" name="team" />
        </StepperContent>
        <StepperContent value="address">
          <Input label="Web address" name="address" />
        </StepperContent>
        <StepperContent value="invite">
          <Input label="First member's email" name="email" type="email" />
        </StepperContent>
      </Stepper>
      <div className="flex justify-between gap-(--mystic-gap)">
        <Button
          variant="secondary"
          disabled={at === 0}
          onClick={() => go(steps[at - 1].value)}
        >
          Back
        </Button>
        <Button type="submit" disabled={complete}>
          {at < steps.length - 1 ? "Continue" : "Create team"}
        </Button>
      </div>
    </form>
  )
}
```
