"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  PizzaIcon,
  XIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import { dashboardPathForRole, type SessionUser } from "@/lib/auth-fields";
import { notify } from "@/lib/toast";

// TODO(phase-4): Our Story / Contact pages don't exist yet — their placeholder
// "#" hrefs stay until those routes are built. Menu is live (/menu).
const navLinks = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Our Story", href: "#" },
  { label: "Contact", href: "#" },
];

function Avatar({ user, className }: { user: SessionUser; className?: string }) {
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- external avatar URL
      <img
        src={user.image}
        alt=""
        className={`size-8 rounded-full object-cover ${className ?? ""}`}
        aria-hidden="true"
      />
    );
  }
  return (
    <span
      className={`flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ${className ?? ""}`}
      aria-hidden="true"
    >
      {user.name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

export function Navbar() {
  const [open, setOpen] = React.useState(false);
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const { data, isPending } = useSession();
  const user = (data?.user as SessionUser | undefined) ?? null;

  // Close the mobile panel with Escape for keyboard users.
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  async function handleSignOut() {
    close();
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

  const dashboardHref = user ? dashboardPathForRole(user.role) : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          onClick={close}
          className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label="PizzaHub — home"
        >
          <span
            className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"
            aria-hidden="true"
          >
            <PizzaIcon className="size-5" />
          </span>
          <span className="font-heading text-xl font-semibold tracking-tight">
            PizzaHub
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Desktop actions — session aware */}
        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <Skeleton className="h-8 w-8 rounded-full" aria-hidden="true" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex items-center gap-2 rounded-full p-0.5 pr-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-muted"
                aria-label={`Account menu for ${user.name}`}
              >
                <Avatar user={user} />
                <span className="max-w-28 truncate text-sm font-medium">
                  {user.name}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate text-xs text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => router.push(dashboardHref)}
                  className="cursor-pointer"
                >
                  <LayoutDashboardIcon aria-hidden="true" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={handleSignOut}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOutIcon aria-hidden="true" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/sign-in"
                className={buttonVariants({ variant: "ghost" })}
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({ variant: "default" })}
              >
                Order now
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <XIcon className="size-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile panel — subtle Motion slide, respects prefers-reduced-motion */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            className="overflow-hidden border-t border-border bg-background md:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <nav aria-label="Mobile" className="px-4 py-4 sm:px-6">
              <ul className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      onClick={close}
                      className="block rounded-md px-3 py-2.5 text-base font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-col gap-2 pb-2">
                {isPending ? (
                  <Skeleton className="h-9 w-full rounded-lg" aria-hidden="true" />
                ) : user ? (
                  <>
                    <div className="flex items-center gap-2 px-3 py-1.5">
                      <Avatar user={user} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={close}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      <LayoutDashboardIcon aria-hidden="true" />
                      Dashboard
                    </Link>
                    <Button
                      variant="ghost"
                      onClick={handleSignOut}
                      className="justify-start gap-2 px-3"
                    >
                      <LogOutIcon aria-hidden="true" />
                      Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/sign-in"
                      onClick={close}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={close}
                      className={buttonVariants({ variant: "default" })}
                    >
                      Order now
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
