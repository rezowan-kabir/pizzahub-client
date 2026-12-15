import { CustomerNav } from "@/components/dashboard/customer-nav";

// Static shell for the customer dashboard: container + sub-navigation.
// Session-dependent data lives in each PAGE (requireSession), so this layout
// never reads cookies and can render instantly while the pages stream.
export default function CustomerDashboardLayout({
  children,
}: LayoutProps<"/dashboard/customer">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-6 space-y-4">
        <div className="space-y-1">
          <p className="text-sm font-medium uppercase tracking-[0.1em] text-muted-foreground">
            Customer dashboard
          </p>
          <h1 className="font-heading text-3xl tracking-tight">My PizzaHub</h1>
        </div>
        <CustomerNav />
      </header>
      {children}
    </div>
  );
}
