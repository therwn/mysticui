# Forms and buttons

- **What is wrong in a form.** Say nothing while it is filled in for the first time. When it is sent, say it at each field, go to the first one, and take a message away as soon as its field is right. Form does all of this. Never keep the button disabled until everything is right: then nobody learns what is missing.
- **While saving.** The button that saves shows it with `status="loading"`. Disable a neighbour only if pressing it would do harm. A Cancel that really stops the save stays active.
- **Resetting a form.** A `type="reset"` button, and React itself after `<form action={…}>`, put every control back to its `defaultValue` or `defaultChecked`. A control whose `value` you hold keeps it, so reset your state there. `onValueChange` is not called.
- **One primary button per form, card or dialog.** Everything next to it is secondary or ghost. If a page has several, only the one people come for is primary: on a page of settings "Save", and "Invite" beside its title is secondary. In a Dialog or a Drawer it starts again. A page that is only looked through, such as a list, has no primary button.
- **Labels say what happens.** "Send invite", not "Submit". On success: what is now true, "Invite sent".
