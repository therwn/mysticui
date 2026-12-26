/* Phone numbers as text: "+905321234567", as they are saved and dialled everywhere. PhoneField reads and writes them
   with this. It knows how long a number is and how it is written, not whether somebody answers it. */

export type PhoneCountry = {
  /** Two letters, such as "TR". */
  country: string
  /** Without the plus. */
  code: string
  /** What stands before the number inside the country, and falls away behind the code. */
  trunk: string
  /** How the digits stand together. */
  groups: number[]
  min: number
  max: number
}

/* country:code:trunk:groups:length. Where nobody has written more, the number goes in threes */
const LIST = `
AC:247 AD:376::33:6 AE:971:0:234:8-9 AF:93:0:234:9 AG:1 AI:1 AL:355:0:234:8-9 AM:374:0:233:8 AO:244::333:9 AR:54:0:244:10-11 AS:1
AT:43:0:334:7-13 AU:61:0:333:9 AW:297::34:7 AX:358:0:2322:6-10 AZ:994:0:2322:9 BA:387:0:233:8-9 BB:1 BD:880:0:46:8-10 BE:32:0:3222:8-9
BF:226::2222:8 BG:359:0:234:8-9 BH:973::44:8 BI:257::2222:8 BJ:229::22222:8-10 BL:590:0:3222:9 BM:1 BN:673::34:7 BO:591:0:44:8 BQ:599::34:7-8
BR:55:0:254:10-11 BS:1 BT:975::233:7-8 BW:267::233:7-8 BY:375:80:2322:9 BZ:501::34:7 CA:1 CC:61:0:333:9 CD:243:0:333:9 CF:236::2222:8
CG:242::234:9 CH:41:0:2322:9 CI:225::22222:10 CK:682::23:5 CL:56::144:9 CM:237::12222:9 CN:86:0:344:9-11 CO:57::334:10 CR:506::44:8
CU:53:0:134:8 CV:238::322:7 CW:599::134:7-8 CX:61:0:333:9 CY:357::233:8 CZ:420::333:9 DE:49:0:344:6-11 DJ:253::2222:8 DK:45::2222:8 DM:1 DO:1
DZ:213:0:3222:8-9 EC:593:0:234:8-9 EE:372::44:7-8 EG:20:0:334:8-10 EH:212:0:3222:9 ER:291:0:133:7 ES:34::3222:9 ET:251:0:234:9
FI:358:0:2322:6-10 FJ:679::34:7 FK:500::23:5 FM:691::34:7 FO:298::222:6 FR:33:0:12222:9 GA:241::2222:7-8 GB:44:0:46:9-10 GD:1 GE:995:0:3222:9
GF:594:0:3222:9 GG:44:0:46:9-10 GH:233:0:234:9 GI:350::35:8 GL:299::222:6 GM:220::34:7 GN:224::3222:8-9 GP:590:0:3222:9 GQ:240::333:9
GR:30::334:10 GT:502::44:8 GU:1 GW:245::333:7-9 GY:592::34:7 HK:852::44:8 HN:504::44:8 HR:385:0:234:8-9 HT:509::224:8 HU:36:06:234:8-9
ID:62:0:344:8-12 IE:353:0:234:7-9 IL:972:0:234:8-9 IM:44:0:46:9-10 IN:91:0:55:10 IO:246::34:7 IQ:964:0:334:8-10 IR:98:0:334:10 IS:354::34:7
IT:39::334:6-11 JE:44:0:46:9-10 JM:1 JO:962:0:144:8-9 JP:81:0:244:9-10 KE:254:0:333:9 KG:996:0:333:9 KH:855:0:234:8-9 KI:686::44:8
KM:269::322:7 KN:1 KP:850:0:334:8-10 KR:82:0:244:8-10 KW:965::44:8 KY:1 KZ:7:8:3322:10 LA:856:0:2224:8-10 LB:961:0:233:7-8 LC:1 LI:423::322:7
LK:94:0:234:9 LR:231:0:234:7-9 LS:266::44:8 LT:370:0:323:8 LU:352::333:5-11 LV:371::233:8 LY:218:0:234:8-9 MA:212:0:3222:9 MC:377::2222:8-9
MD:373:0:323:8 ME:382:0:233:8 MF:590:0:3222:9 MG:261:0:2232:9 MH:692::34:7 MK:389:0:233:8 ML:223::2222:8 MM:95:0:234:7-10 MN:976:0:44:8
MO:853::44:8 MP:1 MQ:596:0:3222:9 MR:222::2222:8 MS:1 MT:356::44:8 MU:230::44:7-8 MV:960::34:7 MW:265:0:333:7-9 MX:52::334:10 MY:60:0:234:8-10
MZ:258::234:8-9 NA:264:0:234:8-9 NC:687::222:6 NE:227::2222:8 NF:672::33:6 NG:234:0:334:8-10 NI:505::44:8 NL:31:0:12222:9 NO:47::323:8
NP:977:0:334:8-10 NR:674::34:7 NU:683::34:4-7 NZ:64:0:234:8-10 OM:968::44:8 PA:507::44:7-8 PE:51:0:333:8-9 PF:689::2222:8 PG:675::44:7-8
PH:63:0:334:8-10 PK:92:0:334:9-10 PL:48::333:9 PM:508:0:222:6-9 PR:1 PS:970:0:333:8-9 PT:351::333:9 PW:680::34:7 PY:595:0:333:7-9 QA:974::44:8
RE:262:0:3222:9 RO:40:0:333:9 RS:381:0:234:7-10 RU:7:8:3322:10 RW:250:0:333:9 SA:966:0:234:8-9 SB:677::34:5-7 SC:248::133:7 SD:249:0:234:9
SE:46:0:2322:7-9 SG:65::44:8 SH:290::14:4-5 SI:386:0:233:8 SJ:47::323:8 SK:421:0:333:9 SL:232:0:233:8 SM:378::2222:6-10 SN:221::2322:9
SO:252:0:234:7-9 SR:597::34:6-7 SS:211:0:333:9 ST:239::34:7 SV:503::44:8 SX:1 SY:963:0:333:8-9 SZ:268::44:8 TC:1 TD:235::2222:8 TG:228::2222:8
TH:66:0:234:8-9 TJ:992::234:9 TK:690::22:4-5 TL:670::44:7-8 TM:993:8:2222:8 TN:216::233:8 TO:676::34:5-7 TR:90:0:3322:10 TT:1 TV:688::33:5-6
TW:886:0:333:8-9 TZ:255:0:333:9 UA:380:0:2322:9 UG:256:0:333:9 US:1 UY:598:0:233:8 UZ:998::2322:9 VA:39::334:6-11 VC:1 VE:58:0:334:10 VG:1 VI:1
VN:84:0:2322:9-10 VU:678::34:5-7 WF:681::222:6 WS:685::34:5-7 XK:383:0:233:8 YE:967:0:333:7-9 YT:262:0:3222:9 ZA:27:0:234:9 ZM:260:0:234:9
ZW:263:0:234:8-9`

