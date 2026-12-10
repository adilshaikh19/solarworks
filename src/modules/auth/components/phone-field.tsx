"use client";

import { Phone } from "lucide-react";
import { useState } from "react";
import { IconInput } from "@/components/form/icon-input";
import { Label } from "@/components/ui/label";
import { countries, getCountry } from "@/lib/countries";
import { sanitizePhone, type Country } from "@/lib/phone";

const india = getCountry("IN") ?? countries[0]!;

/** Country picker + phone input. Submits `country` (ISO code) and `phone` (with dial code). */
export function PhoneField() {
  const [country, setCountry] = useState<Country>(india);
  const [phone, setPhone] = useState(india.dialCode);

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="col-span-1 space-y-2">
        <Label htmlFor="register-country" className="text-[13px] font-semibold">
          Country
        </Label>
        <select
          id="register-country"
          name="country"
          value={country.code}
          onChange={(e) => {
            const next = getCountry(e.target.value);
            if (!next) return;
            setCountry(next);
            setPhone(next.dialCode);
          }}
          className="flex h-11 w-full cursor-pointer rounded-xl border border-input bg-muted/50 px-3 py-2 text-sm font-medium focus:border-primary focus:outline-none"
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} ({c.dialCode})
            </option>
          ))}
        </select>
      </div>
      <div className="col-span-2">
        <IconInput
          label="Mobile Number"
          name="phone"
          icon={Phone}
          value={phone}
          onChange={(e) => setPhone(sanitizePhone(country.dialCode, e.target.value))}
          placeholder="Enter mobile number"
          required
        />
      </div>
    </div>
  );
}
