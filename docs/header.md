# Header

Install: `npx shadcn@latest add @mystic/header`

The bar at the top of a site: logo, links, menus and one or two buttons. All its menus share one panel, which slides from word to word and takes the size of what is in it.

```tsx
import { Header, HeaderLink, HeaderMenu } from "@/components/mystic/header"
```

## Props

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `logo` | `Header` | `ReactNode` | | Usually a link to the first page |
| `actions` | `Header` | `ReactNode` | | At the end, always in view. One or two Buttons in their normal size |
| `label` | `Header` | `string` | `"Main"` | The name of the navigation for screen readers |
| `menuLabel`, `closeLabel` | `Header` | `string` | `"Menu"`, `"Close"` | The two buttons it has where there is little room |
| `className` | `Header` | `string` | | For its place: `sticky top-3 z-40` |
| `label` | `HeaderMenu` | `string` | required | The word in the bar |
| `columns` | `HeaderMenu` | `1 \| 2 \| 3` | `1` | How many links stand side by side in the panel |
| `aside` | `HeaderMenu` | `ReactNode` | | Something of your own beside the links, such as what is new. Left out where there is little room |
| `href` or `render` | `HeaderLink` | `string`, `ReactElement` | | `render={<Link href="/pricing" />}` for the link of a framework |
| `active` | `HeaderLink` | `boolean` | `false` | This page. Sets `aria-current` |
| `icon`, `description` | `HeaderLink` | `ReactNode` | | Only inside a `HeaderMenu` |

## Behavior

- It is what shadcn/ui calls NavigationMenu, with the bar around it. There is no `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger` or `NavigationMenuContent`: `HeaderLink`s and `HeaderMenu`s go directly into `Header`.
- The same `HeaderLink` is a word in the bar, a row in a `HeaderMenu`, and a row in the drawer. Write every link once. Do not build a second menu for phones.
- Narrower than 768px, a button with the name `menuLabel` opens everything in a drawer. It goes by the width of the Header itself, not of the window. With two `actions`, hide the less important one where it is narrow, by the same width: `className="@max-lg/header:hidden"`. The logo, one button and the menu have to fit 300px.
- It does not place itself. Give it `className="sticky top-3 z-40"` and the page the usual space at the sides, so it floats with 12px above it.
- Menus open when they are pointed at, and with a click or Enter. Links inside them close the panel.
- Only links go into a menu. Things that act belong in a Menu, and a search in `actions`.
- Descriptions are one short line. If one link of a menu has one, all of them do. Two columns from four links on.
- The word of a `HeaderMenu` is not a link itself. If it has a page of its own, make it the first link inside.
- Put it in a layout that stays while the pages change, so the patch slides to the new page.

## Examples

```tsx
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
```