/** Every country that has a code of its own or shares one. */
export const phoneCountries: PhoneCountry[] = LIST.trim()
  .split(/\s+/)
  .map((entry) => {
    const [country, code, trunk = "", groups = "", length = ""] =
      entry.split(":")
    // North America and the Caribbean dial alike
    if (code === "1")
      return { country, code, trunk: "1", groups: [3, 3, 4], min: 10, max: 10 }
    const [min, max = min] = length.split("-").map(Number)
    return {
      country,
      code,
      trunk,
      groups: [...(groups || "333")].map(Number),
      min: min || 4,
      max: max || 15 - code.length,
    }
  })

const byCountry = new Map(phoneCountries.map((it) => [it.country, it]))

/** Whose code it is, where several countries share one. */
const first: Record<string, string> = {
  "1": "US",
  "7": "RU",
  "39": "IT",
  "44": "GB",
  "47": "NO",
  "61": "AU",
  "212": "MA",
  "262": "RE",
  "358": "FI",
  "590": "GP",
  "599": "CW",
}

export const phoneCountry = (country: string | undefined) =>
  byCountry.get(country?.toUpperCase() ?? "")

/** The country a number belongs to. `near` wins if it has the same code, as the United States and Canada do. */
function countryOf(digits: string, near?: PhoneCountry) {
  if (near && digits.startsWith(near.code)) return near
  for (let length = 3; length > 0; length--) {
    const code = digits.slice(0, length)
    const found =
      phoneCountry(first[code]) ?? phoneCountries.find((it) => it.code === code)
    if (found) return found
  }
}

/**
 * Reads what was typed or pasted, in any notation: "0532 123 45 67", "+90 (532) 123-4567" or "0090532…".
 * Without a code in it, it is a number of the country that is given.
 */
export function readPhone(text: string, near: PhoneCountry) {
  // Digits of other scripts count as well
  const plain = text.replace(/\p{Nd}/gu, (sign) => String(digitOf(sign)))
  let digits = plain.replace(/\D/g, "")
  let country = near
  const abroad = /^\s*\(?\s*(\+|00)/.exec(plain)
  if (abroad) {
    if (abroad[1] === "00") digits = digits.slice(2)
    const found = countryOf(digits, near)
    // The code is not complete yet
    if (!found) return { country: near, digits, open: true }
    country = found
    digits = digits.slice(found.code.length)
  }
  const { trunk, max } = country
  if (trunk && digits.startsWith(trunk) && digits.length > 1)
    digits = digits.slice(trunk.length)
  return { country, digits: digits.slice(0, max), open: false }
}

function digitOf(sign: string) {
  const point = sign.codePointAt(0)!
  // Every script has its ten digits in one row, and the zero is the first that has none before it
  let zero = point
  while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && point - zero < 9)
    zero--
  return point - zero
}

/** The digits in their groups: "532 123 45 67". What is longer than usual stays at the end. */
export function writePhone(digits: string, { groups }: PhoneCountry) {
  const parts: string[] = []
  let at = 0
  groups.forEach((size, index) => {
    const end = index === groups.length - 1 ? digits.length : at + size
    if (at < digits.length) parts.push(digits.slice(at, end))
    at = end
  })
  return parts.join(" ")
}

/** How it is saved: "+905321234567", or an empty text without a number. */
export const phoneValue = (digits: string, { code }: PhoneCountry) =>
  digits ? `+${code}${digits}` : ""

/** Reads what was saved. */
export function parsePhone(value: string, near?: string) {
  const digits = value.replace(/\D/g, "")
  const country = countryOf(digits, phoneCountry(near))
  return country && { country, digits: digits.slice(country.code.length) }
}

/** For reading: "+90 532 123 45 67". */
export function formatPhone(value: string) {
  const phone = parsePhone(value)
  if (!phone) return value
  return `+${phone.country.code} ${writePhone(phone.digits, phone.country)}`
}

/** Whether it is as long as a number of its country has to be. Only a message to it shows that it is real. */
export function isWholePhone(value: string) {
  const phone = parsePhone(value)
  return Boolean(
    phone &&
    phone.digits.length >= phone.country.min &&
    phone.digits.length <= phone.country.max
  )
}
