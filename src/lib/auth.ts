import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { PUBLIC_ROLES, userAdditionalFields, type Role } from "./auth-fields";
import { passwordComplexity } from "./auth-plugins";

// Some connection strings are copied with empty query options
// (e.g. "...&compressors="), which the MongoDB driver rejects at parse time.
// Operate on the query string only so the rest of the URI is never
// re-serialized or altered. Never log the URI.
function sanitizeMongoUrl(url: string): string {
  const queryIndex = url.indexOf("?");
  if (queryIndex === -1) return url;
  const base = url.slice(0, queryIndex);
  const params = url
    .slice(queryIndex + 1)
    .split("&")
    .filter((param) => {
      const eqIndex = param.indexOf("=");
      return eqIndex > 0 && param.slice(eqIndex + 1).trim().length > 0;
    });
  if (params.length === 0) return base;
  return `${base}?${params.join("&")}`;
}

const client = new MongoClient(
  sanitizeMongoUrl(process.env.MONGODB_URL as string)
);
const db = client.db();

// Public origin of this Next.js app. Doubles as the JWT `iss`/`aud` claim —
// the Express backend verifies these against AUTH_ISSUER / AUTH_AUDIENCE
// (pizzahub-server/.env), so keep the values in sync if this ever changes.
const baseURL =
  process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

// Google OAuth — only registered when credentials exist so the rest of the
// auth stack works without them (manual setup: Google Cloud Console, see
// .env.example). Users signing in through Google always get the customer
// role (see databaseHooks below).
const googleCredentials =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      }
    : undefined;

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  baseURL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  ...(googleCredentials ? { socialProviders: googleCredentials } : {}),
  user: {
    additionalFields: userAdditionalFields,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh the expiry once a day
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          // OAuth callbacks (/callback/google…) never pass a role — always
          // customer. Email/password sign-up may only ever select customer or
          // vendor; anything else (admin, crafted payloads) becomes customer.
          const isOAuthCallback = Boolean(ctx?.path?.startsWith("/callback/"));
          const requested =
            typeof user.role === "string" ? user.role : "customer";
          // Clamp: only customer|vendor survive, and only for the
          // email/password flow — OAuth always lands on customer.
          const role: Role =
            !isOAuthCallback &&
            (PUBLIC_ROLES as readonly string[]).includes(requested)
              ? (requested as Role)
              : "customer";

          return {
            data: {
              ...user,
              role,
              isBlocked: false,
              subscriptionPlan: "free",
              subscriptionExpiresAt: null,
            },
          };
        },
      },
      update: {
        before: async (data, ctx) => {
          // Protected fields may never be changed through self-service
          // updates (role/isBlocked/subscription*).
          //
          // IMPORTANT: with-hooks.mjs MERGES this hook's result over the
          // incoming update (`{ ...actualData, ...result.data }`), so keys
          // cannot be stripped by deletion — they must be OVERWRITTEN with
          // the account's current database values. Anything we let through
          // here lands in MongoDB verbatim.
          const protectedKeys = [
            "role",
            "isBlocked",
            "subscriptionPlan",
            "subscriptionExpiresAt",
          ] as const;
          const present = protectedKeys.filter((key) => key in data);
          if (present.length === 0) return;

          // Validate against the authenticated session's own account; an
          // update we cannot attribute to a session is rejected outright.
          const userId = ctx?.context.session?.user?.id;
          const current =
            ctx && userId
              ? await ctx.context.internalAdapter.findUserById(userId)
              : null;
          if (!current) return false;

          const currentValues = current as Record<string, unknown>;
          const safe: Record<string, unknown> = { ...data };
          for (const key of present) {
            // Keep whatever is stored (fallbacks cover legacy accounts
            // created before these fields existed).
            safe[key] =
              currentValues[key] ??
              (key === "role"
                ? "customer"
                : key === "isBlocked"
                  ? false
                  : key === "subscriptionPlan"
                    ? "free"
                    : null);
          }
          return { data: safe };
        },
      },
    },
    session: {
      create: {
        before: async (session, ctx) => {
          // Blocked accounts cannot obtain new sessions (login included).
          // findUserById returns the base User type — additional fields like
          // isBlocked are present at runtime, so narrow them here.
          const user = ctx
            ? await ctx.context.internalAdapter.findUserById(session.userId)
            : null;
          if (user && (user as { isBlocked?: boolean }).isBlocked) {
            return false;
          }
        },
      },
    },
  },
  plugins: [
    passwordComplexity(),
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          role: user.role,
          email: user.email,
          name: user.name,
          image: user.image ?? null,
        }),
      },
    }),
  ],
});
