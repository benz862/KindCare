import type { Metadata } from "next";
import Link from "next/link";

import { auditOwnerAccess, requireOwner } from "@/lib/auth/require-owner";
import { loadOwnerTestData } from "@/lib/owner/data";
import { dateLabel } from "@/lib/owner/format";
import { brand } from "@/lib/copy";
import { Card } from "@/components/ui/card";
import { OwnerShell } from "@/components/owner/owner-shell";

export const metadata: Metadata = { title: "Owner · Likely test data" };

export default async function OwnerTestDataPage() {
  const owner = await requireOwner();
  const testData = await loadOwnerTestData();
  await auditOwnerAccess({
    actorProfileId: owner.userId,
    eventType: "owner.test_data.viewed",
  });

  return (
    <OwnerShell active="test-data">
      <h1 className="font-serif text-4xl font-semibold text-navy">Likely test data</h1>
      <p className="mt-3 max-w-3xl leading-7 text-ink/75">
        Households and accounts that look like fixtures from the original build period, with the
        reason for each one. This page only labels — it never deletes anything. Cleanup happens
        only on your explicit approval.
      </p>

      <Card className="mt-8">
        <h2 className="font-serif text-2xl font-semibold text-navy">
          Households ({testData.households.length})
        </h2>
        {testData.households.length === 0 ? (
          <p className="mt-3 leading-7 text-ink/75">No households look like test data.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {testData.households.map((household) => (
              <li key={household.id} className="rounded-2xl bg-mist px-4 py-3">
                <Link
                  href={`/owner/households/${household.id}`}
                  className="font-semibold text-navy underline-offset-4 hover:underline"
                >
                  {household.name}
                </Link>
                <p className="text-sm text-navy/70">
                  Created {dateLabel(household.createdAt)} · {household.memberCount} members ·{" "}
                  {household.patientCount} patients · {household.planName}
                  {household.organizerEmail ? ` · organizer ${household.organizerEmail}` : ""}
                </p>
                <ul className="mt-2 list-disc pl-5 text-sm text-ink/75">
                  {household.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-5">
        <h2 className="font-serif text-2xl font-semibold text-navy">
          Accounts ({testData.accounts.length})
        </h2>
        {testData.accounts.length === 0 ? (
          <p className="mt-3 leading-7 text-ink/75">No accounts look like test data.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {testData.accounts.map((account) => (
              <li key={account.id} className="rounded-2xl bg-mist px-4 py-3">
                <p className="font-semibold text-navy">
                  {account.displayName}
                  {account.email ? <span className="font-normal text-navy/70"> · {account.email}</span> : null}
                </p>
                <p className="text-sm text-navy/70">
                  Registered {dateLabel(account.createdAt)} · {account.memberships.length} household
                  memberships
                </p>
                <ul className="mt-2 list-disc pl-5 text-sm text-ink/75">
                  {account.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p className="mt-8 text-sm leading-6 text-navy/70">{brand.safety}</p>
    </OwnerShell>
  );
}
