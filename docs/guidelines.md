# Set up Mystic UI

Needs React 19, Tailwind CSS v4 and a project set up with shadcn (`npx shadcn@latest init`).

1. Add the registry to `components.json`:

```json
"registries": { "@mystic": "https://mysticui.com/r/{name}.json" }
```

2. Install what you need. The theme comes along, and files go to `components/mystic`: `npx shadcn@latest add @mystic/button`
3. The CLI adds `@import "../components/mystic/mystic.css"` to the main CSS file. That path fits Next.js. If the main CSS file is not inside `app/`, correct it
4. Pick a surface on the root element: `<html data-surface="layered">` or `"deep"`. `data-density="compact"` or `"spacious"` beside it makes every control 4px lower or higher
5. Use the `min-h-dvh bg-mystic-canvas text-mystic-ink` classes on `<body>`. Leave the base styles that shadcn wrote as they are, Mystic does not depend on them. If the text comes out with serifs, the font in the root layout has another name than the theme expects: load it with `variable: "--font-sans"`
6. If you use Toast, render `<Toaster />` once in the root layout, after the page

# Mystic UI

React components on Base UI and Tailwind CSS v4, installed as source with the shadcn CLI. The look is quiet: soft depth, faint edges, one spring. Motion and spacing carry the interface, not color.

## Before you write UI

1. Check whether Mystic has the component: `find_components` on the mystic-ui MCP server looks for it by task, and "Choosing a component" says which one fits. Install it instead of building your own: `npx shadcn@latest add @mystic/<name>`.
2. Read the component's guide: `get_component` on the mystic-ui MCP server, or `references/<name>.md` beside this file. Do not guess props. They differ from shadcn/ui, see "Where it differs from shadcn/ui".
3. Import from `@/components/mystic/<name>`. A `components/ui/button` in the same project is a different button, from shadcn/ui. Do not mix the two on one screen.
4. If Mystic does not have the component, build it from the tokens and utilities: "Building your own parts".

## Choosing a component

- **Which choice.** One setting that takes effect at once: Switch. Sent with a form: Checkbox. One of two to five: RadioGroup, or ChoiceCards if each needs a description, a picture or a price. One of more, or little room: Select. One of many, where typing is faster than looking: Combobox. A country: CountrySelect. A choice with levels, such as a category and what is in it: NestedSelect. Several out of many that people want to see at once, such as the columns of an export: TransferList. Two to five short ones that change how something is shown, such as list or board: ToggleGroup, with `multiple` for the buttons of a toolbar. Buttons that do something and belong together, such as smaller and larger: ButtonGroup. The tools of an editor: Toolbar. A number that only has to be about right, such as a price range: Slider. A number that is counted, such as seats: NumberField. Money: CurrencyField. A phone number: PhoneField. A number with a fixed shape, such as a card or an IBAN: MaskField. Other digits, such as a postcode: Input. Words that people make up, such as labels: TagField. How good something was: Rating. One text that is changed where it stands, such as the name of a project: InlineEdit. Several values that belong together stay a Form. A code that was sent: CodeField, with `variant="cipher"` where a vault or a wallet is opened. A day, or a start and an end: DatePicker, one field with `range` for both. The days something repeats on: WeekdayPicker. A time of day: TimePicker, beside the DatePicker if both are needed. How long something takes: DurationField. A password: PasswordField, with `strength` only where a new one is made up. Files: FileUpload. Any color: ColorPicker, with `variant="detailed"` only where people work with colors, but one of a few fixed ones is a RadioGroup. A text in which people are mentioned: MentionField, every other long text: Textarea. A reaction or a sign in a text: EmojiPicker. A signature: Signature, with a way beside it for those who cannot draw.
- **What opens.** Actions: Menu. One action that most people want, with other ways to do the same: SplitButton. The same actions on a right click, always besides a button that opens them: ContextMenu. A small task while the page stays usable: Popover. A decision or a short form: Dialog. Filters, details or a longer form that belong to what is on the page: Drawer. A few words about a button: Tooltip. Who or what is behind a link, to look at only: HoverCard. It never opens on touch, so nothing may be found only there. Details that most people skip, in place: Accordion. The rest of one long text: ReadMore. Everything the app can do, from the keyboard: one Command in the header. An editor that people work in for hours: Menubar at its top, and not on a phone. A page that is new to somebody, in three to five steps: Tour, once. The one thing people make again and again, on a phone: FloatingButton, instead of the button beside the title.
- **Finding the way.** Between the pages of an app: Sidebar, and on a phone a BottomBar if there are three to five main places. Between the pages of a public site: Header. Never both on one screen, and no third row of links. Where a page lies in something deeper: Breadcrumb. Sections of one page: Tabs. Headings of one long text: TableOfContents beside it. Things inside each other over several levels, such as files: Tree. Two levels of links are a Sidebar. A task in a fixed order, such as an order or a set-up: Stepper, with Back and Continue below it. A few pictures or tips one by one: PageDots. The page in another language: LanguageSelect in the header or the footer, and ThemeSwitch beside it with `shape="button"`. In Sidebar and Header, one link is active: this page. A Sidebar also needs a `SidebarToggle` in the head of the page, or a phone cannot open it.
- **A list.** Rows with one thing to say each: plain rows in a Card. Rows that are compared, sorted or chosen by columns: Table. More than about twenty: pages of ten to twenty with Pagination, and `minRows` on the table. Numbers are aligned to the end. Rows that people put in order: SortableList. A feed to look through without an aim: InfiniteList. Hundreds of rows that are all there: VirtualList. Cards or pictures of different heights: MasonryGrid. On a phone, a list that changes while people look away: PullToRefresh around it, besides a button.
- **Narrowing a list down.** By words: SearchField, as wide as the list, with Highlight in the rows. By one choice that everybody uses: ToggleGroup. By several things at once: Filters, above the list.
- **Several at once.** What can be done with the chosen rows of a Table: its `actions`. With chosen cards, files or pictures: ActionBar, right after the list. With one row: a Menu on that row. In a list for phones SwipeActions can do the same, besides the Menu.
- **Sharing the room.** A list and what is chosen in it, side by side, where people move the border often: Splitter.
- **More than fits.** A few large things of the same kind, where nobody has to see all of them: Carousel. Small ones in a row: ScrollArea with `orientation="horizontal"`. What everybody has to see: a grid.
- **Account and money.** SignIn, TwoStepSetup, Team, ApiKeys, Integrations, Usage, Plans, CreditCard, AddressForm, Billing, the screens Sign up, Onboarding, Settings, Checkout, Wallet. Never build these.
- **Numbers that change** while someone looks at them, such as a total or how many are online: LiveNumber. It stands there from the start and never counts up. When something was: RelativeTime. How long until something real happens: Countdown. How much of something is used: Meter. How many like it, and to like it: LikeButton.
- **Numbers to compare.** One that matters by itself: StatCard. Its course in a row or a sentence: Sparkline. Over time: Charts, with bars for amounts, a line for a state such as a price, a stacked area for what a total is made of. By names that are long: BarList. Shares of a total, up to five: DonutChart. Where a measured value stands and whether that is good: Gauge. How many get from step to step: Funnel. By day and hour: Heatmap. Each day of a year: YearGrid. While it happens: LiveChart. By country: WorldMap with a BarList beside it. Two values of each thing: ScatterChart. How often a value occurs: Histogram. Why a total changed: WaterfallChart. Shares of shares: Treemap. Open and close of a price: CandlestickChart. What comes next: ForecastChart. A ranking over time: BarRace. Who comes back: CohortTable. Who is linked: NetworkGraph. When people need every number: Table.
- **What happened.** Steps of one thing, done or still to come: Timeline. Who changed what in an app: ActivityLog. What a person should know or answer: Notifications. Lines of a program: LogView. Whether services work: WebStatus.
- **One thing and what is known about it.** An order, a person, a set of facts: DetailsList in the CardText of a Card, never a Table with two columns. A file: FileCard. A picture: Image, always with its proportion.
- **Code, links and keys.** Code to read: CodeBlock. Data that people look into: JsonView. A link for a phone, shown on a computer: QRCode, with the link beside it. A link or an id that people take along: the text itself with a CopyButton, not a read-only field.
- **Lines and keys.** Space sets parts apart first, a Separator only where they are close together or look alike. A shortcut is written with Kbd and `mod`, never as "Ctrl" or "⌘" in the text, and only if the keys do something.
- **State in one or two words.** A Badge at the end of the row, before a button if there is one. The words say it and the color only helps, so never a dot or a color without words. Most badges are neutral. Whether a person is there: StatusDot, whose forms differ without words or color.

