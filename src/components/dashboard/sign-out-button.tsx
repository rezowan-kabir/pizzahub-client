"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon, LogOutIcon } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import { notify } from "@/lib/toast";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// Sign out from the dashboard: end the Better Auth session, drop the cached
// Express JWT and return to the sign-in page (same flow as the navbar).
// ---------------------------------------------------------------------------

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
    } catch {
      // Session may already be gone — continue with local cleanup.
    }
    clearAuthToken();
    notify.info({ title: "Signed out", description: "See you soon!" });
    router.push("/sign-in");
    router.refresh();
  }

  return (
    <Button
      variant="outline"
      disabled={busy}
      onClick={() => void handleSignOut()}
    >
      {busy ? (
        <Loader2Icon className="animate-spin" />
      ) : (
        <LogOutIcon />
      )}
      Sign out
    </Button>
  );
}
