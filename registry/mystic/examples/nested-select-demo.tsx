import {
  NestedSelect,
  type NestedOption,
} from "@/components/mystic/nested-select"

const categories: NestedOption[] = [
  {
    value: "kitchen",
    label: "Kitchen",
    options: [
      { value: "knives", label: "Knives" },
      { value: "pots", label: "Pots and pans" },
    ],
  },
  {
    value: "garden",
    label: "Garden",
    options: [
      { value: "chairs", label: "Garden chairs" },
      { value: "grills", label: "Grills" },
    ],
  },
  { value: "gifts", label: "Gift cards" },
]

export default function NestedSelectDemo() {
  return (
    <NestedSelect
      label="Category"
      name="category"
      options={categories}
      className="w-full max-w-sm"
    />
  )
}
