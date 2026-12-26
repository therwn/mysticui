import { Button } from "@/components/mystic/button"
import { Card } from "@/components/mystic/card"
import { Input } from "@/components/mystic/input"
import { Separator } from "@/components/mystic/separator"

/** Two ways into the same account. The gap of the form gives the line its space. */
export default function SeparatorDemo() {
  return (
    <Card title="Sign in" className="w-full max-w-md">
      <form noValidate className="grid gap-(--mystic-gap)">
        <Input label="Email" name="email" type="email" autoComplete="email" />
        <Button type="submit" fullWidth>
          Send a link
        </Button>
        <Separator>or</Separator>
        <Button type="button" variant="secondary" fullWidth>
          Continue with a passkey
        </Button>
      </form>
    </Card>
  )
}
