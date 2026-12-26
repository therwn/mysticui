import { Badge } from "@/components/mystic/badge"
import { Banner } from "@/components/mystic/banner"
import { buttonVariants } from "@/components/mystic/button-variants"

/** Goes first in the root layout. Whoever closes it does not see it again. */
export default function BannerDemo() {
  return (
    <Banner
      remember="spring-release"
      icon={<Badge tone="accent">New</Badge>}
      action={
        <a
          href="/changelog"
          data-tone="ghost"
          data-pressable
          className={buttonVariants({ size: "sm" })}
        >
          See what’s new
        </a>
      }
    >
      The spring release is here.
    </Banner>
  )
}
