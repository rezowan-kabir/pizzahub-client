// Shared validation for `callbackURL` query params (sign-in ↔ sign-up ↔
// menu item pages). Only same-origin absolute paths are honoured — never
// "//host" and never "http://…", so a crafted link can never redirect the
// browser off-site after authentication.

/** Only same-origin absolute paths are honoured (never //host or http://…). */
export function safeCallback(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/** Read + validate `callbackURL` from a Next.js `searchParams` object. */
export function readCallbackParam(
  params: Record<string, string | string[] | undefined>
): string | null {
  return safeCallback(first(params?.callbackURL));
}
