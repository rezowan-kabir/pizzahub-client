import type { DBFieldAttribute } from "better-auth";

// ---------------------------------------------------------------------------
// Single source of truth for the PizzaHub user model's additional fields.
//
// - src/lib/auth.ts        -> passes this to `user.additionalFields`
// - src/lib/auth-client.ts -> mirrors it into a type-only client plugin so
//                             `useSession()`/`signUp.email()` are typed with
//                             `role`, `isBlocked`, … on the client.
//
// Security model (enforced server-side in src/lib/auth.ts hooks):
//   - `role` is input at SIGN-UP ONLY (customer | vendor); admin can never be
//     produced by any public flow, and `databaseHooks.user.update.before`
//     strips it from every self-service update.
//   - `isBlocked`, `subscriptionPlan`, `subscriptionExpiresAt` are never
//     client-input at all (`input: false`) and are also stripped on update.
// ---------------------------------------------------------------------------

/** Roles that exist in the system. */
export type Role = "customer" | "vendor" | "admin";

/** Roles a user may pick during public registration. Admin is never listed. */
export const PUBLIC_ROLES = ["customer", "vendor"] as const;
export type PublicRole = (typeof PUBLIC_ROLES)[number];

/** Shape of `session.user` once Better Auth returns it (server or client). */
export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  isBlocked: boolean;
  subscriptionPlan: string;
  subscriptionExpiresAt?: string | Date | null;
}

// `satisfies` (not an annotation) keeps each field's literal `type`, so both
// the server config and the client stub infer precise per-field types.
export const userAdditionalFields = {
  role: {
    type: "string",
    required: false,
    defaultValue: "customer",
    input: true, // accepted at sign-up (clamped to customer|vendor by hook)
    returned: true,
  },
  isBlocked: {
    type: "boolean",
    required: false,
    defaultValue: false,
    input: false, // never accepted from the client
    returned: true,
  },
  subscriptionPlan: {
    type: "string",
    required: false,
    defaultValue: "free",
    input: false,
    returned: true,
  },
  subscriptionExpiresAt: {
    type: "date",
    required: false,
    input: false,
    returned: true,
  },
} satisfies Record<string, DBFieldAttribute>;

/** Role → the dashboard that role is allowed to open. */
export function dashboardPathForRole(role: Role): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "vendor":
      return "/dashboard/vendor";
    case "customer":
      return "/dashboard/customer";
    default:
      return "/dashboard";
  }
}

/** Coerce any raw value into a known role — anything else is `customer`. */
export function normalizeRole(value: unknown): Role {
  return value === "admin" || value === "vendor" ? value : "customer";
}

/**
 * Normalize a raw Better Auth user (server session, API payload, …) into the
 * strongly typed shape pages rely on. Better Auth types additional fields
 * loosely, so this is the single boundary where they become `SessionUser`.
 */
export function toSessionUser(raw: unknown): SessionUser {
  const u = (raw ?? {}) as Record<string, unknown>;
  return {
    id: String(u.id ?? ""),
    name: String(u.name ?? ""),
    email: String(u.email ?? ""),
    image: typeof u.image === "string" ? u.image : null,
    role: normalizeRole(u.role),
    isBlocked: u.isBlocked === true,
    subscriptionPlan:
      typeof u.subscriptionPlan === "string" ? u.subscriptionPlan : "free",
    subscriptionExpiresAt:
      (u.subscriptionExpiresAt as string | Date | null | undefined) ?? null,
  };
}
