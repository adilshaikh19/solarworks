export type Country = { name: string; code: string; dialCode: string };

/** India and US/Canada use 10-digit numbers; other countries accept 7-12. */
const isTenDigit = (dialCode: string) => dialCode === "+91" || dialCode === "+1";

/** Keeps the dial code as an un-deletable prefix and strips non-digits past the length limit. */
export function sanitizePhone(dialCode: string, input: string): string {
  if (!input.startsWith(dialCode)) return dialCode;
  const digits = input.slice(dialCode.length).replace(/\D/g, "");
  return dialCode + digits.slice(0, isTenDigit(dialCode) ? 10 : 12);
}

/** Returns an error message, or null when the number is valid for the country. */
export function phoneError(dialCode: string, phone: string): string | null {
  const digits = phone.slice(dialCode.length);
  const ok = isTenDigit(dialCode) ? /^\d{10}$/.test(digits) : /^\d{7,12}$/.test(digits);
  if (ok) return null;
  return `Please enter a valid phone number (${isTenDigit(dialCode) ? "10 digits required" : "7-12 digits required"})`;
}
