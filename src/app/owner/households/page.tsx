import type { Metadata } from "next";
import Link from "next/link";

import { auditOwnerAccess, requireOwner } from "@/lib/auth/require-owner";
import { loadOwnerHouseholds } from "@/lib/owner/data";
import { dateLabel, statusLabel } from "@/lib/owner/format";
import { brand } from "@/lib/copy";
import { Card } from "@/components/ui/card";
import { OwnerShell } from "@/components/owner/owner-shell";

export const metadata: Metadata = { title: "Owner · Households" };

export default async function OwnerHouseholdsPage() {
  const owner = await requireOwner();
  const households = await loadOwnerHouseholds();
  await auditOwnerAccess({
    actorProfileId: owner.userId,
    eventType: "owner.households.viewed",
  });

  return (
    <OwnerShell active="households">
      <h1 className="font-serif text-4xl font-semibold text-navy">Households</h1>
      <p className="mt-3 max-w-3xl leading-7 text-ink/75">
        Every family space on KindCare, with its plan and the people who run it. Metadata only —
        no messages, notes, or health details are ever shown here.
      </p>

      <Card className="mt-8">
        {households.length === 0 ? (
          <p className="leading-7 text-ink/75">No households yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <caption className="sr-only">All households with plan, status, and organizer</caption>
              <thead>
                <tr className="border-b border-navy/10 text-navy/70">
                  <th className="py-2 pr-3 font-semibold">Household</th>
                  <th className="py-2 pr-3 font-semibold">Created</th>
                  <th className="py-2 pr-3 font-semibold">Plan</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 pr-3 font-semibold">Caregivers</th>
                  <th className="py-2 pr-3 font-semibold">Patients</th>
                  <th className="py-2 font-semibold">Organizer</th>
                </tr>
              </thead>
              <tbody>
                {households.map((household) => (
                  <tr key={household.id} className="border-b border-navy/8">
                    <td className="py-3 pr-3 font-semibold text-navy">
                      <Link href={`/owner/households/${household.id}`} className="underline-offset-4 hover:underline">
                        {household.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">{dateLabel(household.createdAt)}</td>
                    <td className="py-3 pr-3">{household.planName}</td>
                    <td className="py-3 pr-3 capitalize">
                      {household.subscriptionStatus ? statusLabel(household.subscriptionStatus) : "No subscription"}
                    </td>
                    <td className="py-3 pr-3">{household.caregiverCount}</td>
                    <td className="py-3 pr-3">{household.patientCount}</td>
                    <td className="py-3">
                      {household.organizerName ?? "—"}
                      {household.organizerEmail ? (
                        <span className="block text-navy/70">{household.organizerEmail}</span>
                      ) : null}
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
