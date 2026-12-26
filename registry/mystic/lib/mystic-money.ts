/*
 * Amounts of money while they are typed. In between they are plain text such as "1234.5", so nothing that was typed
 * gets lost: "12." and "12.0" are the same number, but not the same text.
 */

export type MoneySigns = {
  language: string
  /** Between the whole and its parts, such as "." or ",". */
  decimal: string
  /** How many digits come after it. None for the yen. */
  digits: number
  symbol: string
  /** The symbol stands before the number. */
  before: boolean
  /** What stands between the two: nothing, or a space. */
  space: string
}

/** How a language writes a currency. */
export function moneySigns(language: string, currency: string): MoneySigns {
  const format = new Intl.NumberFormat(language, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    numberingSystem: "latn",
  })
  const parts = format.formatToParts(1.5)
  const at = parts.findIndex(({ type }) => type === "currency")
  const before = at < parts.findIndex(({ type }) => type === "integer")
  const beside = parts[before ? at + 1 : at - 1]
  const plain = new Intl.NumberFormat(language, { numberingSystem: "latn" })
  return {
    language,
    decimal:
      plain.formatToParts(1.5).find(({ type }) => type === "decimal")?.value ??
      ".",
    digits: format.resolvedOptions().maximumFractionDigits ?? 2,
    // Some languages add signs that only turn the direction of the text
    symbol: parts[at].value.replace(/[\u200e\u200f]/g, ""),
    before,
    space:
      beside?.type === "literal" && beside.value.trim() === "" ? "\u00a0" : "",
  }
}

const MOST = 13

/** Keeps what an amount can be. `text` has "." for the decimal sign and nothing between the thousands. */
function tidy(text: string, digits: number) {
  const [whole, ...parts] = text.split(".")
  const start = whole.replace(/^0+(?=\d)/, "").slice(0, MOST)
  if (!parts.length || !digits) return start
  return `${start || "0"}.${parts.join("").slice(0, digits)}`
}

/** What the field says, after a key. */
export function readMoney(text: string, signs: MoneySigns) {
  const plain = [...text]
    .map((sign) => (sign === signs.decimal ? "." : /\d/.test(sign) ? sign : ""))
    .join("")
  return tidy(plain, signs.digits)
}

/** An amount that was copied from somewhere, and may be written as in another country. */
export function guessMoney(text: string, signs: MoneySigns) {
  const plain = text.replace(/[^\d.,]/g, "").replace(/[.,]+$/, "")
  const last = Math.max(plain.lastIndexOf("."), plain.lastIndexOf(","))
  if (last < 0) return tidy(plain, signs.digits)
  const sign = plain[last]
  const other = sign === "." ? "," : "."
  const alone = plain.indexOf(sign) === last
  const behind = plain.length - last - 1
  const parts =
    alone && (plain.includes(other) || behind !== 3 || sign === signs.decimal)
  const whole = plain.slice(0, parts ? last : undefined).replace(/\D/g, "")
  return tidy(parts ? `${whole}.${plain.slice(last + 1)}` : whole, signs.digits)
}

/** With its groups, and with as many decimals as there are. */
export function writeMoney(amount: string, signs: MoneySigns) {
  if (!amount) return ""
  const [whole, parts] = amount.split(".")
  const groups = new Intl.NumberFormat(signs.language, {
    numberingSystem: "latn",
  }).format(Number(whole))
  return parts === undefined ? groups : `${groups}${signs.decimal}${parts}`
}

/** All its decimals, for an amount that is not being typed any more. */
export function fillMoney(amount: string, digits: number) {
  if (!amount || !digits) return amount
  const [whole, parts = ""] = amount.split(".")
  return `${whole}.${parts.padEnd(digits, "0")}`
}

export const amountOf = (value: number | null | undefined, digits: number) =>
  value === null || value === undefined || !Number.isFinite(value)
    ? ""
    : Math.abs(value).toFixed(digits)

export const numberOf = (amount: string) => (amount ? Number(amount) : null)
