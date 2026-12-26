<p align="center">
  <a href="https://mysticui.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/dark.png">
      <img src="assets/light.png" alt="React components that move as one" width="100%">
    </picture>
  </a>
</p>

# Mystic UI

React components that move as one. Built on [Base UI](https://base-ui.com) and Tailwind CSS v4, and copied into your project with the shadcn CLI, so the code is yours to change.

[Website](https://mysticui.com) · [Components](https://mysticui.com/components) · [Docs](https://mysticui.com/installation) · [Roadmap](https://mysticui.com/roadmap)

- **One spring.** Everything that opens, slides or counts moves the same way, and stands still for people who ask for less motion.
- **Two surfaces.** Deep or layered, picked with one attribute, in light and dark.
- **Three densities.** Compact, medium and spacious, for the whole page or one part of it.
- **Made for agents.** An MCP endpoint, a guide for every component, and a skill with the design rules.

## Install

You need React 19, Tailwind CSS v4 and a project set up with shadcn. Add the registry to `components.json`:

```json
"registries": { "@mystic": "https://mysticui.com/r/{name}.json" }
```

Then add what you need. The theme comes along:

```bash
npx shadcn@latest add @mystic/button
```

Pick a surface on the root element, `<html data-surface="deep">` or `"layered"`. The other steps are in the [installation guide](https://mysticui.com/installation).

## With an AI agent

```bash
claude mcp add --transport http mystic-ui https://mysticui.com/mcp
```

For Cursor and others, see [AI agents](https://mysticui.com/agents).

## Components

<!-- components -->
65 components, all with the MIT license.

| Component | What it does | |
|---|---|---|
| [Accordion](https://mysticui.com/accordion) | Splits long content into titles that open in place. | [Code](registry/mystic/ui/accordion.tsx) · [Guide](docs/accordion.md) |
| [ActionBar](https://mysticui.com/action-bar) | Comes up when something is selected, with what can be done with all of it. The number rolls. | [Code](registry/mystic/ui/action-bar.tsx) · [Guide](docs/action-bar.md) |
| [Alert](https://mysticui.com/alert) | Says something about the page that stays until it is no longer true. Makes its own room and gives it back. | [Code](registry/mystic/ui/alert.tsx) · [Guide](docs/alert.md) |
| [Answer](https://mysticui.com/answer) | What an assistant says, while it says it. Reads Markdown, evens out the pace, and no line jumps. | [Code](registry/mystic/ui/answer.tsx) · [Guide](docs/answer.md) |
| [Avatar](https://mysticui.com/avatar) | Shows a person as a picture, or as initials without one. AvatarGroup lays several over each other. | [Code](registry/mystic/ui/avatar.tsx) · [Guide](docs/avatar.md) |
| [Badge](https://mysticui.com/badge) | Says the state of what is beside it in one or two words. | [Code](registry/mystic/ui/badge.tsx) · [Guide](docs/badge.md) |
| [Banner](https://mysticui.com/banner) | News across the top of every page. Remembers who has closed it. | [Code](registry/mystic/ui/banner.tsx) · [Guide](docs/banner.md) |
| [Breadcrumb](https://mysticui.com/breadcrumb) | Shows the way to this page, always on one line. Steps without room wait in a menu. | [Code](registry/mystic/ui/breadcrumb.tsx) · [Guide](docs/breadcrumb.md) |
| [Button](https://mysticui.com/button) | Starts a task and shows how it went, in place. | [Code](registry/mystic/ui/button.tsx) · [Guide](docs/button.md) |
| [Calendar](https://mysticui.com/calendar) | A month to choose a day or a range from, on a page of its own. In a form, use DatePicker. | [Code](registry/mystic/ui/calendar.tsx) · [Guide](docs/calendar.md) |
| [Card](https://mysticui.com/card) | Holds what belongs together, with its title and buttons. Can be one large link. | [Code](registry/mystic/ui/card.tsx) · [Guide](docs/card.md) |
| [Carousel](https://mysticui.com/carousel) | Slides side by side, to swipe, drag, or move with dots or arrows. Never moves by itself. | [Code](registry/mystic/ui/carousel.tsx) · [Guide](docs/carousel.md) |
| [Checkbox](https://mysticui.com/checkbox) | Ticks one thing, or several out of a few with CheckboxGroup. Label included. | [Code](registry/mystic/ui/checkbox.tsx) · [Guide](docs/checkbox.md) |
| [CodeBlock](https://mysticui.com/code-block) | Code in color with a button that copies it. When the code changes, the lines that stay move to their new place. | [Code](registry/mystic/ui/code-block.tsx) · [Guide](docs/code-block.md) |
| [CodeField](https://mysticui.com/code-field) | Takes a code from an email or an app, with a place for each character. Known as OTP or PIN input. | [Code](registry/mystic/ui/code-field.tsx) · [Guide](docs/code-field.md) |
| [ColorPicker](https://mysticui.com/color-picker) | A field that holds a color. Opens into the shades, the numbers of rgb, hsl and oklch, tones and a check whether it can be read. | [Code](registry/mystic/ui/color-picker.tsx) · [Guide](docs/color-picker.md) |
| [Combobox](https://mysticui.com/combobox) | Select for long lists: the open field is a search. Finds words without their accents. One option, or several with multiple. | [Code](registry/mystic/ui/combobox.tsx) · [Guide](docs/combobox.md) |
| [Command](https://mysticui.com/command) | Everything there is to do or to open, behind one search that Ctrl K opens. A command palette. | [Code](registry/mystic/ui/command.tsx) · [Guide](docs/command.md) |
| [ContextMenu](https://mysticui.com/context-menu) | The menu of a right click or a long press. Unfolds at the pointer, with the rows of Menu. | [Code](registry/mystic/ui/context-menu.tsx) · [Guide](docs/context-menu.md) |
| [CopyButton](https://mysticui.com/copy-button) | Puts a text on the clipboard and says so in its own place, without changing its size. | [Code](registry/mystic/ui/copy-button.tsx) · [Guide](docs/copy-button.md) |
| [DatePicker](https://mysticui.com/date-picker) | Takes a day or a range of two. The field grows into its calendar, and a day can also be typed. | [Code](registry/mystic/ui/date-picker.tsx) · [Guide](docs/date-picker.md) |
| [Dialog](https://mysticui.com/dialog) | Asks for a decision or a few fields. Grows out of the button that opened it and goes back into it. | [Code](registry/mystic/ui/dialog.tsx) · [Guide](docs/dialog.md) |
| [Drawer](https://mysticui.com/drawer) | Slides in from the right, on a phone from below, with filters, details or a longer form. Closes with a swipe. | [Code](registry/mystic/ui/drawer.tsx) · [Guide](docs/drawer.md) |
| [EmptyState](https://mysticui.com/empty-state) | Stands where a list will be, and says how it begins. | [Code](registry/mystic/ui/empty-state.tsx) · [Guide](docs/empty-state.md) |
| [FileUpload](https://mysticui.com/file-upload) | Takes files by dropping or choosing them, checks them, and shows how far each one is. | [Code](registry/mystic/ui/file-upload.tsx) · [Guide](docs/file-upload.md) |
| [Header](https://mysticui.com/header) | The bar at the top of a site. All its menus share one panel, which slides from word to word. | [Code](registry/mystic/ui/header.tsx) · [Guide](docs/header.md) |
| [HoverCard](https://mysticui.com/hover-card) | Shows who or what is behind a link before anyone goes there. Links side by side share one card. | [Code](registry/mystic/ui/hover-card.tsx) · [Guide](docs/hover-card.md) |
| [Icons](https://mysticui.com/icons) | Fifty-eight icons that move when what they are in is pointed at. data-icons="static" keeps them still. | [Code](registry/mystic/ui/icons.tsx) · [Guide](docs/icons.md) |
| [InlineEdit](https://mysticui.com/inline-edit) | Text that is changed where it stands, and saved when the person goes on. | [Code](registry/mystic/ui/inline-edit.tsx) · [Guide](docs/inline-edit.md) |
| [Input](https://mysticui.com/input) | Takes text, with the label inside, a message below and the status in place. | [Code](registry/mystic/ui/input.tsx) · [Guide](docs/input.md) |
| [Kbd](https://mysticui.com/kbd) | The keys of a shortcut as the keyboard at hand has them. They can listen too, and go down when they are pressed. | [Code](registry/mystic/ui/kbd.tsx) · [Guide](docs/kbd.md) |
| [LiveNumber](https://mysticui.com/live-number) | A number whose digits roll to the new value. For totals, figures and counts that change. | [Code](registry/mystic/ui/live-number.tsx) · [Guide](docs/live-number.md) |
| [MentionField](https://mysticui.com/mention-field) | A Textarea that suggests people after an @, and marks the names in the text. | [Code](registry/mystic/ui/mention-field.tsx) · [Guide](docs/mention-field.md) |
| [Menu](https://mysticui.com/menu) | Lists what can be done with something, behind one button. Also choices, links and a second level. | [Code](registry/mystic/ui/menu.tsx) · [Guide](docs/menu.md) |
| [NumberField](https://mysticui.com/number-field) | Takes an exact number: typed, or counted with two buttons. Money, units and percent included. | [Code](registry/mystic/ui/number-field.tsx) · [Guide](docs/number-field.md) |
| [Pagination](https://mysticui.com/pagination) | Goes through the pages of a list, always in the same width. | [Code](registry/mystic/ui/pagination.tsx) · [Guide](docs/pagination.md) |
| [PasswordField](https://mysticui.com/password-field) | A password that can be looked at. For a new one, it shows how hard it is to guess. | [Code](registry/mystic/ui/password-field.tsx) · [Guide](docs/password-field.md) |
| [PhoneField](https://mysticui.com/phone-field) | A phone number of any country. Groups the digits, and a pasted code finds its country. | [Code](registry/mystic/ui/phone-field.tsx) · [Guide](docs/phone-field.md) |
| [Popover](https://mysticui.com/popover) | Holds a small task beside the button that opens it, while the page stays usable. | [Code](registry/mystic/ui/popover.tsx) · [Guide](docs/popover.md) |
| [Progress](https://mysticui.com/progress) | Shows how far a longer task is, that it is done, or where it stopped. | [Code](registry/mystic/ui/progress.tsx) · [Guide](docs/progress.md) |
| [Prompt](https://mysticui.com/prompt) | Where people write to an assistant. Grows with the question, takes files, and stops the answer. | [Code](registry/mystic/ui/prompt.tsx) · [Guide](docs/prompt.md) |
| [RadioGroup](https://mysticui.com/radio-group) | Picks one out of a few options that are all in view. Takes the same options as Select. | [Code](registry/mystic/ui/radio-group.tsx) · [Guide](docs/radio-group.md) |
| [Rating](https://mysticui.com/rating) | Stars that fill up to the pointer. Stars shows an average such as 4.3. | [Code](registry/mystic/ui/rating.tsx) · [Guide](docs/rating.md) |
| [ScrollArea](https://mysticui.com/scroll-area) | A part that scrolls by itself. Its ends dissolve, and a thin bar shows that there is more. | [Code](registry/mystic/ui/scroll-area.tsx) · [Guide](docs/scroll-area.md) |
| [SearchField](https://mysticui.com/search-field) | Finds while you type. Waits for a pause, stops the search before, and says how many were found. | [Code](registry/mystic/ui/search-field.tsx) · [Guide](docs/search-field.md) |
| [Select](https://mysticui.com/select) | Picks one option from a list. The field itself grows into the list and back. | [Code](registry/mystic/ui/select.tsx) · [Guide](docs/select.md) |
| [Separator](https://mysticui.com/separator) | A quiet line between two parts, with a word in it if it needs one. | [Code](registry/mystic/ui/separator.tsx) · [Guide](docs/separator.md) |
| [Sidebar](https://mysticui.com/sidebar) | Leads through an app. Folds down to its icons, and becomes a drawer on a phone. | [Code](registry/mystic/ui/sidebar.tsx) · [Guide](docs/sidebar.md) |
| [Signature](https://mysticui.com/signature) | A place to sign with a finger, a pen or a mouse. Gives a sharp picture. | [Code](registry/mystic/ui/signature.tsx) · [Guide](docs/signature.md) |
| [Skeleton](https://mysticui.com/skeleton) | Stands where content is on its way. One light runs over it, and the content comes out behind it. | [Code](registry/mystic/ui/skeleton.tsx) · [Guide](docs/skeleton.md) |
| [Slider](https://mysticui.com/slider) | Sets a number, or a range of two, by dragging. Label and value included. | [Code](registry/mystic/ui/slider.tsx) · [Guide](docs/slider.md) |
| [SortableList](https://mysticui.com/sortable-list) | Rows that people put in order by dragging or with the keyboard. The others make room. | [Code](registry/mystic/ui/sortable-list.tsx) · [Guide](docs/sortable-list.md) |
| [SplitButton](https://mysticui.com/split-button) | The usual way at a press, and the other ways behind an arrow. One button with two parts. | [Code](registry/mystic/ui/split-button.tsx) · [Guide](docs/split-button.md) |
| [Splitter](https://mysticui.com/splitter) | Two parts that share the room, with a handle between them. Folds the first one away if it may. | [Code](registry/mystic/ui/splitter.tsx) · [Guide](docs/splitter.md) |
| [Stepper](https://mysticui.com/stepper) | Shows how far someone is in something that takes a few steps. One stone goes from step to step. | [Code](registry/mystic/ui/stepper.tsx) · [Guide](docs/stepper.md) |
| [Switch](https://mysticui.com/switch) | Turns a setting on or off at once, and shows that it is being saved. Label included. | [Code](registry/mystic/ui/switch.tsx) · [Guide](docs/switch.md) |
| [Table](https://mysticui.com/table) | Lists rows with the same columns. Sorts and selects them, and every row travels to its new place. | [Code](registry/mystic/ui/table.tsx) · [Guide](docs/table.md) |
| [Tabs](https://mysticui.com/tabs) | Switches between sections that share one place. The height follows the content. | [Code](registry/mystic/ui/tabs.tsx) · [Guide](docs/tabs.md) |
| [Textarea](https://mysticui.com/textarea) | Input for more than one line. Grows with the text. | [Code](registry/mystic/ui/textarea.tsx) · [Guide](docs/textarea.md) |
| [Thinking](https://mysticui.com/thinking) | What an assistant does before it answers. Its steps come together in one line when it is done. | [Code](registry/mystic/ui/thinking.tsx) · [Guide](docs/thinking.md) |
| [TimePicker](https://mysticui.com/time-picker) | Takes a time of day. The field opens into a list of times, and typing finds any other minute. Speaks in text such as "14:30", never in Date. | [Code](registry/mystic/ui/time-picker.tsx) · [Guide](docs/time-picker.md) |
| [Toast](https://mysticui.com/toast) | Says briefly what has just happened, with room for one action such as Undo. | [Code](registry/mystic/ui/toast.tsx) · [Guide](docs/toast.md) |
| [ToggleGroup](https://mysticui.com/toggle-group) | Two to five choices side by side, one of them or several. A segmented control, or the buttons of a toolbar. | [Code](registry/mystic/ui/toggle-group.tsx) · [Guide](docs/toggle-group.md) |
| [Tooltip](https://mysticui.com/tooltip) | Says in a few words what a button does. Buttons side by side share one bubble that slides. | [Code](registry/mystic/ui/tooltip.tsx) · [Guide](docs/tooltip.md) |
| [Tree](https://mysticui.com/tree) | Folders inside folders, with one item chosen. Thin lines show what lies in what. | [Code](registry/mystic/ui/tree.tsx) · [Guide](docs/tree.md) |
<!-- /components -->

## About this repository

It holds the free part of Mystic UI and is copied from [mysticui.com](https://mysticui.com) several times a day. Mystic Pro and the website are not in it. Found something wrong? [Open an issue](https://github.com/therwn/mysticui/issues), or read [how to contribute](CONTRIBUTING.md).

## License

[MIT](LICENSE). Use it in as many projects as you like, also commercial ones.
