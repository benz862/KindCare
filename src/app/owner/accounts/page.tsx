import type { Metadata } from "next";
import Link from "next/link";

import { auditOwnerAccess, requireOwner } from "@/lib/auth/require-owner";
import { loadOwnerAccounts } from "@/lib/owner/data";
import { dateLabel } from "@/lib/owner/format";
import { brand } from "@/lib/copy";
import { Card } from "@/components/ui/card";
import { OwnerShell } from "@/components/owner/owner-shell";

export const metadata: Metadata = { title: "Owner · Accounts" };

export default async function OwnerAccountsPage() {
  const owner = await requireOwner();
  const accounts = await loadOwnerAccounts();
  await auditOwnerAccess({
    actorProfileId: owner.userId,
    eventType: "owner.accounts.viewed",
  });

  return (
    <OwnerShell active="accounts">
      <h1 className="font-serif text-4xl font-semibold text-navy">Accounts</h1>
      <p className="mt-3 max-w-3xl leading-7 text-ink/75">
        Everyone who has registered a KindCare sign-in, and the households they belong to.
      </p>

      <Card className="mt-8">
        {accounts.length === 0 ? (
          <p className="leading-7 text-ink/75">No accounts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <caption className="sr-only">All registered accounts with households and roles</caption>
              <thead>
                <tr className="border-b border-navy/10 text-navy/70">
                  <th className="py-2 pr-3 font-semibold">Account</th>
                  <th className="py-2 pr-3 font-semibold">Email</th>
                  <th className="py-2 pr-3 font-semibold">Registered</th>
                  <th className="py-2 font-semibold">Households &amp; roles</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id} className="border-b border-navy/8 align-top">
                    <td className="py-3 pr-3 font-semibold text-navy">{account.displayName}</td>
                    <td className="py-3 pr-3">{account.email ?? "—"}</td>
                    <td className="py-3 pr-3">{dateLabel(account.createdAt)}</td>
                    <td className="py-3">
                      {account.memberships.length === 0 ? (
                        <span className="text-navy/70">No household</span>
                      ) : (
                        <ul className="grid gap-1">
                          {account.memberships.map((membership) => (
                            <li key={`${account.id}-${membership.householdId}`}>
                              <Link
                                href={`/owner/households/${membership.householdId}`}
                                className="font-semibold text-navy underline-offset-4 hover:underline"
                              >
                                {membership.householdName}
                              </Link>{" "}
                              · {membership.roleLabel}
                            </li>
                          ))}
                        </ul>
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
