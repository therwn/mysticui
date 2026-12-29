# Tokens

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
| `--mystic-pad` | 14, 16, 18px | Beside the text of a field or a button, and of text among fields |
| `--mystic-pad-small` | 10, 12, 14px | Beside the text of a small button or a row, and inside a card |
| `--mystic-pad-row` | 6, 8, 10px | Above and below the text of a row |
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
- **What is picked has no color of its own.** Chosen rows and days lie on `--mystic-picked`, a neutral tone of the theme. The mark, black in the light theme and white in the dark one, says that it is chosen. Do not use blue for a selection, for the focus or for a field that is typed in: those take the neutral tones of the theme, so nothing turns blue under a press. Text that is selected in a field is neutral too, which the fields do by themselves. The only blue is what is set to `tone="accent"`, such as a Badge that says New.
- **Contrast.** Text has at least 4.5:1 to its ground, text from 24px on 3:1, and so does every mark or icon that says something by itself. The shades of a chart may be fainter, because its names and values stand beside them. The text colors of Mystic have it on `bg-mystic-canvas` and `bg-mystic-card`, so measure colors of your own, in both themes.
- **Never by color alone.** What a color says also stands there as a word, a sign or a form: an error has its message, a line of a chart its name, a change its plus or minus.

A card is not a plate. It is `bg-mystic-card` with a hairline, and the Card component draws it. Only a card that is pressed as a whole is a plate.
