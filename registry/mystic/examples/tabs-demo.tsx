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
