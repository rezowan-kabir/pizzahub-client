import { toast } from "@/components/ui/toast";

// ---------------------------------------------------------------------------
// Toast notifications — thin, consistent wrapper around the shadcn/base-ui
// toast manager. The <Toaster /> viewport lives in the root layout.
//
//   notify.success({ title: "Added to cart", description: "Margherita × 1" });
//   notify.error({ title: "Payment failed" });
// ---------------------------------------------------------------------------

interface NotifyArgs {
  title: string;
  description?: string;
}

export const notify = {
  success: ({ title, description }: NotifyArgs) =>
    toast.add({ title, description, type: "success" }),
  error: ({ title, description }: NotifyArgs) =>
    toast.add({ title, description, type: "error" }),
  info: ({ title, description }: NotifyArgs) =>
    toast.add({ title, description, type: "info" }),
  warning: ({ title, description }: NotifyArgs) =>
    toast.add({ title, description, type: "warning" }),
  loading: ({ title, description }: NotifyArgs) =>
    toast.add({ title, description, type: "loading", timeout: 0 }),
  close: (id?: string) => toast.close(id),
};
