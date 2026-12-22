export const UA_PHONE_PREFIX = "+380";
const UA_NATIONAL_LENGTH = 9;

// Extracts the 9 national digits (after +380) from any user input:
// "+380 (67) 123 45 67", "380671234567", "0671234567", "+38 067 ...".
export function getUaNationalDigits(raw: string | null | undefined): string {
  const value = (raw ?? "").trim();
  let digits: string;

  if (value.startsWith(UA_PHONE_PREFIX)) {
    digits = value.slice(UA_PHONE_PREFIX.length).replace(/\D/g, "");
  } else {
    digits = value.replace(/\D/g, "");
    if (digits.startsWith("380")) digits = digits.slice(3);
    else if (digits.startsWith("80")) digits = digits.slice(2);
  }

  // Ukrainian national numbers never start with 0 ("067…" → "67…").
  return digits.replace(/^0+/, "").slice(0, UA_NATIONAL_LENGTH);
}

// "+380 (67) 123 45 67", built up progressively while typing.
export function formatUaPhone(raw: string | null | undefined): string {
  const d = getUaNationalDigits(raw);
  let out = `${UA_PHONE_PREFIX} `;
  if (d.length === 0) return out;

  out += `(${d.slice(0, 2)}`;
  if (d.length > 2) out += `) ${d.slice(2, 5)}`;
  if (d.length > 5) out += ` ${d.slice(5, 7)}`;
  if (d.length > 7) out += ` ${d.slice(7, 9)}`;
  return out;
}

export function isValidUaPhone(raw: string | null | undefined): boolean {
  return getUaNationalDigits(raw).length === UA_NATIONAL_LENGTH;
}

// Canonical form for storage: "+380671234567".
export function normalizeUaPhone(raw: string | null | undefined): string {
  return UA_PHONE_PREFIX + getUaNationalDigits(raw);
}