## Spacing and sizes

- The card's 12px padding plus the button's 16px corner makes its 28px corner. Text sits 28px from the edge. With a field in it everything does, also the buttons: Card, Dialog and Drawer see to that, a Popover with 16px.
- Heights, on medium: 40px for a button, 32px for a small one, 48px for a field, 36px for a row of a list or menu, 20px for a mark, 18px for an icon. Do not make controls larger to fill space or for touch: rows grow to 44px there, and buttons, tabs and the like take presses on 44px without looking larger.
- Text sizes: page title `text-2xl/8 font-semibold tracking-tight`, section title `text-xl/7 font-semibold tracking-tight`, card and dialog title `text-base/6 font-semibold`, everything in a control or a card `text-sm/5`, secondary lines `text-[0.8125rem]/5 text-mystic-mute`. Text to read on the page itself `text-base`. What is typed into is 16px on touch, `pointer-coarse:text-base`, or iOS zooms in.
- Page: `px-4 sm:px-8` at the sides, `py-12` at the top and bottom, one column of `max-w-md` for a form, and no field of a form wider than that, `max-w-2xl` for lists, for settings with several cards and for cards beside each other, `max-w-4xl` for a Table with five columns or more, and for a list with what is chosen beside it, `grid items-start gap-(--mystic-gap-card) @2xl:grid-cols-[18rem_minmax(0,1fr)]` in an `@container`, because beside a Sidebar the page has less room than the window, 12px between the Breadcrumb and the title, `gap-(--mystic-gap-card)` between cards, 48px between groups of cards or sections. Titles and buttons that lie on the page itself start at the edge of the cards. 20px between a section title and what is below it, 32px below the page title. A card with a subject of its own, such as an import below a list, counts as a section.
- The head of a page: the title at the start, its buttons at the end of the same row, `flex flex-wrap items-center justify-between gap-4`. A row of faces goes before the buttons, `gap-(--mystic-gap)` apart.
- **Corners.** A control's corner is half its height minus 4px: 32px high takes 12px, 40px takes 16px, 48px takes 20px. The rows of a menu or a list are the exception: 36px high with 16px, which fits the 20px corner around them. A layer that covers a surface, also one that only shows while something is held or loads, needs the corner of that surface: `rounded-[inherit]` takes it from the direct parent only, so an element in between has to hand it on. Do not use `corner-shape`.
- **Corners inside corners.** Two round shapes in each other never have the same corner. 12px or less apart, outer corner = inner corner + the space between them, from edge to edge.
  - Begin inside: a 40px button (16px) with 12px around it needs 28px, a 32px button (12px) in 8px needs 20px, a panel of 28px in 8px needs 36px. Write it as a sum, `rounded-[calc(var(--mystic-radius-card)+0.5rem)]`, so it follows the density.
  - If the outer corner is given, change the space, not the corner of the control.
  - Further apart, take the size from the table of corners in "Tokens".
- **Spacing.** Only 4, 8, 12, 16, 20, 24, 32, 48, 72px. Do not copy other steps from our components. The side of a control that holds an icon is 4px tighter than the side that holds text. Never keep room in a button for words it does not show yet: let its width follow them on the spring.
- **As far from the side as from above and below.** A round mark, an avatar, a swatch or a small button at the end of a row stands in its corner, so the three gaps around it are equal: a 24px mark in a 48px row has 12px above, below and at the side. That side does not take the padding of the text. A bare icon may be 4px off, because it brings air of its own. In a list the lowest row decides for all, in a Table the columns.
- **Closer inside than outside.** What belongs together stands closer to each other than to what comes next, at least 4px, better half as far: 0 to 4px between a title and its line of text, 8px from a field to its message, 12px and more to the next field, 48px between sections.
- **Cards are close.** `gap-(--mystic-gap-card)`, 12px, beside and below each other. Their ground tells them apart, so it is less than the 28px inside. The edge of a panel around them is never less. What has no ground needs more.
- **The first screen is whole.** A dashboard or a status page shows what matters most without scrolling, and what comes after it begins below the window. No card is cut at the bottom when the page opens. A state, a greeting or a total at the top takes one row, never a hero. In a window too narrow for cards beside each other, the page scrolls as usual.
- **One edge.** In a card everything starts on the same line, 28px from the edge. A row of your own without a surface goes into `CardText` or takes `px-(--mystic-indent)`. A sign-in card is `max-w-100`. The air above the first and below the last thing in a card is the same as at its sides. No hole over 32px between two parts of a form. Cards beside each other have the same padding and the same height, with their buttons on one line.
- **Middle.** What stands in a box stands in its middle. A grid stretches a short box to the height of the one beside it, and leaves its content at the top with a gap below. Give such a row `items-start`, or give the box `grid items-center`. A Card needs neither: beside a higher one it grows, its text stays below the title and its buttons at the bottom.
- **Neighbouring controls.** Always `gap-(--mystic-gap)`, 12px on deep and 16px on layered. Icon buttons that belong together, such as a bell beside a layout button, are closer: `gap-(--mystic-gap-tools)`, 8px on deep. Ghost buttons in a toolbar sit `gap-1` apart. Controls in one row have one height: a search beside a button is a SearchField, which is as high as the button.
- **Rows without a surface.** Checkbox, RadioGroup, Switch, Slider and Progress have no side padding. In a card or a window they take `className="px-(--mystic-indent)"`, so they start where the title starts. A list of checkboxes or switches needs no gap.

## Where it differs from shadcn/ui

Nothing is put together from parts such as `SelectTrigger`, `SelectItem`, `DialogHeader`, `AvatarImage`, `TableRow` or `CommandInput`: a component takes props and data.

