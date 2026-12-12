import { APIError } from "better-auth/api";
import type { BetterAuthPlugin } from "better-auth";

// ---------------------------------------------------------------------------
// Server-side password policy for PizzaHub:
//   - minimum 6 characters (also enforced natively via
//     `emailAndPassword.minPasswordLength`)
//   - at least one uppercase AND one lowercase letter
//
// The hook wraps the resolved password hasher exactly the way Better Auth's
// own `haveibeenpwned` plugin does (`init` → `context.password.hash`), so it
// runs for EVERY password-setting flow: sign-up, change-password and
// reset-password — not just the registration form.
// ---------------------------------------------------------------------------

export const PASSWORD_RULE_MESSAGE =
  "Password must be at least 6 characters long and include at least one uppercase and one lowercase letter.";

export function meetsPasswordRule(password: string): boolean {
  return (
    password.length >= 6 && /[A-Z]/.test(password) && /[a-z]/.test(password)
  );
}

export const passwordComplexity = (): BetterAuthPlugin => ({
  id: "password-complexity",
  version: "1.0.0",
  init(ctx) {
    const hash = ctx.password.hash;
    return {
      context: {
        password: {
          ...ctx.password,
          async hash(password: string) {
            if (!meetsPasswordRule(password)) {
              throw new APIError("BAD_REQUEST", {
                message: PASSWORD_RULE_MESSAGE,
              });
            }
            return hash(password);
          },
        },
      },
    };
  },
});
