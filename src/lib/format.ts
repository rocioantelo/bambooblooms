// Locale + currency are kept central so we can switch them later without
// touching templates.
export const LOCALE = "es-ES";
export const CURRENCY = "EUR";

export function formatPrice(cents: number, currency: string = CURRENCY): string {
  return new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(cents / 100);
}

export function formatDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