| Component | What it takes, and what to know |
|---|---|
| Button | `variant="danger"`, not `"destructive"`. No `asChild`, no `isLoading`: `status="loading"` |
| ToggleGroup | A segmented control. `options`, and `multiple` instead of `type` |
| ThemeSwitch | Works without `next-themes` and a provider. Its script goes into the head of the root layout |
| SplitButton | ButtonGroup and DropdownMenu in one. `menu` takes the rows alone |
| ButtonGroup | Goes around Buttons and takes a `label`. For actions only: where one stays pressed it is a ToggleGroup |
| Toolbar | `tools` as groups of data. Folds what has no room |
| CopyButton | Takes the `text` |
| LikeButton | `count` is without the own like. Takes it back when the promise of `onLikedChange` fails |
| FloatingButton | Fixed in the corner. `actions` as data |
| Checkbox, Switch | `label` is built in |
| ChoiceCards | `options` with `icon`, `description` and `note` |
| TransferList | `options` and `value` as data. One press moves a row |
| RadioGroup, Select | `label` and `options` |
| Combobox | The same `options` as Select. `multiple` makes it a multi-select |
| CountrySelect | Takes two letters and knows names and flags. No flag emojis |
| NestedSelect | `options` inside `options`, and the value is the whole way as an array |
| PasswordField, SearchField | Fields of their own, not an Input with a `type` or an icon |
| CodeField | InputOTP |
| PhoneField | One field for the code and the number. Speaks in text such as `"+905321234567"` |
| MaskField | A `mask` such as `"00 / 00"`. Gives only what was typed, without its signs |
| CurrencyField | Takes and gives a `number` in whole units, or `null`. Writes the currency itself, without a `format` |
| TagField | Takes and gives words. With something to choose from, Combobox with `multiple` |
| Form | No `react-hook-form` or `zod` resolver. Fields take part by their `name`, `rules` give a message, `onSubmit` gets `FormData` |
| ColorPicker | A field that holds text such as `"#3b82f6"`. `variant="detailed"` for editors, and `ColorPanel` has the tools without the field |
| MentionField | A Textarea that takes `options`. Its value is plain text, without ids or HTML. `tone` colors the names, and `MentionText` shows the text later |
| EmojiPicker | Hands over a sign and writes nowhere |
| Signature | Gives a picture as text for an `<img>` |
| Rating | Gives a number. `Stars` shows an average |
| InlineEdit | Always a field, with `onSave`. No `editing` state, no Save and no Cancel |
| NumberField | Takes and gives a `number`. Its `format` writes units and currencies |
| Slider, Progress | `label` and value are built in. A Slider that goes to both sides of 0 gets `origin={0}` |
| Meter | `parts` for what it is made of. Progress is for work that ends |
| Calendar, DatePicker | Speak in text such as `"2026-12-24"`, never in `Date`. `range`, not `mode` |
| WeekdayPicker | Takes and gives `"mon"` to `"sun"`, never a number. Names and first day follow the language |
| TimePicker | Speaks in text on 24 hours such as `"14:30"`, never in `Date`, and shows it as the language does |
| DurationField | A number of minutes |
| FileUpload | `files` with their progress |
| Dialog, Popover | `title` and `description` are props of the content |
| Drawer | The parts of Dialog and a `side`, also for a Sheet |
| Menu | DropdownMenu. `MenuSub` and groups take a `label`, rows take `icon` and `shortcut` as props. Every row of a menu has an `icon` or none has: a single one is an `endIcon` |
| Menubar | `MenubarMenu` takes its word as `label`, and the rows of Menu as children. |
| ContextMenu | Its own trigger and content, with the rows of Menu |
| Command, Tree | `groups`, or `items`, as data |
| ConfirmPopover | AlertDialog for one row. Goes around the Button and waits for the promise of `onConfirm` |
| Tooltip, HoverCard | `content`. Wraps the button or the link |
| Tour | `steps` with a selector each, without `driver.js` |
| Toast | `toast()` comes from `@/components/mystic/toast`, not from `sonner` |
| Alert | `title`, `tone` and `action` |
| Banner | Goes first in the root layout. `remember="name"` closes it for good |
| Card | `title`, `description` and `action` |
| ReadMore | Goes around the whole text and measures it. Without `line-clamp` |
| Badge | A `tone`, not a `variant` |
| Avatar | `name` and `src` |
| StatusDot | Goes around an Avatar. Takes a `status`, not a color |
| Kbd | `keys="mod+k"` for the whole combination. Listens with `onPress` |
| Separator | Takes a word as its child. Adds no space |
| ScrollArea | A `label`, and its padding as `contentClassName`. Its bar is built in |
| Table | `columns` and `rows` as data. Sorts and selects by itself |
| DetailsList | `items` with `label` and `value`. A missing value says "Not set" by itself |
| FileCard | `name` and `size` in bytes. Writes the kind and "2.4 MB" itself |
| ActionBar | A `count` and `onClear`. Always rendered, it comes and goes by itself |
| SwipeActions | Goes around a row and takes `end` and `start` as data |
| SortableList | `items` and a function for a row, without `dnd-kit` |
| VirtualList | `items` and a function that draws one row. Needs a height, and rows without margins |
| InfiniteList | `onMore` returns a promise, and a failed one becomes a line with a button. Rows are your own `<li>`s |
| Carousel | The slides are its children. `controls` is `"dots"` or `"arrows"`, in the middle, never both. No autoplay and no loop |
| Image | `width` and `height` only for the proportion. Its size is that of its parent, or of `className`. `render` takes the `Image` of Next.js |
| MasonryGrid | Goes around the cards, each with a `key`. `minWidth` instead of a number of columns |
| Splitter | Resizable. Two children. `minStart` and `minEnd` are pixels |
| RelativeTime, Countdown | Take a moment, not a distance, and go on by themselves. No `setInterval`, no `date-fns` |
| PageDots | Counts from 0. In a Carousel they are there already |
| Breadcrumb | `items`. Folds them by itself |
| LanguageSelect | Takes codes and knows the names. No flags |
| Sidebar | A `SidebarFrame` around it and the page, and rows that are all `SidebarItem`. No `useSidebar` |
| Header | NavigationMenu with its bar in six shapes and the menu for phones, with the `actions` in both |
| BottomBar | Goes into the layout with `className="md:hidden"`, and its items are links |
| TableOfContents | `items`, or reads the headings itself. What scrolls beside it gets no ScrollBar |
| Stepper | `steps` as data and a `StepperContent` for each. You hold its `value` |
| Skeleton | Goes into a `SkeletonGroup` together with what it stands for |
| Spinner | Only where no `status` and no Skeleton fits. `size` is `"sm"`, `"md"` or `"lg"` |
| LoadingBar | Once in the root layout, with `page={usePathname()}`. No `nprogress` |
| OfflineNotice | Once in the root layout |
| PullToRefresh | `onRefresh` returns a promise. Works on touch only |
| EmptyState | `title`, `description` and `icon`. Its buttons are its children |
| CodeBlock | `code` and `language`, or `files`. Colors them itself, without Shiki |
| Highlight | Takes the text as children and `words` as typed. Finds words without their accents |
| JsonView | The data as `value`, not as text. `depth` levels are open at first |
| LogView | `lines` as texts or as `{ text, level, time }`. Follows the end by itself |
| QRCode | `value`. No dark version of it |
| Prompt | Has files, send and stop. More goes behind its plus with `add`, a microphone is `dictate`, folder and branch go `below` |
| Answer | Takes the whole `text` so far as Markdown: no `react-markdown`, no typewriter effect |
| Thinking | `steps` or `text`. Folds by itself |
| Conversation | Goes around the turns and scrolls by itself: no `scrollIntoView`. Its Prompt goes into `footer` |
| ToolCalls | Takes all calls of one answer with their `status`, and for each the `tool` and its logo or an `icon`. Labels are sentences, not names of functions |
| Sources | Goes around an Answer with `renderLink={sourceLink}` and its `SourceList`. The model writes normal links |
| Branches | Each `content` is a whole Answer. A new answer is one more branch, the old one stays |
| AIApproval | Stands in the conversation, not in a Dialog. `hold` for what cannot be undone, and then no `remember` |
| SuggestedEdits | Takes both whole texts as `before` and `after`. No `diff` package |
| MessageQueue | Directly above a Prompt with `queue` and `className="relative"` |
| PromptIdeas | `into` is the `ref` of the Prompt. `onPick` gets the whole question |
| ModelPicker | Goes into `end` of a Prompt. Real models with the efforts they take, looked up and not from memory. Never "Fast" or "Balanced" in place of a model |
| ContextMeter, ModelScale | Go into `end` of a Prompt, the scale in a Popover. ModelScale is the effort alone |
| AIVoice | `level` is the function that `useVoiceLevel(stream)` gives, not a number in state |
| AnswerFeedback | Goes into `actions` of an Answer |
| UsageCost | At the end of `actions` of an Answer. `cost` in the currency itself, and no sum |
| Confidence | Around the few uncertain words of a text. Three levels, never a percentage |
| TonePicker | `options` from formal to friendly, each with a `sample` sentence |
| AgentHandoff | In the conversation. `status` is `"done"` when the other one has begun, not after a fixed time |
| AIImage, AIVideo | There from the question on, without `src`. No Skeleton that is swapped for an Image |
| LiveCode | Takes the whole `code` so far and follows by itself. Stays when it is finished |
| Transcript | `interim` for what may still change, `time` and `onSeek` for a recording. No player in it |
| AskInPlace | Takes a plain `value`. `onAsk` gives back only the passage, and `onValueChange` comes after Keep |
| AgentCursor | The last thing in a `relative` box. Does nothing itself: act in `onArrive`, stop in `onTakeOver` |
| AIMemory | A Card already. Hold `memories` and `enabled` yourself |
| AgentBoard | `agents` as data. Puts them in order by their `state` |
| Charts | No `recharts`. `BarChart`, `LineChart`, `AreaChart` and `BarList` take rows as `data`, and already have the legend and the numbers |
| Sparkline, StatCard | StatCard is a Card and takes `change` as a share: `0.12`, not `12` |
| DonutChart, Funnel, Gauge, Heatmap | Take amounts and count the shares themselves. The list or the names beside them are the legend |
| Histogram, CohortTable | Take raw values or people, not shares |
| WaterfallChart | `value` is a change, with `total: true` a sum |
| LiveChart | `points` with a time each. Moves by itself between them |
| WorldMap | `data` with two-letter codes. Knows the names of the countries itself |
| Timeline | `items` as data. `state` only for a plan |
| Filters | Holds plain data. Filter the rows with `passes`, or send `writeFilters` to the server |
| Notifications, ActivityLog, WebStatus | Without a ground of their own: into a Card. Hold the data yourself |
| ImageCompare | Two versions of one picture. Different ones stand side by side |
| AI chat, Agent workspace, Voice call, Image studio | Whole screens from data, `h-dvh` or `h-full` inside something. Use one before you build a chat from its parts. What belongs to it goes into `panels` |
| Dashboard, Analytics, Status page | The same. A panel of the Dashboard is a Card already |
| Icons | From `@/components/mystic/icons`, not from `lucide-react` |

