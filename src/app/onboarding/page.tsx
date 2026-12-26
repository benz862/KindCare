import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { HouseholdSetupForm } from "@/components/auth/auth-form";
import { PageShell } from "@/components/layout/page-shell";
import { Card } from "@/components/ui/card";
import { isKindCareOwner } from "@/lib/auth/owner";
import { requireSession } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/roles";
import { brand } from "@/lib/copy";

export const metadata: Metadata = { title: "Start a household" };

export default async function OnboardingPage() {
  const context = await requireSession();
  if (context.membership) {
    redirect(homePathForRole(context.membership.role));
  }

  return (
    <PageShell className="flex items-start justify-center">
      <Card className="w-full max-w-lg">
        <p className="text-xs font-bold tracking-[0.16em] text-navy/60">WELCOME</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-navy">
          Hello, {context.displayName}
        </h1>
        <p className="mt-3 leading-7 text-ink/75">
          Name a private household for the person you support. KindCare keeps this
          space only for people you invite.
        </p>
        <div className="mt-7">
          <HouseholdSetupForm />
        </div>
        {isKindCareOwner(context.email) ? (
          <p className="mt-6 border-t border-navy/8 pt-5 text-sm leading-6 text-navy/75">
            You are signed in as the KindCare owner.{" "}
            <Link href="/owner" className="font-semibold text-navy underline underline-offset-4">
              Open the owner dashboard
            </Link>
          </p>
        ) : null}
        <p className="mt-6 text-sm leading-6 text-navy/70">{brand.safety}</p>
      </Card>
    </PageShell>
  );
}
