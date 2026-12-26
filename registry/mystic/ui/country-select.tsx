"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { countriesIn } from "@/lib/mystic-countries"
import { useLanguage } from "@/lib/mystic-language"
import { Combobox, type ComboboxProps } from "@/components/mystic/combobox"

/* All flags together are 40 kB on the way, so they come when the first one is needed, and once */
let flags: Record<string, string> | undefined
let asked = false
const waiting = new Set<() => void>()

function subscribe(onChange: () => void) {
  waiting.add(onChange)
  if (!asked) {
    asked = true
    import("country-flag-icons/string/3x2").then(
      (all) => {
        flags = {}
        for (const [code, drawing] of Object.entries(all))
          flags[code] =
            `url("data:image/svg+xml,${encodeURIComponent(String(drawing))}")`
        waiting.forEach((tell) => tell())
      },
      () => {
        // Without a line there are only the names. The next field asks again
        asked = false
      }
    )
  }
  return () => {
    waiting.delete(onChange)
  }
}

/** The flag of a country, 20 by 14 pixels. Never alone: its name stands beside it. */
function Flag({ country, className }: { country: string; className?: string }) {
  const drawing = React.useSyncExternalStore(
    subscribe,
    () => flags?.[country],
    () => undefined
  )
  return (
    <span
      data-slot="flag"
      aria-hidden="true"
      className={cn(
        "relative block h-3.5 w-5 shrink-0 overflow-clip rounded-[3px] bg-mystic-ink/8 after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--mystic-swatch-edge)]",
        className
      )}
    >
      {drawing ? (
        <span
          className="block size-full bg-cover bg-center forced-color-adjust-none"
          style={{ backgroundImage: drawing }}
        />
      ) : null}
    </span>
  )
}

type CountrySelectProps = Omit<
  Extract<ComboboxProps<string>, { multiple?: false }>,
  "options" | "find" | "startAt" | "mark" | "multiple" | "label"
> & {
  label?: React.ReactNode
  /** Two letters each, such as "TR". Without them, all countries. */
  countries?: readonly string[]
  /** Those that most people choose. They come first. */
  first?: readonly string[]
  /** The language of the names. Without it, that of the page. */
  locale?: string
}

/** A country, found by its name in the language of the page, in English or by its letters. */
function CountrySelect({
  label = "Country",
  countries,
  first,
  locale,
  empty = "No country with this name",
  ...props
}: CountrySelectProps) {
  const language = useLanguage(locale)
  const codes = countries?.join()
  const ahead = first?.join()
  const options = React.useMemo(() => {
    const top = ahead?.split(",") ?? []
    const place = (code: string) =>
      top.includes(code) ? top.indexOf(code) : top.length
    return countriesIn(language, codes?.split(","))
      .map(({ code, name, keywords }) => ({
        value: code,
        label: name,
        keywords,
        icon: <Flag country={code} />,
      }))
      .sort((a, b) => place(a.value) - place(b.value))
  }, [language, codes, ahead])

  return <Combobox label={label} options={options} empty={empty} {...props} />
}

export { CountrySelect, Flag, type CountrySelectProps }
