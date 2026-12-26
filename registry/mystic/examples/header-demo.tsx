import { Button } from "@/components/mystic/button"
import { Header, HeaderLink, HeaderMenu } from "@/components/mystic/header"
import {
  CalendarIcon,
  FolderIcon,
  LayersIcon,
  TalkIcon,
} from "@/components/mystic/icons"

export default function HeaderDemo() {
  return (
    <Header
      className="sticky top-3 z-40"
      logo={
        <a href="#top" className="px-1 text-base/6 font-semibold">
          Harbor
        </a>
      }
      actions={<Button>Start free</Button>}
    >
      <HeaderMenu label="Product" columns={2}>
        <HeaderLink
          href="#projects"
          icon={<FolderIcon />}
          description="Plans, files and people in one place"
        >
          Projects
        </HeaderLink>
        <HeaderLink
          href="#schedule"
          icon={<CalendarIcon />}
          description="Every visit and every deadline"
        >
          Schedule
        </HeaderLink>
        <HeaderLink
          href="#comments"
          icon={<TalkIcon />}
          description="Questions next to the drawing"
        >
          Comments
        </HeaderLink>
        <HeaderLink
          href="#versions"
          icon={<LayersIcon />}
          description="Each version, side by side"
        >
          Versions
        </HeaderLink>
      </HeaderMenu>
      <HeaderMenu label="Learn">
        <HeaderLink href="#guides">Guides</HeaderLink>
        <HeaderLink href="#stories">Stories</HeaderLink>
      </HeaderMenu>
      <HeaderLink href="#pricing" active>
        Pricing
      </HeaderLink>
    </Header>
  )
}