## Sites and landing pages

For a page that presents a company, a product or an event to people who do not know it yet. A form or a table on it keeps the other rules.

- **Begin with the subject.** First write in three sentences what people come for, what the product does or is made of, and what of it can be seen. Colors, font and "the first screen" come from them.
- **A whole page.** Six to ten sections down to the footer, in the order people ask: what does it do, can I try it, can I trust it, who uses it, what does it cost.
- **No two sections alike.** Each has the form its content needs: a large picture, two halves, a list over the full width. A number is shown as what it counts. Never the same row of three cards twice, and no small label above every title.
- **Let them try it.** At least one section works, made from the components.
- **Every section moves.** What it shows happens in front of one, also with prices, questions and contact, each in a way of its own. It starts when a good part is in view. What never ends in life, such as orders that come in, goes on, the rest can be played again or moved by hand. Titles and texts do not fade in.
- **Motion from the product.** Things move as the product itself does: a lens finds its focus, a parcel is handed over. What would suit any other product is not there yet.
- **First the cause, then the answer.** Something is pressed or arrives, and what follows comes out of that place: a night is lit, then the price counts. The scene answers too: the boat that was booked lies on the water.
- **One thing stays.** It keeps its place or travels to its new one while the rest changes: the pressed picture becomes that of the next page, the picked days the head of the bill. It is one thing on the way, never two sizes that fade over each other, and passes below the navigation. What is new comes last.
- **One large movement at a time.** It takes 0.5 to 0.8s, then there is a second or more to read. In a row the first takes its time and the others come faster.
- **A story told step by step.** Scrolling chooses the step, half a window for each, back and forth, and so do its titles. The step plays by itself in about a second: tied to the hand it crawls and stays half done. Only a line of progress follows directly. With less motion each step is a finished picture.
- **It answers.** What one points at changes from where the pointer came in, and back when it leaves. Beside a list the new picture pushes the old one out, without those of the rows in between. On touch a press does it.
- **Navigation fits the site.** A bar over the full width for many pages, a floating one over a picture or a strong color, name and links as separate parts, an island for one small product, only name and menu button for a studio or a hotel: the `shape` of Header. Bare words without a ground are rare.
- **It stays at hand.** It stays, or comes back when one scrolls up, with a ground, readable over every section. Where cards of the same color pass below it, a line and a soft shadow keep its edge. What one jumps to stops below it. Only a page with one form lets it go.
- **What is in it.** 56 to 72px high, four to seven words of 14 to 16px, 24 to 32px apart, the one of this place marked, and the main action: quiet while the same one is in view, then in its color. On a phone: name, main action, menu button.
- **A menu shows where it leads.** It opens only where pages lie below a word, with pictures, names and prices, or a preview of what is pointed at. The bar grows into it and the page steps back, or the page itself is the preview. A menu button fills the window, with words of 48 to 128px that each bring a picture and its color. On a phone: large rows that open in place, the action below.
- **Links stay quiet.** In 0.2s a word goes from 70% to full strength or back, takes a color of the site, or gets a faint ground. Choose one for the navigation by the design. No line below every word, and no show. Inside a text a link always has its line.
- **No box waits empty.** What waits for a choice shows an example of what comes.
- **The idea comes back.** What the first screen is made of returns in two or three places. One shape from the subject runs through the page at lines, numbers and pictures, never at the controls.
- **Colors.** Take those of the project, or choose them from the subject. Two ways work: one bold color or two over whole sections, with black or white text and white between them, or a dark or light neutral ground with one or two signal colors. Not gray alone, and not blue or violet on near-black. Put them into the tokens. What is picked, the focus and errors stay as they are.
- **Font.** If the project has none, a modern sans serif of normal width with 500 or 600 for the titles, and the same one for the text. No slab, no script, no poster letters. Not Inter, Poppins, Familjen Grotesk or Bricolage Grotesque. Set the real title in three, and keep one.
- **Sizes.** The title has 56 to 104px, on a phone 34 to 48px, in two or three lines. Sections have 48 to 96px, on a phone 34 to 42px. The line height is about 1, the letters stand closer the larger they are, from -0.04em to -0.06em. Text has 17 to 20px, and nothing one has to read is below 16px, except in the navigation, the components and in a small picture of the product. In a tool, also in its drawing on a phone, 13px is the least.
- **Space.** 96 to 168px from the end of a section to the next title, on a phone about 96px. Where the ground changes, 64 to 96px on each side. 8 to 12px between cards that belong together. A line of text has up to 65 letters.
- **Wide windows.** Only grounds and scenes go to the edge. The main picture runs there too, or ends on the line of the navigation. What one reads and uses is at most 1440px wide in the middle, with 48px or more at its sides, and 24 to 32px inside a large panel. A larger box gets more rows or larger ones, never more air between them, and no box is half empty.
- **A scrollbar of its own.** `<PageScrollBar />` from `@/components/mystic/scroll-area` at the end of `<body>`, never that of the browser. It has the color of the words beside it, or the one in `--mystic-bar-page`.
- **The main action.** What people came to do is on the first screen, the thing itself if it is short: a search, a date, an amount. It has the strongest contrast, and comes back with the prices and at the end.
- **A row of fields is one line.** Fields and button have one height and one middle: on the row, `--mystic-height-button` and `--mystic-radius-button` take the values of the fields. Nothing but an error stands below a single field: a hint goes into it, or into one line below the row.
- **What belongs together lies on one ground.** What one sets stands beside what it changes.
- **Every button can be seen.** A second one has a ground or a line of its own.
- **Each offer stands for itself.** What one chooses between, such as plans, has a ground of its own and a gap to the next, never one shared panel or a bare table. It has its price in large digits and a button of its own, and the buttons stand on one line. What raises the price says by how much before one picks it: "Express, +€12".
- **Compared in columns.** Two to four of a kind that differ in the same few facts stand side by side: a large real picture, the name, one line, a row for each fact with its name at the start and a hairline above, and last a button that takes the choice along. A small offer that goes with them is a card below. On a phone the name of a row stands above its values.
- **Voices.** One real sentence of a customer, large, with name, work and company. None given, none shown.
- **The footer is a scene too.** One last sentence with the main action, the links in groups, the small print, and the name or the material of the first screen, large.
- **Two sides weigh the same.** They begin and end on one line, also when something opens in one of them. Never a title alone beside a long list, such as questions: something that shows the answer stands there. A form on its own gets something beside it that helps, or stands in the middle.

