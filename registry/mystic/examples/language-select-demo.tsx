import { LanguageSelect } from "@/components/mystic/language-select"

/** For the footer of a public site. Each row is a link to the same page. */
export default function LanguageSelectDemo() {
  return (
    <LanguageSelect
      side="top"
      align="start"
      languages={[
        { code: "en", href: "/" },
        { code: "de", href: "/de" },
        { code: "fr", href: "/fr" },
        { code: "tr", href: "/tr" },
      ]}
    />
  )
}
