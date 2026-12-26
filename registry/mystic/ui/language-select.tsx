"use client"

import * as React from "react"

import { useLanguage } from "@/lib/mystic-language"
import { Button } from "@/components/mystic/button"
import { Combobox } from "@/components/mystic/combobox"
import { useFormReset } from "@/components/mystic/field"
import { GlobeIcon } from "@/components/mystic/icons"
import {
  Menu,
  MenuContent,
  MenuLink,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/mystic/menu"

type Language = {
  /** As in the `lang` of a page: "en", "pt-BR". */
  code: string
  /** The same page in that language. With it the rows are links, which search engines follow too. */
  href?: string
  /** How it calls itself. Without it the browser knows. */
  name?: string
}

type LanguageSelectProps = {
  languages: readonly (string | Language)[]
  /** Without it, the `lang` of the page. */
  value?: string
  onValueChange?: (code: string) => void
  /** A button for a header or a footer, or a field that can be searched, for a form or a long list. */
  shape?: "button" | "field"
  /** Its name for screen readers, and the label of the field. */
  label?: string
  /** Only the globe, where there is little room. */
  iconOnly?: boolean
  variant?: "secondary" | "ghost"
  size?: "sm" | "md"
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
  /** Sends the choice with a form. Only as a field. */
  name?: string
  className?: string
}

/** Every language by its own name, because whoever looks for it may not read the page. */
function LanguageSelect({
  languages,
  value,
  onValueChange,
  shape = "button",
  label = "Language",
  iconOnly = false,
  variant = "ghost",
  size = "md",
  side = "bottom",
  align = "end",
  name,
  className,
}: LanguageSelectProps) {
  const page = useLanguage()
  const [inner, setInner] = React.useState<string>()
  const field = React.useRef<HTMLButtonElement>(null)
  useFormReset(field, () => setInner(undefined))
  const rows = languages.map((language) =>
    typeof language === "string" ? { code: language } : language
  ) as Language[]
  const asked = value ?? inner ?? page
  // A page in "en-GB" is one in "en" when there is only that
  const current =
    rows.find(({ code }) => code === asked) ??
    rows.find(({ code }) => base(code) === base(asked))

  const choose = (code: string) => {
    setInner(code)
    onValueChange?.(code)
  }
  const faces = rows.map(({ code, href, name: own }) => {
    const itself = own ?? nameOf(code, code)
    const here = nameOf(code, page)
    return {
      code,
      href,
      itself,
      here: plainly(here) === plainly(itself) ? undefined : here,
    }
  })

  if (shape === "field")
    return (
      <Combobox
        ref={field}
        label={label}
        name={name}
        value={current?.code ?? null}
        onValueChange={(code) => {
          if (code) choose(code)
        }}
        options={faces.map(({ code, itself, here }) => ({
          value: code,
          label: itself,
          description: here,
          keywords: code,
        }))}
        className={className}
      />
    )

  const shown = faces.find(({ code }) => code === current?.code)
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            data-slot="language-select"
            variant={variant}
            size={size}
            icon={<GlobeIcon />}
            aria-label={shown ? `${label}: ${shown.itself}` : label}
            className={className}
          >
            {iconOnly ? undefined : (
              <span lang={shown?.code}>{shown?.itself ?? label}</span>
            )}
          </Button>
        }
      />
      <MenuContent side={side} align={align}>
        {rows.some(({ href }) => href) ? (
          faces.map(({ code, href, itself, here }) => (
            <MenuLink
              key={code}
              href={href}
              hrefLang={code}
              current={code === current?.code}
              description={here}
              onClick={() => choose(code)}
            >
              <span lang={code}>{itself}</span>
            </MenuLink>
          ))
        ) : (
          <MenuRadioGroup value={current?.code} onValueChange={choose}>
            {faces.map(({ code, itself, here }) => (
              <MenuRadioItem
                key={code}
                value={code}
                closeOnClick
                description={here}
              >
                <span lang={code}>{itself}</span>
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        )}
      </MenuContent>
    </Menu>
  )
}

const base = (code: string) => code.split("-")[0].toLowerCase()
const plainly = (name: string) => name.toLowerCase()

/** What a language is called in another one, with a capital at the start: a list looks odd without. */
function nameOf(code: string, language: string) {
  try {
    const name =
      new Intl.DisplayNames([language], { type: "language" }).of(code) ?? code
    return name.charAt(0).toLocaleUpperCase(language) + name.slice(1)
  } catch {
    return code
  }
}

export { LanguageSelect, type Language, type LanguageSelectProps }
