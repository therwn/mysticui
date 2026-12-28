# Where it differs from shadcn/ui

| Component | What to know |
|---|---|
| Button | `variant="danger"`, not `"destructive"`. No `asChild`, no `isLoading`: `status="loading"` |
| ToggleGroup | A segmented control. Takes `options`, without `ToggleGroupItem`, and `multiple` instead of `type` |
| ThemeSwitch | Works without `next-themes` and without a provider. Its script goes into the head of the root layout, see the guide |
| SplitButton | What shadcn builds from ButtonGroup and DropdownMenu. `menu` takes the rows alone |
| ButtonGroup | Goes around Buttons and takes a `label`. For actions only: where one stays pressed it is a ToggleGroup, and with a menu a SplitButton |
| Toolbar | Takes `tools` as groups of data, and folds what has no room. No separator to write |
| CopyButton | Takes the `text` and does the rest: no `navigator.clipboard` and no timer to write |
| LikeButton | `count` is without the own like. Takes a like back when the promise of `onLikedChange` fails |
| FloatingButton | Fixed in the corner by itself. `actions` as data |
| Checkbox, Switch | `label` is built in |
| RadioGroup | Takes `label` and `options`, without `RadioGroupItem` |
| ChoiceCards | What shadcn builds from RadioGroup and Card. `options` with `icon`, `description` and `note`, without an item to write |
| TransferList | `options` and `value` as data. One press moves a row, without selecting first |
| Select | One component that takes `options`, without `SelectTrigger` or `SelectItem` |
| Combobox | The same `options` as Select, without `ComboboxInput` or `ComboboxItem`. `multiple` makes it a multi-select, so there is no tag input to build |
| CountrySelect | Takes two letters and knows names and flags. No list to pass, no flag emojis |
| NestedSelect | What others call a cascader. `options` inside `options`, and the value is the whole way as an array |
| PasswordField, SearchField | Fields of their own, not an Input with a `type`, an icon or a button laid over it |
| CodeField | What shadcn calls InputOTP. One component without slots |
| PhoneField | One field for the code and the number. Speaks in text such as `"+905321234567"` |
| MaskField | Takes a `mask` such as `"00 / 00"` and gives only what was typed, without its signs |
| CurrencyField | Takes and gives a `number` in whole units, or `null`. Writes the currency itself, without a `format` |
| TagField | Takes and gives words. With something to choose from, Combobox with `multiple` |
| Form | No `react-hook-form`, `zod` resolver, `FormField` or `FormMessage`. Fields take part by their `name`, `rules` give a message, `onSubmit` gets `FormData` |
| ColorPicker | A field that holds text such as `"#3b82f6"`. No Popover with a picker in it to build. `variant="detailed"` for editors, and `ColorPanel` has the tools without the field |
| MentionField | A Textarea that takes `options`. Its value is plain text, without ids or HTML in it. `tone` colors the names, and `MentionText` shows the text later |
| EmojiPicker | Hands over a sign and writes nowhere. No `emoji-mart` |
| Signature | Gives a picture as text for an `<img>`, without a canvas or a `ref` to read it from |
| Rating | Takes `label` and gives a number. `Stars` shows an average |
| InlineEdit | Always a field, with `onSave`. No `editing` state, no Save and no Cancel |
| NumberField | Takes and gives a `number`. Its `format` writes units and currencies |
| Slider, Progress | `label` and value are built in. A Slider that goes to both sides of 0 gets `origin={0}` |
| Meter | How full something is, with `parts` for what it is made of. Progress is for work that ends |
| Calendar, DatePicker | Speak in text such as `"2026-12-24"`, never in `Date`. `range`, not `mode` |
| WeekdayPicker | Takes and gives `"mon"` to `"sun"`, never a number. Names and first day follow the language |
| TimePicker | Speaks in text on 24 hours such as `"14:30"`, never in `Date`, and shows it as the language does |
| DurationField | A number of minutes, not a string and not a Date. TimePicker is for a time of day |
| FileUpload | Takes `files` with their progress |
| Dialog | `title` and `description` are props of `DialogContent`, without `DialogHeader` or `DialogTitle` |
| Drawer | The parts of Dialog and a `side`, without `Sheet`, `SheetContent` or `DrawerHeader` |
| Popover | `title` and `description` like Dialog |
| Menu | What shadcn calls DropdownMenu. `MenuSub` and groups take a `label`, rows take `icon` and `shortcut` as props. Every row of a menu has an `icon` or none has: a single one is an `endIcon` |
| Menubar | `MenubarMenu` takes its word as `label`, and the rows of Menu as children. No trigger and no content |
| ContextMenu | A trigger and a content of its own. Its rows are those of Menu |
| Command | Takes `groups` as data, without `CommandInput` or `CommandItem` |
| ConfirmPopover | What people build from AlertDialog for one row. Goes around the Button, and waits for the promise of `onConfirm`. No `open` to hold |
| Tooltip, HoverCard | One component that takes `content` and wraps the button or the link, without a trigger or a content part |
| Tour | Takes `steps` with a selector each, without `driver.js` or a ref on what it shows |
| Toast | `toast()` comes from `@/components/mystic/toast`, not from `sonner` |
| Alert | Takes `title`, `tone` and `action`, without `AlertTitle` or `AlertDescription` |
| Banner | Goes first in the root layout. `remember="name"` closes it for good, without a cookie or an effect |
| Card | Takes `title`, `description` and `action` |
| AccordionItem | Takes `title` |
| ReadMore | Goes around the whole text and measures it. Without `line-clamp`, and without a check how long it is |
| Badge | Takes a `tone`, not a `variant` |
| Avatar | Takes `name` and `src`, without `AvatarImage` or `AvatarFallback` |
| StatusDot | Goes around an Avatar as its parent, not inside it. Takes a `status`, not a color |
| Kbd | Takes `keys="mod+k"` for the whole combination, without `KbdGroup`, and listens with `onPress` |
| Separator | Takes a word as its child. Decides nothing about the space around it |
| ScrollArea | Takes a `label`, and its padding as `contentClassName`. Its bar is built in |
| Table | Takes `columns` and `rows` as data, without `TableRow` or `TableCell`. Sorts and selects by itself |
| DetailsList | Takes `items` with `label` and `value`. A missing value says "Not set" by itself |
| FileCard | Takes `name` and `size` in bytes and writes the kind and "2.4 MB" itself |
| ActionBar | Takes a `count` and `onClear`. Always rendered, it comes and goes by itself |
| SwipeActions | Goes around a row and takes `end` and `start` as data. Never the only way to an action |
| SortableList | Takes `items` and a function for a row, without `dnd-kit` |
| VirtualList | Takes `items` and a function that draws one row. Needs a height, and rows without margins |
| InfiniteList | `onMore` returns a promise, and a failed one becomes a line with a button. Rows are your own `<li>`s |
| Carousel | Takes the slides as children, without `CarouselContent` or `CarouselItem`. `controls` is `"dots"` or `"arrows"`, in the middle and never both. No autoplay and no loop |
| Image | Takes `width` and `height` only for the proportion. Its size on the page is that of its parent, or of `className`. `render` takes the `Image` of Next.js |
| MasonryGrid | Goes around the cards, each with a `key`. `minWidth` instead of a number of columns |
| Splitter | What shadcn calls Resizable. Two children, without a panel or a handle to write. `minStart` and `minEnd` are pixels |
| LiveNumber | Takes a `value` and rolls to it. Does not count up from zero |
| RelativeTime, Countdown | Take a moment, not a distance, and go on by themselves. No `setInterval`, no `date-fns`, no `useEffect` against a hydration warning |
| Tree | Takes `items` as data, without a component for a row |
| Pagination | Takes `page` and `count` |
| PageDots | Counts from 0. In a Carousel they are there already |
| Breadcrumb | Takes `items` and folds them by itself |
| LanguageSelect | Takes codes and knows the names. No flags |
| Sidebar | A `SidebarFrame` around it and the page, and rows that are all `SidebarItem`, without `SidebarProvider`, `SidebarMenu` or `useSidebar` |
| Header | What shadcn calls NavigationMenu, together with the bar around it and the drawer for phones |
| BottomBar | Goes into the layout with `className="md:hidden"`, and its items are links |
| TableOfContents | Takes `items`, or reads the headings itself. No `IntersectionObserver` to write. It shows where you are, so what scrolls beside it gets no ScrollBar |
| Stepper | Takes `steps` as data and a `StepperContent` for each. You hold its `value` |
| Skeleton | Goes into a `SkeletonGroup` together with what it stands for |
| Spinner | Only where nothing else fits: a button has `status`, content a Skeleton. `size` is `"sm"`, `"md"` or `"lg"`, without a class for the size |
| LoadingBar | Once in the root layout, with `page={usePathname()}`. No `nprogress` and no events of the router |
| OfflineNotice | Once in the root layout. Listens to the browser itself |
| PullToRefresh | `onRefresh` returns a promise. Works on touch only, so there is a button for the same thing as well |
| EmptyState | Takes `title`, `description` and `icon`. Its buttons are its children |
| CodeBlock | Takes `code` and `language`, or `files`. Colors them itself, without Shiki |
| Highlight | Takes the text as children and `words` as typed. Finds words without their accents |
| JsonView | Takes the data as `value`, not a text of it. `depth` levels are open at first |
| LogView | Takes `lines` as texts or as `{ text, level, time }`. Follows the end by itself: no scrolling of your own |
| QRCode | Takes `value` and draws an accessible picture. No package to install, and no dark version of it |
| Prompt | The whole field of an assistant, with its files and its send and stop button. More to add goes behind its plus with `add`, a microphone comes with `dictate`, the folder and the branch go `below` |
| Answer | Takes the whole `text` so far as Markdown: no `react-markdown`, no typewriter effect |
| Thinking | Takes `steps` or `text` and folds by itself |
| Conversation | Goes around the turns and scrolls by itself: no `scrollIntoView` and no effect on the messages. Its Prompt goes into `footer` |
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
| UsageCost | At the end of `actions` of an Answer. `cost` in the currency itself, and no sum: it adds up by itself |
| Confidence | Around the few uncertain words of a text. Three levels, never a percentage |
| TonePicker | Takes `options` from formal to friendly, each with a `sample` sentence |
| AgentHandoff | In the conversation. `status` is `"done"` when the other one has begun, not after a fixed time |
| AIImage, AIVideo | There from the question on, without `src`. No Skeleton that is swapped for an Image |
| LiveCode | Takes the whole `code` so far and follows by itself. Stays when it is finished |
| Transcript | `interim` for what may still change, `time` and `onSeek` for a recording. No player in it |
| AskInPlace | Takes a plain `value`. `onAsk` gives back only the passage, and `onValueChange` comes after Keep |
| AgentCursor | The last thing in a `relative` box. Does nothing itself: act in `onArrive`, stop in `onTakeOver` |
| AIMemory | A Card already. Hold `memories` and `enabled` yourself |
| AgentBoard | Takes `agents` as data and puts them in order by their `state` |
| Charts | No `recharts`, no ChartContainer or ChartTooltip. `BarChart`, `LineChart`, `AreaChart` and `BarList` take rows as `data`, and already have the legend and the numbers |
| Sparkline, StatCard | StatCard is a Card already and takes `change` as a share: `0.12`, not `12` |
| DonutChart, Funnel, Gauge, Heatmap | Take amounts and count the shares themselves. The list or the names beside them are the legend |
| LiveChart | Takes `points` with a time each, and moves by itself between them |
| WorldMap | `data` with two-letter codes. Knows the names of the countries itself |
| Timeline | Takes `items` as data. `state` only for a plan, not for what has happened |
| Filters | Holds plain data. Filter the rows with `passes`, or send `writeFilters` to the server |
| Notifications, ActivityLog, WebStatus | Without a ground of their own: into a Card. Hold the data yourself |
| ImageCompare | Two versions of the same picture. Two different ones stand next to each other |
| AI chat, Agent workspace, Voice call, Image studio | Whole screens from data. What belongs to a chat goes into `panels` of AI chat, not into a second column of your own. Use one before you put a chat together from its parts. `h-dvh` by themselves, or `h-full` inside something |
| Dashboard, Analytics, Status page | Whole screens from data as well. A panel of the Dashboard is a Card already |
| Icons | From `@/components/mystic/icons`, such as `BellIcon`, not from `lucide-react` |
