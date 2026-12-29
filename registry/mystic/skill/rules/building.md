# Building your own parts

A card with a form, on both surfaces and in both themes:

```tsx
<Card title="Invite a teammate" description="They can join as soon as they open the link.">
  <form noValidate className="grid gap-(--mystic-gap)">
    <Input label="Work email" name="email" type="email" autoComplete="email" status={status} message={message} />
    <Button type="submit" fullWidth>Send invite</Button>
  </form>
</Card>
```

Mystic does not have everything. Then build it from the tokens, see [Tokens](tokens.md). For example, a field that holds more than Input does, such as the fixed end of an address. It lines up with Input: as high as every field, a small label on top, the message below.

```tsx
<div>
  <div
    className="mystic-field flex h-(--mystic-height-control) items-center rounded-(--mystic-radius-control) pe-(--mystic-pad) text-sm/5"
    data-status={error ? "error" : undefined}
    // As in Input: the ring is for the keyboard, a click only makes the edge a little clearer
    onPointerDown={(event) => { event.currentTarget.dataset.pointer = "" }}
    onBlur={(event) => { delete event.currentTarget.dataset.pointer }}
  >
    <div className="min-w-0 flex-1">
      <label htmlFor="address" className="block px-(--mystic-pad) pt-[calc(0.375rem+var(--mystic-half))] text-xs/4 text-mystic-mute">Address</label>
      <input
        id="address"
        autoCapitalize="none"
        aria-invalid={error ? true : undefined}
        aria-describedby="address-message"
        className="block w-full bg-transparent px-(--mystic-pad) pb-[calc(0.375rem+var(--mystic-half))] text-sm/5 outline-none pointer-coarse:text-base/5"
      />
    </div>
    <span className="text-mystic-mute">.harbor.app</span>
  </div>
  <p id="address-message" aria-live="polite" className="px-(--mystic-pad) pt-[calc(var(--mystic-gap)-var(--mystic-half)-4px)] text-[0.8125rem]/5 text-mystic-error empty:p-0">{error}</p>
</div>
```

To shake it on an error, call `shake(element)` from `@/lib/mystic-motion` on the `mystic-field` element. It is already there once any component is installed.

- **Focus.** A 2px line in `--mystic-ring`, 2px away from the control. `mystic-field` and `mystic-plate` with `data-pressable` have it built in. Everything else needs `outline-0 outline-offset-2 outline-(--mystic-ring) focus-visible:outline-2`. Do not fade the color. It is a neutral gray in both themes, above 3:1 contrast.
- **Scrolling.** What scrolls up and down inside a surface shows that it does. Put `<ScrollBar />` from `@/components/mystic/list` right after the part that scrolls, in the same `relative` box, and give that part `[scrollbar-width:none]`. It is only there when something is hidden. For a menu that stays on the page, pass `quiet`: then it comes with the pointer. Select, Combobox, Menu, Popover, Command, Drawer and Sidebar have it already. For a part of your own there is ScrollArea, which also dissolves the ends. If you build one yourself and nothing in it takes the focus, it needs `tabIndex={0}`, `role="region"`, a name and `overscroll-contain`.
- **Not only under the pointer.** What shows itself with `group-hover` also does so with `group-focus-within`, and on touch it is always there: `pointer-coarse:opacity-100`.
- **What folds comes back from the same place.** The button that folds a panel stays where it is and opens it again, only its label changes. Never put the only one into the panel, where it leaves with it. Where the panel lies over that button, it has a second one.
- **Closed is out of reach.** What is hidden but stays on the page gets `inert`. With opacity alone, Tab still goes into it.
