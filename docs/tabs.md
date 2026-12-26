# Tabs

Install: `npx shadcn@latest add @mystic/tabs`

Switches between sections that share one place. The chosen tab slides, the content comes from the side of its tab, and the height goes along. The same four parts as in shadcn/ui.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/mystic/tabs"
```

## Parts

| Part | Props | Notes |
|---|---|---|
| `Tabs` | `defaultValue` or `value`, `onValueChange(value: string)`, `className` | Holds the row and the contents. Always give a value |
| `TabsList` | `fullWidth`, `aria-label`, `className` | The row. `className` goes to its surface. Says what the tabs are about: `aria-label="Settings"` |
| `TabsTrigger` | `value`, `disabled`, `className` | One tab. Takes text, or an icon and text |
| `TabsContent` | `value`, `keepMounted`, `className` | What belongs to the tab with the same `value` |

## Behavior

- `TabsList` and every `TabsContent` are direct children of `Tabs`. In a wrapper of your own, the contents no longer cross and the height jumps.
- `Tabs` keeps 20px between the row and the content. Inside a content the layout is yours: `className="grid gap-(--mystic-gap)"` for fields.
- The row is 40px high and as wide as its tabs. If they do not fit, it scrolls sideways, brings the chosen one to the middle, and its tabs dissolve at the side where the row goes on. Do not add a fade, arrows or a scrollbar of your own. `fullWidth` shares the width evenly: for two or three short tabs in a narrow card or on a phone.
- The content of a closed tab is removed, along with what was typed there and the state of every component inside it. Give that `TabsContent` `keepMounted` to keep it, or hold the state above `Tabs`. With `keepMounted` the motion is the same, a closed tab cannot be focused or read, and its fields are still sent with a form around it.
- The arrow keys move and open at the same time. Tab goes on to the content.
- Horizontal only.
- Tabs show different things in one place. To pick a value, use RadioGroup. To go to another page, use links.

## Examples

```tsx
import { Input } from "@/components/mystic/input"
import { Switch } from "@/components/mystic/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/mystic/tabs"
import { Textarea } from "@/components/mystic/textarea"

export default function TabsDemo() {
  return (
    <Tabs defaultValue="profile" className="w-full max-w-md">
      <TabsList aria-label="Settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="notifications">Notifications</TabsTrigger>
      </TabsList>
      {/* keepMounted: what is typed here is still there after a look at the other tab */}
      <TabsContent
        value="profile"
        keepMounted
        className="grid gap-(--mystic-gap)"
      >
        <Input label="Name" />
        <Textarea label="About you" />
      </TabsContent>
      <TabsContent value="notifications">
        <Switch label="Email" defaultChecked />
        <Switch label="Text messages" />
      </TabsContent>
    </Tabs>
  )
}
```
