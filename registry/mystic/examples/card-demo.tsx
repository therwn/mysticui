import { Button } from "@/components/mystic/button"
import { Card, CardActions, CardText } from "@/components/mystic/card"

/** One card with facts and buttons, and two that are links. */
export default function CardDemo() {
  return (
    <div className="grid gap-6">
      <Card title="Team plan" description="Renews on March 12.">
        <CardText>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-mystic-mute">People</dt>
            <dd>8 of 10</dd>
            <dt className="text-mystic-mute">Price</dt>
            <dd>$96 a month</dd>
          </dl>
        </CardText>
        <CardActions>
          <Button variant="secondary">See invoices</Button>
          <Button>Add people</Button>
        </CardActions>
      </Card>

      <div className="grid gap-(--mystic-gap)">
        <Card
          level={3}
          title="Payment method"
          description="Visa ending in 4242."
          render={<a href="/billing/payment" />}
        />
        <Card
          level={3}
          title="Billing address"
          description="Used on every invoice."
          render={<a href="/billing/address" />}
        />
      </div>
    </div>
  )
}
