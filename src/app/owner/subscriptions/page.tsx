import type { Metadata } from "next";
import Link from "next/link";

import { auditOwnerAccess, requireOwner } from "@/lib/auth/require-owner";
import { loadOwnerSubscriptions } from "@/lib/owner/data";
import { statusLabel, whenLabel } from "@/lib/owner/format";
import { formatUsd } from "@/lib/billing/plans";
import { brand } from "@/lib/copy";
import { Card } from "@/components/ui/card";
import { OwnerShell } from "@/components/owner/owner-shell";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Owner · Subscriptions" };

export default async function OwnerSubscriptionsPage() {
  const owner = await requireOwner();
  const subscriptions = await loadOwnerSubscriptions();
  await auditOwnerAccess({
    actorProfileId: owner.userId,
    eventType: "owner.subscriptions.viewed",
  });

  return (
    <OwnerShell active="subscriptions">
      <h1 className="font-serif text-4xl font-semibold text-navy">Subscriptions</h1>
      <p className="mt-3 max-w-3xl leading-7 text-ink/75">
        Every household subscription, its value, and its billing health. Subscriptions in a
        payment-attention state are flagged.
      </p>

      <Card className="mt-8">
        {subscriptions.length === 0 ? (
          <p className="leading-7 text-ink/75">No household subscriptions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <caption className="sr-only">All subscriptions with plan, status, and value</caption>
              <thead>
                <tr className="border-b border-navy/10 text-navy/70">
                  <th className="py-2 pr-3 font-semibold">Household</th>
                  <th className="py-2 pr-3 font-semibold">Plan</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Monthly value</th>
                  <th className="py-2 pr-3 font-semibold">Trial ends</th>
                  <th className="py-2 pr-3 font-semibold">Period end</th>
                  <th className="py-2 font-semibold">Stripe</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub) => (
                  <tr
                    key={sub.id}
                    className={cn("border-b border-navy/8", sub.attention && "bg-spark/10")}
                  >
                    <td className="py-3 pr-3 font-semibold text-navy">
                      <Link href={`/owner/households/${sub.householdId}`} className="underline-offset-4 hover:underline">
                        {sub.householdName}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">{sub.planLabel}</td>
                    <td className="py-3 pr-3 capitalize">
                      {statusLabel(sub.status)}
                      {sub.cancelAtPeriodEnd ? " · canceling" : ""}
                      {sub.attention ? (
                        <span className="ml-2 rounded-full bg-spark px-2 py-0.5 text-xs font-bold text-white">
                          Needs attention
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 pr-3">{formatUsd(sub.monthlyCents)} / mo</td>
                    <td className="py-3 pr-3">{whenLabel(sub.trialEnd)}</td>
                    <td className="py-3 pr-3">{whenLabel(sub.periodEnd)}</td>
                    <td className="py-3">
                      {sub.stripeSubscriptionUrl ? (
                        <a className="font-semibold text-navy underline-offset-4 hover:underline" href={sub.stripeSubscriptionUrl} target="_blank" rel="noreferrer">
                          Dashboard
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <p className="mt-8 text-sm leading-6 text-navy/70">{brand.safety}</p>
    </OwnerShell>
  );
}
