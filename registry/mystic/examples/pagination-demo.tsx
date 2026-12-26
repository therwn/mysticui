"use client"

import * as React from "react"

import { Pagination } from "@/components/mystic/pagination"

export default function PaginationDemo() {
  const [page, setPage] = React.useState(4)

  return (
    <Pagination
      label="Pages of invoices"
      page={page}
      count={24}
      onPageChange={setPage}
    />
  )
}
