import { createAuthClient } from "better-auth/react";
import type { BetterAuthClientPlugin } from "better-auth";
import { userAdditionalFields } from "./auth-fields";

// Type-only stub: mirrors the server's `user.additionalFields` schema so the
// client sees `role`, `isBlocked`, `subscriptionPlan`, … on
// `useSession().data.user` and `signUp.email({ role })`.
// Better Auth's documented contract for `$InferServerPlugin`: "only used for
// type inference. don't pass the actual plugin" — it carries no runtime code.
const userFieldsForTypes = {
  id: "pizzahub-user-fields",
  $InferServerPlugin: {
    schema: { user: { fields: userAdditionalFields } },
  },
} satisfies BetterAuthClientPlugin;

// Single Better Auth client instance used across the app.
// NEXT_PUBLIC_BASE_URL is inlined at build time by Next.js.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  plugins: [userFieldsForTypes],
});

// All helpers are destructured from the SAME instance so they share
// the configured baseURL and session cache.
export const { signIn, signUp, signOut, useSession, getSession } = authClient;
