# Theme and surface

- Dark theme: put the `dark` class on `<html>`. For a dark part of a light page, put `dark` and `data-surface` on the same element. Colors use `light-dark()`, so no `dark:` variants are needed for Mystic tokens.
- Surface: put `data-surface="deep"` or `data-surface="layered"` on `<html>`, or on any element to scope it. Without it, the surface is deep.
  - `deep`: plates raised or carved with faint hairlines and inner shadows.
  - `layered`: the same plates, each resting in a thin tray. State color goes to the tray.
- Density: put `data-density="compact"`, `"medium"` or `"spacious"` on `<html>`, or on any element to scope it. Without it, it is medium. Compact makes every control 4px lower, spacious 4px higher, and corners, padding and gaps follow. Text, icons and marks such as a checkbox keep their size. Compact is for tools with a lot on one screen, spacious for a few calm steps such as a sign-up. Set it once per app or area: it is not a size for a single control. For one small button there is `size="sm"`.
- The root layout sets the surface, `min-h-dvh`, `bg-mystic-canvas` and `text-mystic-ink` once, and renders one `<Toaster />` if the project uses toasts. Pages do not repeat them. Three more things belong there:
  - `viewportFit: "cover"` in its `viewport` export. Without it, what stands at the bottom of a phone does not know of the line there.
  - A link "Skip to content" as the first thing on the page, `sr-only` until it has the focus, if a Header or a Sidebar comes before the content. It leads to the one `<main id="content" tabIndex={-1}>`.
  - `scroll-pt-*` and `scroll-pb-*` on `<html>`, as high as what stays at the top and at the bottom of the window, or that lies over what has the focus.
- Icons: they move when what they are in is pointed at. `data-icons="static"` on `<html>`, or on any element, keeps them still, and `data-icons="animate"` turns them on again inside it.
- Never branch on the surface, the density or the theme inside a component. Read the tokens. They already change.
- Your own rows and boxes follow the density too: a row is `min-h-(--mystic-height-control)` or has `py-[calc(0.25rem+var(--mystic-half))]`, never `h-12` or `py-1`.
- **A box that has an edge has a ground you can see.** A line around the color it already lies on is an empty drawing. On the page that is `bg-mystic-card`, on a card `bg-mystic-canvas` or `mystic-well`. Never a card on a ground of its own color.
- **Fields and wells follow their ground.** `bg-mystic-canvas` and `bg-mystic-card` do more than paint: a field on the page is lighter than the page, a field on a card is darker than the card, and a well is darker than both. So paint a ground with these two classes, never with `bg-(--mystic-card)`, `background: var(--mystic-card)` or a color of your own. If the ground is painted by another element, put `mystic-on-canvas` or `mystic-on-card` on the one that holds the content. So does an element with its own `data-surface` that has no ground.
- **Edges.** Hairlines stay faint. No strong borders.
- **Light and shadow.** The components of Mystic throw no shadow and have no glow: a hairline and faint inner shadows set them apart, also under the pointer and when they open over the page. Do not add `shadow-md` or `drop-shadow` to them, or to a card, out of habit. Neither is forbidden: what you make yourself may have light or a shadow where it needs one.
- **Overlays.** They render at the end of the page, outside a scoped `data-surface` or `.dark`. Copy both, and a scoped `data-density`, to the overlay. Mystic components do this themselves.

One more utility belongs in the root layout, and is optional. `mystic-page` on the element around everything that is not `position: fixed` makes the page take one step back while a dialog or a drawer is open.

For a page that reads from right to left, `dir="rtl"` on `<html>` is not enough: also wrap the app in `<DirectionProvider direction="rtl">` from `@base-ui/react/direction-provider`, or thumbs, arrow keys and popups go the wrong way.
