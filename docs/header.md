# Header

Install: `npx shadcn@latest add @mystic/header`

Site header with dropdown menus, in six shapes. All its menus share one panel, which slides from word to word and takes the size of what is in it.

```tsx
import { Header, HeaderLink, HeaderMenu } from "@/components/mystic/header"
```

## Props

| Prop | On | Type | Default | Notes |
|---|---|---|---|---|
| `shape` | `Header` | `"card" \| "full" \| "wide" \| "parts" \| "island" \| "button"` | `"card"` | The bar, and how its menus open. See below |
| `logo` | `Header` | `ReactNode` | | Usually a link to the first page |
| `actions` | `Header` | `ReactNode` | | At the end, always in view. One or two Buttons in their normal size |
| `menuActions` | `Header` | `ReactNode` | the `actions` | The buttons at the bottom of the menu on a phone. `null` for none |
| `label` | `Header` | `string` | `"Main"` | The name of the navigation for screen readers |
| `menuLabel`, `closeLabel` | `Header` | `string` | `"Menu"`, `"Close"` | The two buttons it has where there is little room |
| `container` | `Header` | `HTMLElement \| null` | | Only for a preview or a frame: the menu that fills the window then fills this element. It needs `position: relative`. Not with `card` |
| `className` | `Header` | `string` | | For its place: `sticky top-3 z-40` |
| `label` | `HeaderMenu` | `string` | required | The word in the bar |
| `columns` | `HeaderMenu` | `1 \| 2 \| 3 \| 4` | `1` | How many links stand side by side in the panel |
| `more` | `HeaderMenu` | `ReactNode` | | Quieter `HeaderLink`s after the others: beside them with `card`, and with `full` from 1024px on, else below them |
| `previews` | `HeaderMenu` | `boolean` | `false` | Keeps room beside the links for the `preview` of the one that is pointed at |
| `cycle` | `HeaderMenu` | `boolean` | `false` | Shows one preview after the other until something is pointed at |
| `aside` | `HeaderMenu` | `ReactNode` | | Something of your own beside the links, such as what is new. Left out where there is little room |
| `href` or `render` | `HeaderLink` | `string`, `ReactElement` | | `render={<Link href="/pricing" />}` for the link of a framework |
| `active` | `HeaderLink` | `boolean` | `false` | This page. Sets `aria-current` |
| `icon`, `description` | `HeaderLink` | `ReactNode` | | Only inside a `HeaderMenu` |
| `end` | `HeaderLink` | `ReactNode` | | A price, for example. Only inside a `HeaderMenu` |
| `picture` | `HeaderLink` | `ReactNode` | | An `<img alt="">`. Makes the link a card with the picture on top |
| `ground` | `HeaderLink` | `string` | | The color behind the picture, as `#rrggbb`. Then the picture is shown whole |
| `preview` | `HeaderLink` | `ReactNode` | | What stands beside the links while this one is pointed at. Needs `previews` |

## Shapes

| `shape` | The bar | Its menu | For | `className` |
|---|---|---|---|---|
| `card` | A card with space around it | A small panel under the word | Most sites, apps | `sticky top-3 z-40` |
| `full` | Over the whole width | The bar grows down | Many pages, a shop | `sticky top-0 z-40` |
| `wide` | Floats | A panel as wide as the bar | A page with a large picture | `fixed inset-x-4 top-4 z-40 mx-auto w-auto max-w-264` |
| `parts` | Logo, words and actions on grounds of their own | The part with the words grows | Few pages, one action | `fixed inset-x-4 top-4 z-40 mx-auto w-auto max-w-360` |
| `island` | Hangs from the upper edge | The island grows | One small product | `fixed inset-x-0 top-0 z-40` |
| `button` | Only the logo and a button | Fills the window, with large words | A studio, a hotel | `fixed inset-x-0 top-0 z-40 px-8 py-6` |

```tsx
<Header shape="full" className="sticky top-0 z-40" logo={<Link href="/">Arden</Link>} actions={<Button>Basket</Button>}>
  <HeaderMenu label="Shop" columns={4} more={<HeaderLink href="/repairs">Repairs</HeaderLink>}>
    <HeaderLink href="/speaker" picture={<img src="/speaker.webp" alt="" />} end="€320" description="Fills a kitchen">
      Speaker
    </HeaderLink>
  </HeaderMenu>
  <HeaderLink href="/makers">Makers</HeaderLink>
</Header>
```

## Behavior

- It is what shadcn/ui calls NavigationMenu, with the bar around it. There is no `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger` or `NavigationMenuContent`: `HeaderLink`s and `HeaderMenu`s go directly into `Header`.
- The same `HeaderLink` is a word in the bar, a row in a `HeaderMenu`, and a row in the drawer. Write every link once. Do not build a second menu for phones.
- Narrower than 768px, a button with the name `menuLabel` opens everything, with `card` in a drawer, with large rows and the `actions` once more at its bottom. It goes by the width of the Header itself, not of the window. With two `actions`, hide the less important one where it is narrow, by the same width: `className="@max-lg/header:hidden"`. In the drawer it is there again. Pass `menuActions` if a search is among the `actions`, or if the main button is quiet in the bar: in the menu it has its color. The logo, one button and the menu have to fit 300px.
- It does not place itself. The table above has the `className` for each shape. A bar with `sticky` takes its own height at the top of the page. One with `fixed` lies over the first picture.
- `full`, `parts` and `island` dim the page while a menu is open. For that they need a `z-index`, as in the table. `wide` does not: use `onPointerEnter` and `onFocus` of a `HeaderLink` to show on the page what is pointed at.
- With every shape but `card`, the menu on a phone fills the window. The words open in place, the first one is open, and pictures become small ones at the start of the rows.
- What is in a `full` bar and its menu is at most 1440px wide with 16 to 48px at the sides. If the page has another line, set it: `className="[--header-side:2rem]"`.
- A menu has pictures for all of its links or for none. Quieter links go into `more`. A photo needs no `ground`, a product that was cut out does.
- `preview` is a small piece of the product, not a second text. It lies on a gray ground, 256px high or more, and is hidden from screen readers, so the link has to say everything by itself. Inside it, `group-not-data-shown/preview:opacity-0` and the like let something move when it is shown.
- The bar of `button` has no ground. Over a picture that is always bright, give the `Header` `className="light"` and a `data-surface`, over a dark one `"dark"`. Without `data-surface` the text keeps its color.
- With `shape="button"`, `ground` colors the whole window, and the words turn white or black by themselves. The picture runs out into the color, so take the color from its edge. `description` stands at the bottom right, `menuActions` at the bottom left: an address, for example. `HeaderMenu` is a small heading there, so give it `HeaderLink`s only.
- Where cards of the same color pass below it, its edge gets lost. Give it a line and a soft shadow: `className="[&_[data-slot=header-bar]]:shadow-[0_0_0_1px_rgb(20_22_30/0.08),0_0.5rem_1.5rem_-0.5rem_rgb(20_22_30/0.22)]"`.
- Menus open when they are pointed at, and with a click or Enter. Links inside them close the panel.
- Only links go into a menu. Things that act belong in a Menu, and a search in `actions`.
- Descriptions are one short line. If one link of a menu has one, all of them do. Two columns from four links on, four only with pictures.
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
