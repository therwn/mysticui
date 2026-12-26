"use client"

import * as React from "react"

import { TagField } from "@/components/mystic/tag-field"

/** Addresses to invite. What is no address yet stays in the field and says so. */
export default function TagFieldDemo() {
  const [emails, setEmails] = React.useState(["ada@example.com"])

  return (
    <TagField
      label="Invite by email"
      name="emails"
      inputMode="email"
      placeholder="name@example.com"
      max={10}
      value={emails}
      onValueChange={setEmails}
      check={(word) =>
        /^\S+@\S+\.\S+$/.test(word)
          ? undefined
          : `“${word}” is not an address yet`
      }
      message={
        emails.length === 1
          ? "One person gets an invitation."
          : `${emails.length} people get an invitation.`
      }
      className="w-full max-w-md"
    />
  )
}
