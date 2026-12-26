"use client"

import { VirtualList } from "@/components/mystic/virtual-list"

const customers = Array.from({ length: 10000 }, (_, index) => ({
  id: index + 1,
  name: `Customer ${index + 1}`,
}))

export default function VirtualListDemo() {
  return (
    <VirtualList
      label="Customers"
      items={customers}
      itemKey={(customer) => customer.id}
      rowHeight={44}
      className="h-80 max-w-md"
    >
      {(customer) => (
        <div className="flex h-11 items-center px-(--mystic-pad) text-sm/5">
          {customer.name}
        </div>
      )}
    </VirtualList>
  )
}
