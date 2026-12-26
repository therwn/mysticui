import { OfflineNotice } from "@/components/mystic/offline-notice"

/** Goes into the root layout, once. */
export default function OfflineNoticeDemo() {
  return (
    <OfflineNotice offlineText="You are offline. You can go on reading." />
  )
}
