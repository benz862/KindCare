import type { Metadata } from "next";
import Link from "next/link";

import { auditOwnerAccess, requireOwner } from "@/lib/auth/require-owner";
import { loadOwnerDashboard } from "@/lib/owner/data";
import { statusLabel, whenLabel } from "@/lib/owner/format";
import { brand } from "@/lib/copy";
import { Card } from "@/components/ui/card";
import { OwnerShell } from "@/components/owner/owner-shell";

export const metadata: Metadata = { title: "Owner dashboard" };

function Kpi({ label, value, href }: { label: string; value: string | number; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-2xl bg-mist px-4 py-5 transition hover:bg-navy/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
    >
      <p className="text-sm font-semibold text-navy/70">{label}</p>
      <p className="mt-2 font-serif text-4xl font-semibold text-navy">{value}</p>
      <p className="mt-2 text-sm font-semibold text-navy underline-offset-4">View</p>
    </Link>
  );
}

export default async function OwnerDashboardPage() {
  const owner = await requireOwner();
  const dashboard = await loadOwnerDashboard();
  await auditOwnerAccess({
    actorProfileId: owner.userId,
    eventType: "owner.dashboard.viewed",
  });

  const status = dashboard.kpis.subscriptions;

  return (
    <OwnerShell active="overview">
      <h1 className="font-serif text-4xl font-semibold text-navy">KindCare health</h1>
      <p className="mt-3 max-w-3xl leading-7 text-ink/75">
        Business snapshot only. This is not a caregiver view and does not show clinical notes,
        card numbers, or bank details.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Households" value={dashboard.kpis.households} href="/owner/households" />
        <Kpi label="Accounts" value={dashboard.kpis.accounts} href="/owner/accounts" />
        <Kpi label="Caregivers" value={dashboard.kpis.caregivers} href="/owner/households" />
        <Kpi label="Patients" value={dashboard.kpis.patients} href="/owner/households" />
        <Kpi label="New accounts, 7 days" value={dashboard.kpis.newAccounts7} href="/owner/accounts" />
        <Kpi label="New accounts, 30 days" value={dashboard.kpis.newAccounts30} href="/owner/accounts" />
        <Kpi label="New households, 7 days" value={dashboard.kpis.newHouseholds7} href="/owner/households" />
        <Kpi label="New households, 30 days" value={dashboard.kpis.newHouseholds30} href="/owner/households" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Kpi label="Trialing" value={status.trialing} href="/owner/subscriptions" />
        <Kpi label="Active" value={status.active} href="/owner/subscriptions" />
        <Kpi label="Canceled" value={status.canceled} href="/owner/subscriptions" />
        <Kpi label="Past due" value={status.past_due} href="/owner/subscriptions" />
        <Kpi label="Unpaid" value={status.unpaid} href="/owner/subscriptions" />
        <Kpi label="Incomplete" value={status.incomplete} href="/owner/subscriptions" />
        <Kpi label="Estimated MRR" value={dashboard.kpis.mrrLabel} href="/owner/subscriptions" />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="font-serif text-2xl font-semibold text-navy">Plan mix</h2>
          {dashboard.kpis.planMix.length === 0 ? (
            <p className="mt-3 leading-7 text-ink/75">No active or trial subscriptions yet.</p>
          ) : (
            <ul className="mt-4 grid gap-2">
              {dashboard.kpis.planMix.map((plan) => (
                <li key={plan.name}>
                  <Link
                    href="/owner/subscriptions"
                    className="flex justify-between rounded-xl bg-mist px-3 py-2 transition hover:bg-navy/10"
                  >
                    <span className="font-semibold text-navy">{plan.name}</span>
                    <span>{plan.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="font-serif text-2xl font-semibold text-navy">Upcoming cancellations</h2>
          {dashboard.upcomingCancellations.length === 0 ? (
            <p className="mt-3 leading-7 text-ink/75">No subscriptions are set to end at period close.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {dashboard.upcomingCancellations.map((item) => (
                <li key={`${item.householdId}-${item.periodEnd}`} className="rounded-xl bg-mist px-3 py-3">
                  <Link
                    href={`/owner/households/${item.householdId}`}
                    className="font-semibold text-navy underline-offset-4 hover:underline"
                  >
                    {item.householdName}
                  </Link>
                  <p className="text-sm text-navy/70">
                    {statusLabel(item.status)} · ends {whenLabel(item.periodEnd)}
                  </p>
                  {item.dashboardUrl ? (
                    <a className="mt-1 inline-block text-sm font-semibold text-navy underline-offset-4 hover:underline" href={item.dashboardUrl} target="_blank" rel="noreferrer">
                      Open in Stripe
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-5">
        <h2 className="font-serif text-2xl font-semibold text-navy">Payment attention</h2>
        <p className="mt-2 leading-7 text-ink/75">
          Sourced from subscription status and Stripe webhook events such as failed invoices.
          No card or bank details are stored here.
        </p>
        {dashboard.attentionQueue.length === 0 ? (
          <p className="mt-4 leading-7 text-ink/75">Nothing needs attention right now.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {dashboard.attentionQueue.map((item) => (
              <li key={item.key} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mist px-4 py-3">
                <div>
                  {item.householdId ? (
                    <Link
                      href={`/owner/households/${item.householdId}`}
                      className="font-semibold text-navy underline-offset-4 hover:underline"
                    >
                      {item.householdName}
                    </Link>
                  ) : (
                    <p className="font-semibold text-navy">{item.householdName}</p>
                  )}
                  <p className="text-sm capitalize text-navy/70">
                    {item.reason} · {whenLabel(item.timestamp)}
                  </p>
                </div>
                {item.dashboardUrl ? (
                  <a className="text-sm font-semibold text-navy underline-offset-4 hover:underline" href={item.dashboardUrl} target="_blank" rel="noreferrer">
                    Stripe Dashboard
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-semibold text-navy">Subscriptions</h2>
          <Link href="/owner/subscriptions" className="text-sm font-semibold text-navy underline-offset-4 hover:underline">
            View all subscriptions
          </Link>
        </div>
        {dashboard.subscriptions.length === 0 ? (
          <p className="mt-4 leading-7 text-ink/75">No household subscriptions yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <caption className="sr-only">Subscriptions by household, plan, and status</caption>
              <thead>
                <tr className="border-b border-navy/10 text-navy/70">
                  <th className="py-2 pr-3 font-semibold">Household</th>
                  <th className="py-2 pr-3 font-semibold">Plan</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Period end</th>
                  <th className="py-2 font-semibold">Stripe</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.subscriptions.map((row) => (
                  <tr key={`${row.householdId}-${row.status}-${row.periodEnd}`} className="border-b border-navy/8">
                    <td className="py-3 pr-3 font-semibold text-navy">
                      <Link href={`/owner/households/${row.householdId}`} className="underline-offset-4 hover:underline">
                        {row.householdName}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">{row.plan}</td>
                    <td className="py-3 pr-3 capitalize">{statusLabel(row.status)}{row.cancelAtPeriodEnd ? " · canceling" : ""}</td>
                    <td className="py-3 pr-3">{whenLabel(row.periodEnd)}</td>
                    <td className="py-3">
                      {row.dashboardUrl ? (
                        <a className="font-semibold text-navy underline-offset-4 hover:underline" href={row.dashboardUrl} target="_blank" rel="noreferrer">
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
