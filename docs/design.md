# Design

**The idea: a quiet app where the messages stand out.** Everything sits on floating panels in soft greys. The only colour is on people.

## Rules

- **Greys for the app, colour for people.** Each person gets a soft avatar colour, worked out from their phone number by `personStyle()`. Don't use these colours for anything else.
- **Both sides have a bubble.** Yours is a little darker, theirs is very light. Always draw them with `Bubble`, `TimeLabel` and `DayLabel`, so the home page, login page and chat look the same.
- **Show, don't explain.** On the pages before login, use a small picture made of real app pieces, or something to try, with one short line. No paragraphs, except on the privacy page.
- **Floating panels.** Use the `panel` class, with a 10px gap around it. No shadows, gradients or decoration.
- **Messages stay in a centred column,** so lines are easy to read on a wide screen.
- **One typeface,** Onest. Normal text is 16px. Headings are semibold, never huge.
- **One main button per screen.** `primary` for it, `quiet` for the rest.
- **Motion only for new messages.** It is off for people who ask their device for less motion.

## Colours

Defined in `fe/src/app/globals.css`. Always use the names, never a hex value in a component.

| Name | Used for |
| --- | --- |
| `page` | The background behind the panels |
| `panel` | Panels |
| `field` | Inputs, quiet buttons, hover in lists |
| `selected` | The open chat, hover on buttons |
| `raised` | The chosen option in a switch |
| `mine`, `theirs` | Message bubbles |
| `text`, `soft` | Main and secondary text. `text` is also the main button |
| `line`, `danger` | Dividers, errors |
| `avatar` | A class, not a colour: a person's own colour |

Dark mode follows the device unless someone picks one in settings. `light-dark()` holds both values of a colour.

## Words

Short and plain. Say what happened and what to do next: "That number and PIN don't match." Never promise something the app can't do.