## The first screen

Work it out before the page.

- **Understood in a second.** Picture and title together say what is offered. Show what everybody knows from this kind of product: its screen, the thing itself, the work it makes. No riddle, no play on words, no rare object.
- **One idea.** It comes from what the product does or is made of, and the picture, the movement and the page below all use it.
- **Choose from three.** Write down three that fit, each with what one would see and what would move. Take what shows the most of the product.

| What carries the screen | It fits | What one sees |
|---|---|---|
| The product at work | Software, and any service with a screen | Its real interface, large, doing one job after the other |
| An object | What one owns or holds: a device, a bottle, a card | One to five pieces in real material and light |
| A photograph or a film | Food, travel, places, people | It fills the window and has a calm part for the words |
| The name | A studio, a festival, a brand with a short name | Letters as wide as the window, and one material that acts on them, such as glass or light |
| The works | A studio, a shop, a maker | The works themselves, large and close together. Two or three move |
| A system of shapes | What cannot be seen, such as data or networks | A few simple shapes with one rule that change their form |

- **Real material.** An interface from the components with real data, a photograph, a film, a render or a scene drawn live. A landscape or a thing put together from SVG shapes looks like clip art. If you cannot make a picture, take a direction that needs none.
- **The product at work.** Show three to five cases with names, amounts and times, each to its end and slow enough to read along. One can press a case. The window keeps its size.
- **An object.** It has thickness, a large soft light, and shadows where its parts lie above each other. It leans a few degrees towards the pointer, on a spring, and what one picks beside it comes forward. Simple bodies, cloth and glass can be drawn live with WebGL, all else is a photograph or a render.
- **Draw it live.** What follows the hand is drawn anew each time, never a row of still pictures, which jump.
- **The ground.** One strong color, two or three colors that lie close to each other, or one moving material such as cloth, calm where the words lie. Measure the contrast at its brightest place. Not: a gradient from purple to pink, glowing clouds, a grid that fades out, floating particles.
- **Four things to read.** The navigation, the title, one line and the main action, with a second action beside it at most. The title says in four to ten words what one gets. The words never wait for the scene.
- **Eye level.** The picture decides where things stand: words in its calm part, a panel where it is empty. Title and panel begin on one line. Their middle lies a little above that of the window, at 38 to 46%, with 96px or more below the words of the navigation, on a phone 32px, also for words in the picture. What lies below the title counts with it. In a large window the picture grows too, or the space around it.
- **Words in the picture.** The title may be a part of it, such as letters on a sign, if it stays text and nothing passes before it.
- **A panel that answers.** A small panel with real data may lie on the picture, which shows what one picks in it.
- **It never stands still.** It opens in one or two seconds, and then goes on: the wheel turns, the next case comes in, the cloth flows. A story lasts at least 15 seconds before it begins again. What crosses the window has a calm curve of its own, not the spring. Nothing blinks or bounces. One press pauses the whole page, with a button at each scene that goes on. It rests out of sight, and with reduced motion one sees the finished picture.
- **Nothing in the way.** What swings, opens or passes never covers words, fields or buttons. Try each case.
- **Smooth from the start.** Compile shaders beside the page, with `KHR_parallel_shader_compile`: ask for nothing but `COMPLETION_STATUS_KHR` until it is true, since `LINK_STATUS` stops the page for seconds, and show a still picture of the scene until then. A second scene starts less than a screen away. Draw soft things with gradients, not with blur. What never changes is a finished file, never calculated in the browser. What moves is drawn only while it changes and is in sight, and sizes are read when the window changes, not in each frame.
- **On a phone.** First words and action, then the picture, then the panel. The picture is cut or turned to fit, not made small.
- **Look at it.** Take pictures at the start, after two and six seconds, and on a phone. Is it clear without the words?
- **Measure it.** Run `scripts/measure-page.js`, also at mysticui.com/docs/measure-page.js, on every page of the site, at each size it names, until it finds nothing. Its `measurePage.pauses()` finds where the picture stands still for more than 50ms, over a full round of all that moves, in a new profile. `measurePage.moves()` names the sections in which nothing moves.

## Real content

