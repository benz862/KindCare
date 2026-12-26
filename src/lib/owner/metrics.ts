import { formatUsd, kindCarePlans, kindCareFreeTrial } from "../billing/plans.ts";

export const ownerAttentionWebhookTypes = [
  "invoice.payment_failed",
  "invoice.payment_action_required",
  "customer.subscription.deleted",
] as const;

export const ownerAttentionStatuses = ["past_due", "unpaid", "incomplete"] as const;

export type OwnerSubscriptionRow = {
  status: string;
  stripePriceId: string | null;
  cancelAtPeriodEnd: boolean;
};

export function monthlyCentsForPriceId(priceId: string | null | undefined) {
  if (!priceId) return 0;
  if (priceId === kindCareFreeTrial.priceId) return 0;
  const plan = kindCarePlans.find(
    (item) => item.monthlyPriceId === priceId || item.annualPriceId === priceId,
  );
  if (!plan) return 0;
  if (plan.monthlyPriceId === priceId) return plan.monthlyCents;
  return Math.round(plan.annualCents / 12);
}

export function estimatedMrrCents(rows: OwnerSubscriptionRow[]) {
  return rows
    .filter((row) => row.status === "active" || row.status === "trialing")
    .reduce((sum, row) => sum + monthlyCentsForPriceId(row.stripePriceId), 0);
}

export function countByStatus(rows: OwnerSubscriptionRow[]) {
  const counts: Record<string, number> = {
    trialing: 0,
    active: 0,
    canceled: 0,
    past_due: 0,
    unpaid: 0,
    incomplete: 0,
    incomplete_expired: 0,
    paused: 0,
  };
  for (const row of rows) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  return counts;
}

function catalogPlan(priceId: string | null | undefined) {
  if (!priceId) return null;
  if (priceId === kindCareFreeTrial.priceId) return { name: kindCareFreeTrial.name, interval: null };
  const plan = kindCarePlans.find(
    (item) => item.monthlyPriceId === priceId || item.annualPriceId === priceId,
  );
  if (!plan) return null;
  return {
    name: plan.name,
    interval: plan.monthlyPriceId === priceId ? "monthly" : "annual",
  };
}

export function planName(priceId: string | null | undefined) {
  return catalogPlan(priceId)?.name ?? "Unknown plan";
}

export function planLabel(priceId: string | null | undefined) {
  const plan = catalogPlan(priceId);
  if (!plan) return "Unknown plan";
  return plan.interval ? `${plan.name} ${plan.interval}` : plan.name;
}

export function planMix(rows: OwnerSubscriptionRow[]) {
  const mix = new Map<string, { name: string; count: number }>();
  for (const row of rows) {
    if (row.status !== "active" && row.status !== "trialing") continue;
    const name = planName(row.stripePriceId);
    const current = mix.get(name) ?? { name, count: 0 };
    current.count += 1;
    mix.set(name, current);
  }
  return [...mix.values()].sort((a, b) => b.count - a.count);
}

export function stripeDashboardUrl(params: {
  livemode: boolean;
  kind: "subscriptions" | "customers" | "events" | "invoices";
  id: string;
}) {
  const base = params.livemode ? "https://dashboard.stripe.com" : "https://dashboard.stripe.com/test";
  return `${base}/${params.kind}/${encodeURIComponent(params.id)}`;
}

export function formatMrr(cents: number) {
  return `${formatUsd(cents)} / mo`;
}

export function formatMonthlyValue(cents: number) {
  return formatUsd(cents);
}

/**
 * KindCare was built privately through autumn 2026 and only opened to the
 * public on Dec 26, 2026. Anything created before the public launch window
 * with no paying/trialing subscription is presumed to be build-era test data
 * until Glenn says otherwise. This is a labelling heuristic only — the owner
 * portal never deletes anything.
 */
export const publicLaunchCutoffIso = "2026-12-01T00:00:00.000Z";

const fixtureEmailDomains = ["example.com", "example.org", "example.net", "test.com", "mailinator.com"];
const fixtureWords = ["test", "demo", "fixture", "sample", "qa ", "dummy"];

function looksFixtureText(value: string | null | undefined) {
  if (!value) return false;
  const lower = ` ${value.toLowerCase()} `;
  return fixtureWords.some((word) => lower.includes(word));
}

export function isFixtureEmail(email: string | null | undefined) {
  if (!email) return false;
  const [local, domain] = email.toLowerCase().split("@");
  if (!domain) return false;
  if (fixtureEmailDomains.includes(domain)) return true;
  return ["test", "demo", "fixture", "sample"].some((word) => local?.includes(word));
}

export type HouseholdTestDataInput = {
  createdAt: string;
  name: string;
  memberCount: number;
  patientCount: number;
  subscriptionStatus: string | null;
  organizerEmail: string | null;
  organizerName: string | null;
};

export function householdTestDataReasons(input: HouseholdTestDataInput): string[] {
  const reasons: string[] = [];
  const hasLiveSubscription =
    input.subscriptionStatus === "active" || input.subscriptionStatus === "trialing";
  if (!hasLiveSubscription && Date.parse(input.createdAt) < Date.parse(publicLaunchCutoffIso)) {
    reasons.push("Created before public launch (Dec 2026) and has no active or trialing subscription");
  }
  if (input.memberCount === 0) {
    reasons.push("Has no members at all");
  }
  if (input.patientCount === 0) {
    reasons.push("Has no supported person (patient) set up");
  }
  if (isFixtureEmail(input.organizerEmail)) {
    reasons.push(`Organizer email looks like a fixture (${input.organizerEmail})`);
  }
  if (looksFixtureText(input.name)) {
    reasons.push("Household name looks like a fixture");
  }
  if (looksFixtureText(input.organizerName)) {
    reasons.push("Organizer name looks like a fixture");
  }
  return reasons;
}

export type AccountTestDataInput = {
  createdAt: string;
  email: string | null;
  displayName: string | null;
  membershipCount: number;
  /** True when any household this account belongs to has a live subscription. */
  inPayingHousehold: boolean;
};

export function accountTestDataReasons(input: AccountTestDataInput): string[] {
  if (input.inPayingHousehold) return [];
  const reasons: string[] = [];
  if (Date.parse(input.createdAt) < Date.parse(publicLaunchCutoffIso)) {
    reasons.push("Registered before public launch (Dec 2026)");
  }
  if (input.membershipCount === 0) {
    reasons.push("Belongs to no household");
  }
  if (isFixtureEmail(input.email)) {
    reasons.push("Email looks like a fixture");
  }
  if (looksFixtureText(input.displayName)) {
    reasons.push("Display name looks like a fixture");
  }
  return reasons;
}

export function isAttentionStatus(status: string) {
  return (ownerAttentionStatuses as readonly string[]).includes(status);
}

export function isAttentionWebhook(type: string) {
  return (ownerAttentionWebhookTypes as readonly string[]).includes(type);
}
