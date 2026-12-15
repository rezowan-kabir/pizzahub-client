"use client";

import * as React from "react";
import { Loader2Icon, KeyRoundIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { PASSWORD_RULE_MESSAGE } from "@/lib/auth-plugins";
import { notify } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ---------------------------------------------------------------------------
// Change password — Better Auth POST /api/auth/change-password.
//
// Client validation mirrors the server policy exactly (auth-plugins.ts):
// ≥6 characters with at least one uppercase and one lowercase letter; the
// server hook re-checks on every password-setting flow, so this is UX only.
// ---------------------------------------------------------------------------

type FieldErrors = Partial<
  Record<"currentPassword" | "newPassword" | "confirm", string>
>;

function validate(values: {
  currentPassword: string;
  newPassword: string;
  confirm: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.currentPassword) {
    errors.currentPassword = "Enter your current password.";
  }

  if (!values.newPassword) {
    errors.newPassword = "Enter a new password.";
  } else if (values.newPassword.length < 6) {
    errors.newPassword = PASSWORD_RULE_MESSAGE;
  } else if (values.newPassword !== values.newPassword.trim()) {
    errors.newPassword = "Password must not start or end with spaces.";
  } else {
    const hasUpper = /[A-Z]/.test(values.newPassword);
    const hasLower = /[a-z]/.test(values.newPassword);
    if (!hasUpper || !hasLower) {
      errors.newPassword = PASSWORD_RULE_MESSAGE;
    }
  }

  if (values.confirm !== values.newPassword) {
    errors.confirm = "Passwords do not match.";
  }

  return errors;
}

export function ChangePasswordForm() {
  const [values, setValues] = React.useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  });
  const [errors, setErrors] = React.useState<FieldErrors>({});
  const [busy, setBusy] = React.useState(false);

  function update(key: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(values);
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      notify.error({
        title: "Check the form",
        description:
          Object.values(found).find(Boolean) ?? "Some fields need attention.",
      });
      return;
    }

    setBusy(true);
    try {
      const result = await authClient.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      if (result.error) {
        notify.error({
          title: "Couldn't change password",
          description:
            result.error.message ?? "The current password may be wrong.",
        });
        return;
      }
      setValues({ currentPassword: "", newPassword: "", confirm: "" });
      notify.success({
        title: "Password updated",
        description: "Use your new password the next time you sign in.",
      });
    } catch (error) {
      notify.error({
        title: "Couldn't change password",
        description:
          error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="current-password">Current password</Label>
        <Input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          value={values.currentPassword}
          onChange={(event) => update("currentPassword", event.target.value)}
          aria-invalid={Boolean(errors.currentPassword)}
        />
        {errors.currentPassword ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.currentPassword}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            value={values.newPassword}
            onChange={(event) => update("newPassword", event.target.value)}
            aria-invalid={Boolean(errors.newPassword)}
          />
          {errors.newPassword ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.newPassword}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <Input
            id="confirm-password"
            name="confirm"
            type="password"
            autoComplete="new-password"
            value={values.confirm}
            onChange={(event) => update("confirm", event.target.value)}
            aria-invalid={Boolean(errors.confirm)}
          />
          {errors.confirm ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.confirm}
            </p>
          ) : null}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">{PASSWORD_RULE_MESSAGE}</p>

      <Button type="submit" disabled={busy}>
        {busy ? (
          <>
            <Loader2Icon className="animate-spin" />
            Saving…
          </>
        ) : (
          <>
            <KeyRoundIcon />
            Change password
          </>
        )}
      </Button>
    </form>
  );
}
