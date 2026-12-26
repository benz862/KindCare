import Link from "next/link";
import type { ReactNode } from "react";

import { signOut } from "@/app/auth-actions";
import { BrandMark } from "@/components/brand/brand-mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export type OwnerSection = "overview" | "households" | "subscriptions" | "accounts" | "test-data";

const navItems: { section: OwnerSection; href: string; label: string }[] = [
  { section: "overview", href: "/owner", label: "Overview" },
  { section: "households", href: "/owner/households", label: "Households" },
  { section: "subscriptions", href: "/owner/subscriptions", label: "Subscriptions" },
  { section: "accounts", href: "/owner/accounts", label: "Accounts" },
  { section: "test-data", href: "/owner/test-data", label: "Likely test data" },
];

export function OwnerShell({
  active,
  children,
}: {
  active: OwnerSection;
  children: ReactNode;
}) {
  return (
    <div className="min-h-full bg-cloud">
      <header className="border-b border-navy/8 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div>
            <BrandMark />
            <p className="mt-1 text-sm font-semibold text-navy/70">Private owner dashboard</p>
          </div>
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="compact">
              Sign out
            </Button>
          </form>
        </div>
        <nav aria-label="Owner" className="mx-auto flex w-full max-w-6xl flex-wrap gap-2 px-6 pb-4">
          {navItems.map((item) => (
            <Link
              key={item.section}
              href={item.href}
              aria-current={item.section === active ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                item.section === active
                  ? "bg-navy text-white"
                  : "bg-mist text-navy hover:bg-navy/10",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
