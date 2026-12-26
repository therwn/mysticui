"use client"

import { JsonView } from "@/components/mystic/json-view"

const order = {
  id: "ord_20418",
  paid: true,
  total: 281.4,
  coupon: null,
  customer: { name: "Mara Lindqvist", city: "Gothenburg" },
  nights: ["2027-06-12", "2027-06-13"],
}

export default function JsonViewDemo() {
  return (
    <JsonView
      label="Order"
      value={order}
      className="mystic-well max-w-md rounded-(--mystic-radius-control) p-3"
    />
  )
}
