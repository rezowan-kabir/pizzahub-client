"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import { api, ApiClientError } from "@/lib/api";
import { notify } from "@/lib/toast";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// "Upgrade to Premium" — POST /api/v1/subscription/upgrade.
//
// There is no payment gateway in this build: the endpoint records a real
// `transactions` document (method "simulated") FIRST and only then flips the
// plan, so the payment history below the button is genuine data. A failure
// means no payment row and no plan change — we surface it, never fake it.
// ---------------------------------------------------------------------------

export function UpgradeButton({
  priceLabel,
  disabled = false,
}: {
  priceLabel: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);

  async function upgrade() {
    setBusy(true);
    try {
      const result = await api.post<{ subscription: { expiresAt: string | null } }>(
        "/api/v1/subscription/upgrade"
      );
      notify.success({
        title: "Premium is active",
        description: result.subscription.expiresAt
          ? `Unlimited active items until ${result.subscription.expiresAt.slice(0, 10)}.`
          : "Unlimited active menu items are now unlocked.",
      });
      router.refresh();
    } catch (error) {
      notify.error({
        title: "Upgrade didn't go through",
        description:
          error instanceof ApiClientError
            ? error.message
            : error instanceof Error
              ? error.message
              : "Please try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button disabled={busy || disabled} onClick={() => void upgrade()}>
      {busy ? (
        <>
          <Loader2Icon className="animate-spin" />
          Processing payment…
        </>
      ) : (
        <>
          <SparklesIcon />
          Upgrade to Premium · {priceLabel}
        </>
      )}
    </Button>
  );
}

/** Small read-only check row used in the plan cards. */
export function BenefitRow({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
      <span>{children}</span>
    </li>
  );
}
