import { Button } from "@/components/mystic/button"
import { Card, CardActions, CardText } from "@/components/mystic/card"
import { DetailsList } from "@/components/mystic/details-list"

/** One card with facts and buttons, and two that are links. */
export default function CardDemo() {
  return (
    <div className="grid gap-(--mystic-gap-card)">
      <Card title="Team plan" description="Renews on March 12.">
        <CardText>
          <DetailsList
            items={[
              { label: "People", value: "8 of 10" },
              { label: "Price", value: "$96 a month" },
            ]}
          />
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
