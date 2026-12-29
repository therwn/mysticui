# Forms and buttons

- **What is wrong in a form.** Say nothing while it is filled in for the first time. When it is sent, say it at each field, go to the first one, and take a message away as soon as its field is right. Form does all of this. Never keep the button disabled until everything is right: then nobody learns what is missing.
- **Required or not.** Mark only the fewer ones, in the label: "Phone (optional)" where most are required, "Email (required)" where most are not. If all of them are required, mark none. `required` alone shows nothing.
- **Fields about a person.** Give them `name`, `type` and `autoComplete`, such as `email`, `name`, `street-address` or `one-time-code`. The browser then fills them in, and a phone shows the right keys.
- **Why something cannot be chosen.** An option or a button that is off says why, in its `description` or in a line beside it: "Full. Next free: 15:30".
- **What saves.** A form is saved with its button. A Switch, a ToggleGroup or a single Select outside of a form saves at once. Never both in one form or card: nobody can tell what is saved already.
- **Leaving without saving.** Ask when something was changed, with a Dialog that offers "Keep editing" and "Discard changes", and with `beforeunload` when the tab is closed. Ask nothing when nothing was changed. If saving fails, everything that was typed stays.
- **While saving.** The button that saves shows it with `status="loading"`. Disable a neighbour only if pressing it would do harm. A Cancel that really stops the save stays active.
- **Resetting a form.** A `type="reset"` button, and React itself after `<form action={…}>`, put every control back to its `defaultValue` or `defaultChecked`. A control whose `value` you hold keeps it, so reset your state there. `onValueChange` is not called.
- **One primary button per form, card or dialog.** Everything next to it is secondary or ghost. If a page has several, only the one people come for is primary: on a page of settings "Save", and "Invite" beside its title is secondary. In a Dialog or a Drawer it starts again. A page that is only looked through, such as a list, has no primary button.
- **Labels say what happens.** "Send invite", not "Submit". On success: what is now true, "Invite sent".
