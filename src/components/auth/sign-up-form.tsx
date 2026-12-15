"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2Icon, ImageIcon, EyeIcon, EyeOffIcon } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { signUp } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import { safeCallback } from "@/lib/callback-url";
import { dashboardPathForRole, PUBLIC_ROLES, type PublicRole } from "@/lib/auth-fields";
import { notify } from "@/lib/toast";

// ---------------------------------------------------------------------------
// Sign-up form. The route (src/app/sign-up/page.tsx) is a Server Component
// that reads `searchParams` and passes `callbackURL` down as a prop, so the
// form is fully server-rendered and the callback carried over from /sign-in
// survives account creation.
// ---------------------------------------------------------------------------

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  image?: string;
}

function validate(values: {
  name: string;
  email: string;
  password: string;
  image: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (values.password.length < 6)
    errors.password = "Password must be at least 6 characters.";
  else if (!/[A-Z]/.test(values.password) || !/[a-z]/.test(values.password))
    errors.password =
      "Password needs at least one uppercase and one lowercase letter.";
  if (values.image.trim() && !/^https?:\/\/\S+$/.test(values.image.trim()))
    errors.image = "Profile image must be a valid URL (https://…).";
  return errors;
}

interface SignUpFormProps {
  /** Validated same-origin path to return to after creating the account. */
  callbackURL?: string | null;
}

export function SignUpForm({ callbackURL: rawCallback }: SignUpFormProps) {
  const router = useRouter();
  // Carried over from /sign-in?callbackURL=… (e.g. the pizza being ordered).
  const callbackURL = safeCallback(rawCallback);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [image, setImage] = React.useState("");
  const [role, setRole] = React.useState<PublicRole>("customer");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = { name, email, password, image };
    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(image.trim() ? { image: image.trim() } : {}),
        role,
      });
      if (error) {
        notify.error({
          title: "Could not create account",
          description: error.message,
        });
        return;
      }
      clearAuthToken();
      notify.success({
        title: "Welcome to PizzaHub!",
        description: "Your account has been created.",
      });
      router.push(callbackURL ?? dashboardPathForRole(role));
      router.refresh();
    } catch {
      notify.error({
        title: "Something went wrong",
        description: "Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <Card className="w-full max-w-md border-border bg-card shadow-sm">
        <CardHeader className="space-y-1.5">
          <CardTitle className="font-heading text-2xl tracking-tight">
            Create your account
          </CardTitle>
          <CardDescription>
            Register to order artisan pizzas or start selling as a vendor.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                name="name"
                autoComplete="name"
                placeholder="Ada Lovelace"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p id="name-error" className="text-xs text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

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
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p id="email-error" className="text-xs text-destructive">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={
                    errors.password
                      ? "password-error"
                      : "password-hint"
                  }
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
              {errors.password ? (
                <p id="password-error" className="text-xs text-destructive">
                  {errors.password}
                </p>
              ) : (
                <p id="password-hint" className="text-xs text-muted-foreground">
                  Min. 6 characters with uppercase &amp; lowercase letters.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="image">Profile Image (optional)</Label>
              <div className="flex items-center gap-2">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                  aria-hidden="true"
                >
                  <ImageIcon className="size-4" />
                </span>
                <Input
                  id="image"
                  name="image"
                  type="url"
                  autoComplete="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  aria-invalid={errors.image ? true : undefined}
                  aria-describedby={errors.image ? "image-error" : undefined}
                />
              </div>
              {errors.image && (
                <p id="image-error" className="text-xs text-destructive">
                  {errors.image}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role">Account Role</Label>
              <Select
                value={role}
                onValueChange={(value) => setRole(value as PublicRole)}
              >
                <SelectTrigger id="role" className="w-full">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {PUBLIC_ROLES.map((value) => (
                    <SelectItem key={value} value={value}>
                      {value === "customer"
                        ? "Customer — order pizzas"
                        : "Vendor — sell pizzas"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Admin accounts are created by PizzaHub staff only.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting && (
                <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
              )}
              {submitting ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-1 border-t border-border pt-4 text-sm text-muted-foreground sm:flex-row sm:justify-center">
          <span>Already have an account?</span>
          <Link
            href={
              callbackURL
                ? `/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`
                : "/sign-in"
            }
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
