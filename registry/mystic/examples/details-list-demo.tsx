import { Badge } from "@/components/mystic/badge"
import { Card, CardText } from "@/components/mystic/card"
import { DetailsList } from "@/components/mystic/details-list"

export default function DetailsListDemo() {
  return (
    <Card title="Order" className="w-full max-w-md">
      <CardText>
        <DetailsList
          items={[
            { label: "Number", value: "HB-20418", copy: "HB-20418" },
            {
              label: "Status",
              value: <Badge tone="success">On its way</Badge>,
            },
            { label: "Customer", value: "Mara Lindqvist" },
            { label: "Note" },
          ]}
        />
      </CardText>
    </Card>
  )
}