- **Unkind content.** Try each page with a name of 30 letters, an address of 60 letters without a space, a value that is missing, and with 0, 1 and 1,284 of something. Labels get a third longer in another language.
- **When room runs out.** A title wraps. A secondary line may end in dots, and then the whole text can be read somewhere by touch and by keyboard too, never only in a `title`. An amount, a date or a state is never cut. In a row the text gets `min-w-0`, and `truncate` or `wrap-anywhere`. The icon, the avatar and the button beside it get `shrink-0`.
- **Numbers.** `tabular-nums` where they change or stand below each other. A number and its unit stay on one line. One is "1 member", not "1 members".
- **What a number says.** It names what is counted and over which time: "Orders, last 30 days". What is not known is a dash, never 0, and `null` in the data. A share of nothing is not known either. From 40% to 43% is 3 points more, not 3%.
- **Nothing made up.** No figures, limits, times, customers or features that nobody gave you. Sample data is fine while you build: say in the end which data is only a sample.

## Theme and surface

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
- Never branch on the surface, the density or the theme inside a component. Read the tokens.
- Your own rows and boxes follow the density too: a row is `min-h-(--mystic-height-control)` or has `py-[calc(0.25rem+var(--mystic-half))]`, never `h-12` or `py-1`.
- **A box that has an edge has a ground you can see.** A line around the color it already lies on is an empty drawing. On the page that is `bg-mystic-card`, on a card `bg-mystic-canvas` or `mystic-well`. Never a card on a ground of its own color.
- **Fields and wells follow their ground.** `bg-mystic-canvas` and `bg-mystic-card` do more than paint: a field on the page is lighter than the page, a field on a card is darker than the card, and a well is darker than both. So paint a ground with these two classes, never with `bg-(--mystic-card)`, `background: var(--mystic-card)` or a color of your own. If the ground is painted by another element, put `mystic-on-canvas` or `mystic-on-card` on the one that holds the content. So does an element with its own `data-surface` that has no ground.
- **Edges.** Hairlines stay faint.
- **Light and shadow.** The components of Mystic throw no shadow and have no glow: a hairline and faint inner shadows set them apart, also under the pointer and when they open over the page. Do not add `shadow-md` or `drop-shadow` to them, or to a card, out of habit. Neither is forbidden: what you make yourself may have light or a shadow where it needs one.
- **Overlays.** They render at the end of the page, outside a scoped `data-surface` or `.dark`. Copy both, and a scoped `data-density`, to the overlay. Mystic components do this themselves.

Optional in the root layout: `mystic-page` on the element around everything that is not `position: fixed` makes the page take one step back while a dialog or a drawer is open.

For a page that reads from right to left, `dir="rtl"` on `<html>` is not enough: also wrap the app in `<DirectionProvider direction="rtl">` from `@base-ui/react/direction-provider`, or thumbs, arrow keys and popups go the wrong way.

## Tokens

| Use | Tailwind class | CSS variable |
|---|---|---|
| Page background | `bg-mystic-canvas` | `--mystic-canvas` |
| Card background | `bg-mystic-card` | `--mystic-card` |
| Where one writes, such as a chat. Light in the light theme | `bg-mystic-room` | `--mystic-room` |
| Side panels of it | `bg-mystic-side` | `--mystic-side` |
| Text | `text-mystic-ink` | `--mystic-ink` |
| Secondary text | `text-mystic-mute` | `--mystic-mute` |
| Hairline around a card. Windows takes it away in high contrast, so a line of its own comes then | `shadow-[inset_0_0_0_1px_var(--mystic-edge)] forced-colors:outline-1 forced-colors:-outline-offset-1` | `--mystic-edge` |
| Success and error | `text-mystic-success`, `text-mystic-error` | `--mystic-success`, `--mystic-error` |
| Warning, only for a state such as "Pending" | `text-mystic-warning` | `--mystic-warning` |
| Ground behind what has been picked, such as the chosen rows of a list | `bg-(--mystic-picked)` | `--mystic-picked` |
| Series of a chart, the first one the darkest. Set them to give charts colors of their own | `bg-(--mystic-series-1)` to `5` | `--mystic-series-1` to `5` |
| Space between neighbouring controls | `gap-(--mystic-gap)` | `--mystic-gap` |
| The spring | `ease-mystic duration-(--mystic-duration)` | `--mystic-ease`, `--mystic-duration` |

Sizes. The numbers here and in the guides are those of medium. They change with the density, so use the variable, not the number:

| Variable | Compact, medium, spacious | For |
|---|---|---|
| `--mystic-height-small` | 28, 32, 36px | Small buttons, tabs |
| `--mystic-height-button` | 36, 40, 44px | Buttons, rows of small controls |
| `--mystic-height-control` | 44, 48, 52px | Fields, rows of a table |
| `--mystic-pad` | 14, 16, 18px | Beside the text of a field or a button, and of the label above it |
| `--mystic-pad-small` | 10, 12, 14px | Beside the text of a small button or a row, and inside a card |
| `--mystic-pad-row` | 6, 8, 10px | Above and below the text of a row |
| `--mystic-inset`, `--mystic-indent` | 12, 16px. With a field 28, 0px | Set by `mystic-inset` on a box: its padding, and what plain text takes on top |
| `--mystic-gap` | 8, 12, 16px on deep, 4px more on layered | Between neighbouring controls |
| `--mystic-gap-tools` | 8px on deep, 12px on layered | Between icon buttons that belong together |
| `--mystic-gap-card` | 8, 12, 16px | Between cards and around them |
| `--mystic-step`, `--mystic-half` | -4, 0, 4px and half of it | For a size of your own: `h-[calc(2.25rem+var(--mystic-step))]`. A height takes the step, a side or a corner the half |

Corner variables, by the height of the control or the kind of surface, on medium:

| Variable | Size | For |
|---|---|---|
| `--mystic-radius-key` | 6px | 20px marks such as a checkbox, the thumb of a slider, small badges |
| `--mystic-radius-small` | 12px | 32px controls |
| `--mystic-radius-button` | 16px | 40px controls, rows of a menu |
| `--mystic-radius-control` | 20px | 48px controls, such as text fields. Menus |
| `--mystic-radius-toast` | 24px | Toasts, 56px high |
| `--mystic-radius-card` | 28px | Cards, dialogs and drawers |

These utilities draw the surfaces. They set color, edges and transitions. Size, corner and padding are yours.

- `mystic-plate`: raised. For anything that is pressed. `data-status="success"` or `"error"` colors it, `data-tone="primary"`, `"danger"` or `"ghost"` changes its role, and `data-pressable` adds hover, press and focus. In the light theme it stays white under the pointer, and its hairline gets firmer (deep) or its tray opens (layered). Do not add a gray hover or a shadow to it.
- `mystic-field`: for anything that is typed in or picked from. Goes on a wrapper around the native control, and shows focus by itself. `data-status="success"` or `"error"` colors its edge or tray, `data-disabled` fades it.
- `mystic-well`: carved. For tracks that hold something movable. `data-status="error"` colors its edge. The piece that moves in it is a `mystic-knob`: 4px inside the track, with a corner 4px smaller. Slider, Switch, Tabs and ToggleGroup are made of it.
- `mystic-sheet`: lies above the page. For what opens over other content. A firmer hairline sets it apart, not a shadow. A list or a menu takes a 20px corner, 4px padding, and rows inside with a 16px corner, 36px high. `data-status="success"` or `"error"` colors its tray.
- `mystic-inlay`: for a group of controls that lie on a `mystic-sheet`. The sheet already has a tray, so with this the controls inside do not get their own. `DialogActions`, `DrawerActions` and toasts have it built in.
- `mystic-highlight`: the soft patch behind the row that a click or key would pick. One element that slides from row to row, not a hover color on each row.
- `mystic-badge`: a flat patch behind a word or two that are only read. `data-tone="accent"`, `"success"`, `"warning"` or `"error"` colors it. The Badge component draws it.
- `mystic-note`: a message that lies in the page. `data-tone` colors its tray or, for `"error"`, its line. The Alert component draws it.
- `mystic-tip`: a few words about a button. Dark in both themes, 10px corner, `text-xs/5`.
- `mystic-fade-sides`: for a row that scrolls sideways. Its content dissolves where the row goes on. Call `fadeSides(row)` from `@/components/mystic/list` when it scrolls and when its size changes, and put its surface on an element around it.

