"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2Icon, EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import { safeCallback } from "@/lib/callback-url";
import { notify } from "@/lib/toast";

// ---------------------------------------------------------------------------
// Sign-in form. The route (src/app/sign-in/page.tsx) is a Server Component
// that reads `searchParams` and passes `callbackURL` down as a prop, so the
// form is fully server-rendered (no client-only search params bailout) and
// the order flow can return the user to the pizza they came from.
// ---------------------------------------------------------------------------

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.09A11.99 11.99 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.19 7.19 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4.01-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.28 6.62l4.01 3.09C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </svg>
  );
}

interface SignInFormProps {
  /** Validated same-origin path to return to after signing in. */
  callbackURL?: string | null;
}

export function SignInForm({ callbackURL: rawCallback }: SignInFormProps) {
  const router = useRouter();
  // Order flow: /sign-in?callbackURL=/menu/<id> returns the user to the item.
  const callbackURL = safeCallback(rawCallback);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = React.useState(false);
  const [googlePending, setGooglePending] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { error: signInError } = await signIn.email({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(signInError.message);
        notify.error({
          title: "Sign in failed",
          description: signInError.message,
        });
        return;
      }
      clearAuthToken();
      // Server-side guards route each role to its own dashboard — unless a
      // callback (e.g. the pizza we came from) was requested.
      router.push(callbackURL ?? "/dashboard");
      router.refresh();
    } catch {
      const message = "Please check your connection and try again.";
      setError(message);
      notify.error({ title: "Something went wrong", description: message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setError(undefined);
    setGooglePending(true);
    try {
      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: callbackURL ?? "/dashboard",
      });
      if (googleError) {
        notify.error({
          title: "Google sign-in failed",
          description: googleError.message,
        });
        setGooglePending(false);
      }
      // On success the browser navigates away to Google's consent screen.
    } catch {
      notify.error({
        title: "Google sign-in failed",
        description: "Please try again.",
      });
      setGooglePending(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <Card className="w-full max-w-md border-border bg-card shadow-sm">
        <CardHeader className="space-y-1.5">
          <CardTitle className="font-heading text-2xl tracking-tight">
            Welcome back
          </CardTitle>
          <CardDescription>
            Sign in to continue to your PizzaHub account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogle}
            disabled={googlePending}
            aria-busy={googlePending}
          >
            {googlePending ? (
              <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleIcon />
            )}
            {googlePending ? "Redirecting…" : "Continue with Google"}
          </Button>

          <div className="relative" aria-hidden="true">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                or sign in with email
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={error ? true : undefined}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <span className="text-xs text-muted-foreground">
                  {/* TODO(phase-6): wire password reset flow */}
                  <Link
                    href="/sign-in"
                    className="hover:text-foreground"
                    aria-disabled="true"
                  >
                    Forgot password?
                  </Link>
                </span>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOffIcon className="size-4" aria-hidden="true" />
                  ) : (
                    <EyeIcon className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting && (
                <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
              )}
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-1 border-t border-border pt-4 text-sm text-muted-foreground sm:flex-row sm:justify-center">
          <span>New to PizzaHub?</span>
          <Link
            href={
              callbackURL
                ? `/sign-up?callbackURL=${encodeURIComponent(callbackURL)}`
                : "/sign-up"
            }
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
