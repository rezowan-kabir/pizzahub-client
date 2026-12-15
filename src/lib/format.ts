// Formatting helpers shared by server and client components.

/** BDT currency: 620 → "৳620", 12500 → "৳12,500". */
export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString("en-US")}`;
}

/**
 * Parse a date WITHOUT timezone drift. `YYYY-MM-DD` (delivery dates are
 * date-only on purpose) is read as a local calendar day; anything else goes
 * through the normal Date parser.
 */
function parseDate(value: string | number | Date): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === "number") {
    const fromNumber = new Date(value);
    return Number.isNaN(fromNumber.getTime()) ? null : fromNumber;
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (match) {
    const [, y, m, d] = match;
    const local = new Date(Number(y), Number(m) - 1, Number(d));
    return Number.isNaN(local.getTime()) ? null : local;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Date → "14 Dec 2026" (or "—" when missing/invalid). */
export function formatDate(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === "") return "—";
  const date = parseDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Timestamp → "14 Dec 2026, 15:04" (or "—"). */
export function formatDateTime(
  value: string | number | Date | null | undefined
): string {
  if (value === null || value === undefined || value === "") return "—";
  const date = parseDate(value);
  if (!date) return "—";
  return `${formatDate(date)}, ${date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

/** Today as `YYYY-MM-DD` in the browser's local timezone (order form). */
export function todayIsoDate(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