Four rules for color:

- **An error never fills anything.** One soft red line around the field (deep) or its tray (layered), and the icon and the message in red. The ground, the label and what was typed keep their colors. Do not put a red background behind a field, a row or a form. Only an action that destroys something, `variant="danger"`, is tinted, and a small Badge.
- **What is picked has no color of its own.** Chosen rows and days lie on `--mystic-picked`, a neutral tone of the theme. The mark, black in the light theme and white in the dark one, says that it is chosen. Do not use blue for a selection, for the focus or for a field that is typed in: those take the neutral tones of the theme. The only blue is what is set to `tone="accent"`, such as a Badge that says New.
- **Contrast.** Text has at least 4.5:1 to its ground, text from 24px on 3:1, and so does every mark or icon that says something by itself. The shades of a chart may be fainter, because its names and values stand beside them. The text colors of Mystic have it on `bg-mystic-canvas` and `bg-mystic-card`, so measure colors of your own, in both themes.
- **Never by color alone.** What a color says also stands there as a word, a sign or a form: an error has its message, a line of a chart its name, a change its plus or minus.

A card is not a plate, unless it is pressed as a whole.

## Building your own parts

A card with a form, on both surfaces and in both themes:

```tsx
<Card title="Invite a teammate" description="They can join as soon as they open the link.">
  <form noValidate className="grid gap-(--mystic-gap)">
    <Input label="Work email" name="email" type="email" autoComplete="email" status={status} message={message} />
    <Button type="submit" fullWidth>Send invite</Button>
  </form>
</Card>
```

What Mystic does not have is built from the "tokens". Here a field with the fixed end of an address, that lines up with Input:

