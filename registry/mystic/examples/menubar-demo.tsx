import { MenuItem, MenuSeparator } from "@/components/mystic/menu"
import { Menubar, MenubarMenu } from "@/components/mystic/menubar"

export default function MenubarDemo() {
  return (
    <Menubar label="Document">
      <MenubarMenu label="File">
        <MenuItem shortcut="Ctrl N">New page</MenuItem>
        <MenuItem shortcut="Ctrl O">Open</MenuItem>
        <MenuSeparator />
        <MenuItem shortcut="Ctrl S">Save</MenuItem>
      </MenubarMenu>
      <MenubarMenu label="Edit">
        <MenuItem shortcut="Ctrl Z">Undo</MenuItem>
        <MenuItem shortcut="Ctrl C">Copy</MenuItem>
        <MenuItem shortcut="Ctrl V">Paste</MenuItem>
      </MenubarMenu>
    </Menubar>
  )
}
