// Єдина канонічна адреса сайту (з www — саме на неї редиректить домен без www)
export const SITE_URL = "https://www.pumplabua.shop";

export const productUrl = (slug: string) => `${SITE_URL}/product/${slug}`;

// Дата, до якої дійсна ціна в розмітці: завжди рік від поточної дати
export function priceValidUntil(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

function hasValidCheckDigit(code: string): boolean {
  const digits = code.split("").map(Number);
  const check = digits.pop()!;
  const sum = digits
    .reverse()
    .reduce((acc, n, i) => acc + n * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === check;
}

// Штрихкод (GTIN-8/12/13/14) в кінці назви товару, напр. "... 100 vcaps 733739035578".
// Внутрішні коди магазину (префікс 20–29 для GTIN-13) не є справжніми GTIN.
export function extractGtin(name: string): string | undefined {
  const match = name.trim().match(/(?:^|\s)(\d{8}|\d{12,14})$/);
  if (!match) return undefined;
  const code = match[1];
  if (code.length === 13 && code.startsWith("2")) return undefined;
  return hasValidCheckDigit(code) ? code : undefined;
}
