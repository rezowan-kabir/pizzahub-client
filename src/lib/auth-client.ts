import { createAuthClient } from "better-auth/react";

// Single Better Auth client instance used across the app.
// NEXT_PUBLIC_BASE_URL is inlined at build time by Next.js.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
});

// All helpers are destructured from the SAME instance so they share
// the configured baseURL and session cache.
export const { signIn, signUp, useSession } = authClient;
