import { CountrySelect } from "@/components/mystic/country-select"
import { Input } from "@/components/mystic/input"

export default function CountrySelectDemo() {
  return (
    <div className="grid w-full max-w-sm gap-(--mystic-gap)">
      <CountrySelect name="country" first={["TR", "DE", "NL"]} required />
      <Input label="City" name="city" autoComplete="address-level2" />
    </div>
  )
}
