/* The countries and what people type to find them. Their names come from the browser, in every language. CountrySelect
   uses this. */

/** Two letters each, as in ISO 3166. Kosovo has none there, and is XK everywhere. */
export const countryCodes =
  `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW`.split(
    " "
  )

/* What else they are called, where no part of the name says so */
const called: Record<string, string> = {
  AE: "uae",
  BA: "bih",
  CD: "drc congo",
  CI: "ivory coast",
  CZ: "czech republic",
  GB: "uk great britain england scotland wales",
  KP: "north",
  KR: "south",
  MM: "burma",
  MK: "macedonia",
  NL: "holland",
  RU: "russian federation",
  SZ: "swaziland",
  TL: "east timor",
  TR: "turkey turkiye",
  US: "usa america",
  VA: "holy see",
}

/** What a country is called in a language. */
export function countryName(code: string, language: string) {
  try {
    return (
      new Intl.DisplayNames([language], { type: "region" }).of(code) ?? code
    )
  } catch {
    return code
  }
}

export type Country = { code: string; name: string; keywords: string }

/** Those that are asked for, by the alphabet of the language. Its English name finds a country too. */
export function countriesIn(
  language: string,
  codes: readonly string[] = countryCodes
): Country[] {
  const names = (language: string) => {
    try {
      return new Intl.DisplayNames([language], { type: "region" })
    } catch {
      return null
    }
  }
  const [here, english] = [names(language), names("en")]
  const order = new Intl.Collator(language)
  return codes
    .map((code) => ({
      code,
      name: here?.of(code) ?? code,
      keywords: `${code} ${english?.of(code) ?? ""} ${called[code] ?? ""}`,
    }))
    .sort((a, b) => order.compare(a.name, b.name))
}
