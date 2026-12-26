import { Input } from "@/components/mystic/input"

export default function InputDemo() {
  return (
    <div className="grid w-full max-w-md gap-(--mystic-gap)">
      <Input label="Full name" name="name" autoComplete="name" />
      <Input
        label="Work email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="name@company.com"
        message="The invite goes to this address."
      />
    </div>
  )
}