```tsx
<div>
  <div
    className="mystic-field flex h-(--mystic-height-control) items-center rounded-(--mystic-radius-control) pe-(--mystic-pad) text-sm/5"
    data-status={error ? "error" : undefined}
    // The ring is for the keyboard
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

To shake it on an error, call `shake(element)` from `@/lib/mystic-motion` on the `mystic-field` element.

- **Focus.** A 2px line in `--mystic-ring`, 2px away from the control. `mystic-field` and `mystic-plate` with `data-pressable` have it built in. Everything else needs `outline-0 outline-offset-2 outline-(--mystic-ring) focus-visible:outline-2`. Do not fade the color. It is a neutral gray in both themes, above 3:1 contrast.
- **Scrolling.** What scrolls up and down inside a surface shows that it does. Put `<ScrollBar />` from `@/components/mystic/list` right after the part that scrolls, in the same `relative` box, and give that part `[scrollbar-width:none]`. For a menu that stays on the page, pass `quiet`: then it comes with the pointer. The lists and windows of Mystic have it already. For a part of your own there is ScrollArea, which also dissolves the ends. If you build one yourself and nothing in it takes the focus, it needs `tabIndex={0}`, `role="region"`, a name and `overscroll-contain`.
- **Not only under the pointer.** What shows itself with `group-hover` also does so with `group-focus-within`, and on touch it is always there: `pointer-coarse:opacity-100`.
- **What folds comes back from the same place.** The button that folds a panel stays where it is and opens it again, only its label changes. Never put the only one into the panel, where it leaves with it. Where the panel lies over that button, it has a second one.
- **Closed is out of reach.** What is hidden but stays on the page gets `inert`. With opacity alone, Tab still goes into it.

## Motion and icons

- **Motion.** One spring for movement and size. No other easing or bounce for them. Only Progress, Answer, Thinking, ToolCalls, AIVoice, AIImage, AgentHandoff, AgentCursor, LiveChart, CandlestickChart, BarRace, ForecastChart and NetworkGraph move by their own rules, such as a flowing bar and stones that go round each other, because they show work that goes on by itself. So do Marquee, CardStack, Dock, CipherText, ImageReveal and Celebration. TitleAnimations, TextMorph, Transitions, SharedElement, AnimatedTabIcons and DeviceFrame do not. Colors and opacity fade with a plain ease. Nothing jumps, and nothing slows to a stop and starts again. A color changes in place and all at once, it does not run across. Two texts never lie on top of each other, not even on the way: the old one has faded before the new one can be read, and words that travel only go where the same words will stand. Respect `prefers-reduced-motion`.
- **Typed text.** What is typed into a field of Mystic rises into its place, what is deleted falls, and a secret that is shown turns its dots into letters one by one. The fields do that themselves. A text of yours that is shown and hidden uses `turnLetters` from `@/lib/mystic-typing`, not a fade.
- **Opening.** What opens grows out of the control that opened it and goes back into it. If the control stays in view, it comes out from behind it and never covers its label. The rest of the page keeps its place. A drawer comes from an edge of the window instead, and leaves to that edge. Only a dialog or a drawer may let the whole page step back a little, through `mystic-page`.
- **When a page opens.** What is there from the start simply stands there: no cards that fade in one after the other. Only what comes, goes or changes later moves. On a site the first screen may move by itself, see "The first screen".
- **Turned around halfway.** What opens can be closed before it is open, and goes back from where it is, with the speed it has. What a hand lets go of keeps that of the hand. So what opens or switches moves with a transition, never with `@keyframes`. The state changes with the press, and nothing is locked until a motion ends.
- **Held arrow keys.** One press slides the highlight to the next row. While a key is held, it stands on the row at once.
- **Everywhere at once.** What happens shows in the same moment wherever it matters: the row, its count, the total.
- **Icons.** From `@/components/mystic/icons`, 18px, in the color of the text. They play once by themselves in buttons, links, tabs and rows, so no `group-hover` on them. Anything else plays them with `data-icon-trigger`. One set on a screen, and none that loops.

## Loading and results

- **Loading.** Whatever gets its size from the layout keeps it while loading. No control changes its height with its state, and nothing around it moves. Only the message of a field opens its own room below it.
- **How long it takes.** Under a second: nothing. A few seconds: the button shows it. Longer, with a known end: Progress. Longer without one: Progress with `value={null}` and a message that says what is happening. The next page: LoadingBar. A small place where none of these fits, such as a map: Spinner, with words that say what is awaited. The `shape` of Progress follows the task: `"upload"` for what the person sends up, `"stones"` for the files of a list, the line for everything else.
- **More than ten seconds.** Say from the start that people may leave the page: "This takes about two minutes. You can go on working." When it is done, tell them where they are then: in a toast, and in Notifications if they may have closed the app.
- **Content on its way.** Skeleton in the size of what comes, one `SkeletonGroup` for a whole area. For a list that is already there and only changes: `loading` on the Table, which keeps the rows. Never a spinner in the middle of a page.
- **Telling the result.** In the button, if the person is still looking at it. In a toast, if the thing they pressed is gone or the news comes later. Next to the field, if they have to change something there. In an Alert above the content, if it is about the whole form or page and stays true for a while. In a Banner above the header, if it is the same news for everybody on every page. That the connection is gone: OfflineNotice.
- **A toast with a button stays** until it is closed, as an error does. Give it no `duration`. Take it away with `toast.dismiss(id)` when its button makes no sense any more, and give every Undo of one list the same `id`. What people have to know never stands only in a toast that leaves. If you have a bar of your own at the bottom of the window, set its height as `--mystic-below` on `<html>`, and toasts stay above it.
- **Words of an error.** First what happened, then what to do: "The name was not saved. Check your connection and try again." Never only "Something went wrong" or "Invalid", nothing that sounds as if the person was at fault, no "please" and no "sorry". A code goes to the end, and only if support asks for it.
- **Partly done.** When several things are done at once, say how many worked and which did not: "9 invites sent. These 3 were not." The button repeats only those: "Retry 3 invites". If no answer came back, say that it is not confirmed, not that it failed. Say that something worked only when the server has said so.
- **What comes later pushes nothing.** A notice or a section that waits for data has its room from the start, or stands where it moves nothing. Older entries that are loaded above leave what is being read where it is.
- **Nothing to show.** In a Table, its `empty`. Anywhere else an EmptyState in place of the list, in the same Card and as high as the list was, or the page jumps. Its title says what is missing, "No projects yet", and its description how to go on. Where the first one is made, that button is primary. Where a search found nothing, the title names what was typed, and a secondary button clears it. One icon at most, never a drawing.
- **Undo or ask.** If it can be undone, do it at once and offer Undo in a toast. If it cannot, ask first: with ConfirmPopover for one thing on a row or a card, with a Dialog where a lot is lost or it was a row of a Menu that was pressed. The title names what happens, "Delete this project?", never "Are you sure?", and the line below it says what is lost. If more goes with it that nobody can bring back, such as a workspace with all its projects, let people type its name into an Input first. The button stays active, and a wrong name is said at the field.
- **Focus after a removal.** If the button that was pressed disappears with its row, move the focus to the same button of the next row, after the last row to the one before it, and to the heading or the add button if no row is left. A heading takes focus with `tabIndex={-1}` and `outline-none`. The same goes for a row that a filter hides.

## Forms and buttons

- **What is wrong in a form.** Say nothing while it is filled in for the first time. When it is sent, say it at each field, go to the first one, and take a message away as soon as its field is right. Form does all of this. Never keep the button disabled until everything is right.
- **Required or not.** Mark only the fewer ones, in the label: "Phone (optional)" where most are required, "Email (required)" where most are not. If all of them are required, mark none. `required` alone shows nothing.
- **Fields about a person.** Give them `name`, `type` and `autoComplete`, such as `email`, `name`, `street-address` or `one-time-code`. The browser then fills them in, and a phone shows the right keys.
- **Why something cannot be chosen.** An option or a button that is off says why, in its `description` or in a line beside it: "Full. Next free: 15:30".
- **What saves.** A form is saved with its button. A Switch, a ToggleGroup or a single Select outside of a form saves at once. Never both in one form or card.
- **Leaving without saving.** Ask when something was changed, with a Dialog that offers "Keep editing" and "Discard changes", and with `beforeunload` when the tab is closed. Ask nothing when nothing was changed. If saving fails, everything that was typed stays.
- **While saving.** The button that saves shows it with `status="loading"`. Disable a neighbour only if pressing it would do harm. A Cancel that really stops the save stays active.
- **Resetting a form.** A `type="reset"` button, and React itself after `<form action={…}>`, put every control back to its `defaultValue` or `defaultChecked`. A control whose `value` you hold keeps it, so reset your state there. `onValueChange` is not called.
- **One primary button per form, card or dialog.** Everything next to it is secondary or ghost. If a page has several, only the one people come for is primary: on a page of settings "Save", and "Invite" beside its title is secondary. In a Dialog or a Drawer it starts again. A page that is only looked through, such as a list, has no primary button.
- **Labels say what happens.** "Send invite", not "Submit". On success: what is now true, "Invite sent".

## Assistants

- **Talking to an assistant.** One column of `max-w-2xl`. What the person said is a quiet patch at the end of the line, an Answer lies on the page without a bubble, and its Thinking stands above it and stays there. `gap-8` between the turns. Prompt, `sticky bottom-4` under the conversation and as wide as it. Where the conversation fills the window, Conversation does all of this. Between Thinking and the Answer: ToolCalls for what it did, and below them an AIApproval for what it may not do by itself. Below the Answer: its Sources, and in `actions` an AnswerFeedback. A picture, a clip or a file that it makes stands in its place in the conversation from the start: AIImage, AIVideo, LiveCode. When somebody else goes on with the job: AgentHandoff. An empty conversation shows a heading and PromptIdeas.
- **Say that an AI did it.** In a conversation everybody knows. Anywhere else, such as a summary in a card or a value in a table, it says so in words right there: "Written by AI" in a secondary line or a neutral Badge. If only a few cells are from it, mark only those. When a person has changed the text, the words go, and a way back to the first version stays.
- **Say why, where much depends on it.** Advice about money, health or a contract, and everything that is hard to undo, comes with its reason and its Sources beside it, and says what the assistant did not know.
- **Assistants outside of a conversation.** One that changes a text: AskInPlace for the passage somebody selects, SuggestedEdits for changes in several places. One that works on the page itself: AgentCursor, which lets go when the person does something. Several at once: AgentBoard. What it remembers about somebody: AIMemory, on the page of settings. Talks between people: Transcript.

## Before you say it is done

Open the page and look at it. Reading the code does not show these:

1. **In the middle.** What stands in a box is as far from its top as from its bottom. Boxes beside each other are the ones that go wrong.
2. **Nothing left over.** No empty strip at the bottom of a box or on one side of a window, nothing cut off hard, no sideways scrolling of the page.
3. **Every state.** Empty, filled, loading, success, error and disabled. No box changes its height between them, and nothing around it moves.
4. **Both surfaces, both themes, three densities**, unless the project has settled on one.
5. **A phone, 390px wide.** Everything that is pressed takes a press on 44px, also a link in the footer, and what opens fits on the screen.
6. **The keyboard.** Tab reaches everything, the focus is visible and neutral, Esc closes, and the focus goes back to where it came from.
7. **Reduced motion.** Everything still works, and nothing moves.
8. **Round in round.** Where two round shapes lie close in each other, the outer corner is the inner one plus the space between them. Never the same corner twice.
9. **Unkind content.** Long names, a missing value, none and one of something.
10. **On a site.** The first screen shows the offer without words, the page is full to its footer, and `scripts/measure-page.js` finds nothing.
11. **The rules that are broken most:** no shadow or glow out of habit, no blue on what is picked or in focus, no red fill on an error, no gray hover on a light plate, one primary button.

Then send each file you wrote to `check_code` on the mystic-ui MCP server, if it is connected. Say what you did not look at instead of leaving it out. Without a browser that is all of the above.

When you review a page instead of building one: each finding says where, what is there now, what instead and why. The worst comes first, and one cause is one finding. What the project has chosen on purpose is none, and "nothing to fix" is a good answer.
