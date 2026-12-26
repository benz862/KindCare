import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { auditOwnerAccess, requireOwner } from "@/lib/auth/require-owner";
import { loadOwnerHouseholdDetail } from "@/lib/owner/data";
import { dateLabel, statusLabel, whenLabel } from "@/lib/owner/format";
import { formatUsd } from "@/lib/billing/plans";
import { brand } from "@/lib/copy";
import { Card } from "@/components/ui/card";
import { OwnerShell } from "@/components/owner/owner-shell";

export const metadata: Metadata = { title: "Owner · Household detail" };

export default async function OwnerHouseholdDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const owner = await requireOwner();
  const { id } = await params;
  const household = await loadOwnerHouseholdDetail(id);
  if (!household) notFound();
  await auditOwnerAccess({
    actorProfileId: owner.userId,
    eventType: "owner.household.viewed",
    metadata: { householdId: household.id },
  });

  const sub = household.subscription;

  return (
    <OwnerShell active="households">
      <Link href="/owner/households" className="text-sm font-semibold text-navy underline-offset-4 hover:underline">
        ← All households
      </Link>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-navy">{household.name}</h1>
      <p className="mt-3 leading-7 text-ink/75">
        Created {dateLabel(household.createdAt)} · Timezone {household.timezone}
      </p>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="font-serif text-2xl font-semibold text-navy">Members</h2>
          {household.members.length === 0 ? (
            <p className="mt-3 leading-7 text-ink/75">No members yet.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {household.members.map((member) => (
                <li key={member.profileId} className="rounded-xl bg-mist px-3 py-3">
                  <p className="font-semibold text-navy">{member.name}</p>
                  <p className="text-sm text-navy/70">
                    {member.roleLabel}
                    {member.status !== "active" ? ` · ${statusLabel(member.status)}` : ""} · joined{" "}
                    {dateLabel(member.joinedAt)}
                  </p>
                  {member.email ? <p className="text-sm text-navy/70">{member.email}</p> : null}
                </li>
              ))}
            </ul>
          )}
          {household.patients.length > 0 ? (
            <>
              <h3 className="mt-6 font-serif text-xl font-semibold text-navy">Supported people</h3>
              <ul className="mt-3 grid gap-2">
                {household.patients.map((patient) => (
                  <li key={patient.id} className="rounded-xl bg-mist px-3 py-2">
                    <span className="font-semibold text-navy">{patient.displayName}</span>
                    <span className="text-sm text-navy/70"> · added {dateLabel(patient.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Card>

        <Card>
          <h2 className="font-serif text-2xl font-semibold text-navy">Subscription</h2>
          {!sub ? (
            <p className="mt-3 leading-7 text-ink/75">This household has no subscription.</p>
          ) : (
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-navy/70">Plan</dt>
                <dd className="font-semibold text-navy">{sub.planLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-navy/70">Status</dt>
                <dd className="capitalize">
                  {statusLabel(sub.status)}
                  {sub.cancelAtPeriodEnd ? " · cancels at period end" : ""}
                  {sub.attention ? " · needs attention" : ""}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-semibold text-navy/70">Monthly value</dt>
                <dd>{formatUsd(sub.monthlyCents)} / mo</dd>
              </div>
              {sub.trialEnd ? (
                <div className="flex justify-between gap-3">
                  <dt className="font-semibold text-navy/70">Trial ends</dt>
                  <dd>{whenLabel(sub.trialEnd)}</dd>
                </div>
              ) : null}
              {sub.periodEnd ? (
                <div className="flex justify-between gap-3">
                  <dt className="font-semibold text-navy/70">Current period ends</dt>
                  <dd>{whenLabel(sub.periodEnd)}</dd>
                </div>
              ) : null}
            </dl>
          )}
          {sub?.stripeSubscriptionUrl || sub?.stripeCustomerUrl ? (
            <div className="mt-5 flex flex-wrap gap-4">
              {sub.stripeSubscriptionUrl ? (
                <a className="text-sm font-semibold text-navy underline-offset-4 hover:underline" href={sub.stripeSubscriptionUrl} target="_blank" rel="noreferrer">
                  Open subscription in Stripe
                </a>
              ) : null}
              {sub.stripeCustomerUrl ? (
                <a className="text-sm font-semibold text-navy underline-offset-4 hover:underline" href={sub.stripeCustomerUrl} target="_blank" rel="noreferrer">
                  Open customer in Stripe
                </a>
              ) : null}
            </div>
          ) : null}
        </Card>
      </div>
      <p className="mt-8 text-sm leading-6 text-navy/70">{brand.safety}</p>
    </OwnerShell>
  );
}
