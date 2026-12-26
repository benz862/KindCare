import { createServiceClient } from "@/lib/supabase/admin";
import {
  accountTestDataReasons,
  countByStatus,
  estimatedMrrCents,
  formatMrr,
  householdTestDataReasons,
  isAttentionStatus,
  isAttentionWebhook,
  monthlyCentsForPriceId,
  planLabel,
  planMix,
  planName,
  stripeDashboardUrl,
} from "@/lib/owner/metrics";
import { isHouseholdRole, roleLabels } from "@/lib/roles";

function sinceDays(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export async function loadOwnerDashboard() {
  const supabase = createServiceClient();
  const seven = sinceDays(7);
  const thirty = sinceDays(30);
  const livemode = !process.env.STRIPE_SECRET_KEY?.startsWith("sk_test");

  const [
    households,
    newHouseholds7,
    newHouseholds30,
    accounts,
    newAccounts7,
    newAccounts30,
    patients,
    caregiverAssignments,
    patientAssignments,
    subscriptions,
    webhookEvents,
  ] = await Promise.all([
    supabase.from("households").select("id", { count: "exact", head: true }),
    supabase.from("households").select("id", { count: "exact", head: true }).gte("created_at", seven),
    supabase.from("households").select("id", { count: "exact", head: true }).gte("created_at", thirty),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", seven),
    supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", thirty),
    supabase.from("patients").select("id", { count: "exact", head: true }),
    supabase
      .from("patient_assignments")
      .select("profile_id")
      .eq("status", "active")
      .in("role", ["primary", "backup_primary", "caregiver"]),
    supabase.from("patient_assignments").select("id", { count: "exact", head: true }).eq("status", "active").eq("role", "patient"),
    supabase
      .from("subscriptions")
      .select(
        "household_id, status, stripe_price_id, stripe_subscription_id, stripe_customer_id, cancel_at_period_end, current_period_end, updated_at",
      ),
    supabase
      .from("stripe_webhook_events")
      .select("id, type, created_at, household_id, stripe_object_id, livemode")
      .in("type", [
        "invoice.payment_failed",
        "invoice.payment_action_required",
        "customer.subscription.deleted",
      ])
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  const householdIds = [
    ...new Set(
      [
        ...(subscriptions.data ?? []).map((row) => row.household_id),
        ...(webhookEvents.data ?? []).map((row) => row.household_id),
      ].filter((id): id is string => Boolean(id)),
    ),
  ];
  const { data: householdRows } = householdIds.length
    ? await supabase.from("households").select("id, name").in("id", householdIds)
    : { data: [] as { id: string; name: string }[] };
  const householdName = (id: string | null) =>
    (householdRows ?? []).find((row) => row.id === id)?.name ?? "Unknown household";

  const subRows = (subscriptions.data ?? []).map((row) => ({
    status: row.status,
    stripePriceId: row.stripe_price_id,
    cancelAtPeriodEnd: row.cancel_at_period_end,
  }));
  const statusCounts = countByStatus(subRows);
  const caregiverCount = new Set((caregiverAssignments.data ?? []).map((row) => row.profile_id)).size;

  const upcomingCancellations = (subscriptions.data ?? [])
    .filter((row) => row.cancel_at_period_end && row.status !== "canceled")
    .sort((a, b) => Date.parse(a.current_period_end ?? "") - Date.parse(b.current_period_end ?? ""))
    .map((row) => ({
      householdId: row.household_id,
      householdName: householdName(row.household_id),
      status: row.status,
      periodEnd: row.current_period_end,
      dashboardUrl: row.stripe_subscription_id
        ? stripeDashboardUrl({ livemode, kind: "subscriptions", id: row.stripe_subscription_id })
        : null,
    }));

  const attentionFromStatus = (subscriptions.data ?? [])
    .filter((row) => isAttentionStatus(row.status))
    .map((row) => ({
      key: `sub-${row.household_id}`,
      householdId: row.household_id,
      householdName: householdName(row.household_id),
      reason: row.status.replaceAll("_", " "),
      timestamp: row.updated_at,
      dashboardUrl: row.stripe_subscription_id
        ? stripeDashboardUrl({ livemode, kind: "subscriptions", id: row.stripe_subscription_id })
        : row.stripe_customer_id
          ? stripeDashboardUrl({ livemode, kind: "customers", id: row.stripe_customer_id })
          : null,
    }));

  const attentionFromWebhooks = (webhookEvents.data ?? [])
    .filter((row) => isAttentionWebhook(row.type))
    .map((row) => ({
      key: row.id,
      householdId: row.household_id,
      householdName: householdName(row.household_id),
      reason: row.type.replaceAll(".", " "),
      timestamp: row.created_at,
      dashboardUrl: row.stripe_object_id
        ? stripeDashboardUrl({
            livemode: row.livemode ?? livemode,
            kind: row.type.startsWith("invoice.") ? "invoices" : "events",
            id: row.stripe_object_id,
          })
        : stripeDashboardUrl({ livemode: row.livemode ?? livemode, kind: "events", id: row.id }),
    }));

  const seen = new Set<string>();
  const attentionQueue = [...attentionFromStatus, ...attentionFromWebhooks]
    .filter((item) => {
      if (seen.has(item.key)) return false;
      seen.add(item.key);
      return true;
    })
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  return {
    kpis: {
      households: households.count ?? 0,
      accounts: accounts.count ?? 0,
      caregivers: caregiverCount,
      patients: patients.count ?? patientAssignments.count ?? 0,
      newAccounts7: newAccounts7.count ?? 0,
      newAccounts30: newAccounts30.count ?? 0,
      newHouseholds7: newHouseholds7.count ?? 0,
      newHouseholds30: newHouseholds30.count ?? 0,
      subscriptions: statusCounts,
      planMix: planMix(subRows),
      mrrLabel: formatMrr(estimatedMrrCents(subRows)),
    },
    upcomingCancellations,
    attentionQueue,
    subscriptions: (subscriptions.data ?? []).map((row) => ({
      householdId: row.household_id,
      householdName: householdName(row.household_id),
      plan: planLabel(row.stripe_price_id),
      status: row.status,
      cancelAtPeriodEnd: row.cancel_at_period_end,
      periodEnd: row.current_period_end,
      dashboardUrl: row.stripe_subscription_id
        ? stripeDashboardUrl({ livemode, kind: "subscriptions", id: row.stripe_subscription_id })
        : null,
    })),
  };
}

export type OwnerDashboard = Awaited<ReturnType<typeof loadOwnerDashboard>>;

/* ------------------------------------------------------------------ */
/* Owner admin lists — metadata only. Nothing in this section may read */
/* messages, voice notes, moments, medications, or other family       */
/* private content; that boundary is a product promise.               */
/* ------------------------------------------------------------------ */

function livemodeFromEnv() {
  return !process.env.STRIPE_SECRET_KEY?.startsWith("sk_test");
}

type ProfileRow = { id: string; display_name: string; created_at: string };

async function loadProfilesById() {
  const supabase = createServiceClient();
  const { data } = await supabase.from("profiles").select("id, display_name, created_at");
  const map = new Map<string, ProfileRow>();
  for (const row of data ?? []) map.set(row.id, row);
  return map;
}

/** Auth emails live outside the public schema; read them via the Auth admin API. */
async function loadEmailsByProfileId() {
  const supabase = createServiceClient();
  const emails = new Map<string, string>();
  const perPage = 200;
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error || !data) break;
    for (const user of data.users) {
      if (user.email) emails.set(user.id, user.email);
    }
    if (data.users.length < perPage) break;
  }
  return emails;
}

type SubscriptionRowFull = {
  id: string;
  household_id: string;
  status: string;
  stripe_price_id: string | null;
  stripe_subscription_id: string | null;
  stripe_customer_id: string | null;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
  trial_end: string | null;
  created_at: string;
  updated_at: string;
};

async function loadSubscriptionRows(): Promise<SubscriptionRowFull[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("subscriptions")
    .select(
      "id, household_id, status, stripe_price_id, stripe_subscription_id, stripe_customer_id, cancel_at_period_end, current_period_end, trial_end, created_at, updated_at",
    )
    .order("created_at", { ascending: false });
  return (data ?? []) as SubscriptionRowFull[];
}

function subscriptionSummary(row: SubscriptionRowFull | undefined, livemode: boolean) {
  if (!row) return null;
  return {
    id: row.id,
    householdId: row.household_id,
    planName: planName(row.stripe_price_id),
    planLabel: planLabel(row.stripe_price_id),
    status: row.status,
    attention: isAttentionStatus(row.status),
    monthlyCents: monthlyCentsForPriceId(row.stripe_price_id),
    cancelAtPeriodEnd: row.cancel_at_period_end,
    periodEnd: row.current_period_end,
    trialEnd: row.trial_end,
    stripeSubscriptionUrl: row.stripe_subscription_id
      ? stripeDashboardUrl({ livemode, kind: "subscriptions", id: row.stripe_subscription_id })
      : null,
    stripeCustomerUrl: row.stripe_customer_id
      ? stripeDashboardUrl({ livemode, kind: "customers", id: row.stripe_customer_id })
      : null,
  };
}

export type OwnerSubscriptionSummary = NonNullable<ReturnType<typeof subscriptionSummary>>;

export async function loadOwnerSubscriptions() {
  const livemode = livemodeFromEnv();
  const [rows, households] = await Promise.all([
    loadSubscriptionRows(),
    createServiceClient().from("households").select("id, name").then((r) => r.data ?? []),
  ]);
  const nameOf = (id: string) => households.find((h) => h.id === id)?.name ?? "Unknown household";
  return rows.map((row) => ({
    ...subscriptionSummary(row, livemode)!,
    householdName: nameOf(row.household_id),
  }));
}

export type OwnerSubscriptionListItem = Awaited<ReturnType<typeof loadOwnerSubscriptions>>[number];

export async function loadOwnerHouseholds() {
  const supabase = createServiceClient();
  const livemode = livemodeFromEnv();
  const [householdsRes, membersRes, patientsRes, assignmentsRes, subRows, profiles, emails] =
    await Promise.all([
      supabase.from("households").select("id, name, created_at, created_by").order("created_at", { ascending: false }),
      supabase.from("household_members").select("household_id, profile_id, role, status"),
      supabase.from("patients").select("id, household_id"),
      supabase
        .from("patient_assignments")
        .select("patient_id, profile_id, role, status")
        .eq("status", "active"),
      loadSubscriptionRows(),
      loadProfilesById(),
      loadEmailsByProfileId(),
    ]);

  const households = householdsRes.data ?? [];
  const members = membersRes.data ?? [];
  const patients = patientsRes.data ?? [];
  const subByHousehold = new Map(subRows.map((row) => [row.household_id, row]));

  return households.map((household) => {
    const householdMembers = members.filter((m) => m.household_id === household.id);
    const organizer =
      householdMembers.find((m) => m.role === "organizer") ??
      householdMembers.find((m) => m.profile_id === household.created_by);
    const householdPatientIds = new Set(
      patients.filter((p) => p.household_id === household.id).map((p) => p.id),
    );
    const caregiverIds = new Set(
      (assignmentsRes.data ?? [])
        .filter(
          (a) =>
            householdPatientIds.has(a.patient_id) &&
            ["primary", "backup_primary", "caregiver"].includes(a.role),
        )
        .map((a) => a.profile_id),
    );
    const sub = subscriptionSummary(subByHousehold.get(household.id), livemode);
    return {
      id: household.id,
      name: household.name,
      createdAt: household.created_at,
      organizerName: organizer ? (profiles.get(organizer.profile_id)?.display_name ?? null) : null,
      organizerEmail: organizer ? (emails.get(organizer.profile_id) ?? null) : null,
      memberCount: householdMembers.length,
      caregiverCount: caregiverIds.size,
      patientCount: householdPatientIds.size,
      planName: sub?.planName ?? "No plan",
      subscriptionStatus: sub?.status ?? null,
      subscription: sub,
    };
  });
}

export type OwnerHouseholdListItem = Awaited<ReturnType<typeof loadOwnerHouseholds>>[number];

export async function loadOwnerHouseholdDetail(householdId: string) {
  const supabase = createServiceClient();
  const livemode = livemodeFromEnv();
  const { data: household } = await supabase
    .from("households")
    .select("id, name, created_at, created_by, timezone")
    .eq("id", householdId)
    .maybeSingle();
  if (!household) return null;

  const [membersRes, patientsRes, subRows, profiles, emails] = await Promise.all([
    supabase
      .from("household_members")
      .select("profile_id, role, status, created_at")
      .eq("household_id", householdId)
      .order("created_at", { ascending: true }),
    supabase.from("patients").select("id, display_name, created_at").eq("household_id", householdId),
    loadSubscriptionRows(),
    loadProfilesById(),
    loadEmailsByProfileId(),
  ]);

  const subRow = subRows.find((row) => row.household_id === householdId);
  return {
    id: household.id,
    name: household.name,
    createdAt: household.created_at,
    timezone: household.timezone,
    members: (membersRes.data ?? []).map((member) => ({
      profileId: member.profile_id,
      name: profiles.get(member.profile_id)?.display_name ?? "Unknown",
      email: emails.get(member.profile_id) ?? null,
      role: member.role,
      roleLabel: isHouseholdRole(member.role) ? roleLabels[member.role] : member.role,
      status: member.status,
      joinedAt: member.created_at,
    })),
    patients: (patientsRes.data ?? []).map((patient) => ({
      id: patient.id,
      displayName: patient.display_name,
      createdAt: patient.created_at,
    })),
    subscription: subscriptionSummary(subRow, livemode),
  };
}

export type OwnerHouseholdDetail = NonNullable<Awaited<ReturnType<typeof loadOwnerHouseholdDetail>>>;

export async function loadOwnerAccounts() {
  const supabase = createServiceClient();
  const [profilesRes, membersRes, householdsRes, emails, subRows] = await Promise.all([
    supabase.from("profiles").select("id, display_name, created_at").order("created_at", { ascending: false }),
    supabase.from("household_members").select("household_id, profile_id, role, status"),
    supabase.from("households").select("id, name"),
    loadEmailsByProfileId(),
    loadSubscriptionRows(),
  ]);
  const householdName = (id: string) =>
    (householdsRes.data ?? []).find((h) => h.id === id)?.name ?? "Unknown household";
  const liveHouseholds = new Set(
    subRows
      .filter((row) => row.status === "active" || row.status === "trialing")
      .map((row) => row.household_id),
  );

  return (profilesRes.data ?? []).map((profile) => {
    const memberships = (membersRes.data ?? [])
      .filter((m) => m.profile_id === profile.id)
      .map((m) => ({
        householdId: m.household_id,
        householdName: householdName(m.household_id),
        role: m.role,
        roleLabel: isHouseholdRole(m.role) ? roleLabels[m.role] : m.role,
        status: m.status,
      }));
    return {
      id: profile.id,
      email: emails.get(profile.id) ?? null,
      displayName: profile.display_name,
      createdAt: profile.created_at,
      memberships,
      inPayingHousehold: memberships.some((m) => liveHouseholds.has(m.householdId)),
    };
  });
}

export type OwnerAccountListItem = Awaited<ReturnType<typeof loadOwnerAccounts>>[number];

/**
 * Likely test data — labelling only. Nothing here deletes or mutates data;
 * Glenn approves any cleanup separately.
 */
export async function loadOwnerTestData() {
  const [households, accounts] = await Promise.all([loadOwnerHouseholds(), loadOwnerAccounts()]);
  return {
    households: households
      .map((household) => ({
        ...household,
        reasons: householdTestDataReasons({
          createdAt: household.createdAt,
          name: household.name,
          memberCount: household.memberCount,
          patientCount: household.patientCount,
          subscriptionStatus: household.subscriptionStatus,
          organizerEmail: household.organizerEmail,
          organizerName: household.organizerName,
        }),
      }))
      .filter((household) => household.reasons.length > 0),
    accounts: accounts
      .map((account) => ({
        ...account,
        reasons: accountTestDataReasons({
          createdAt: account.createdAt,
          email: account.email,
          displayName: account.displayName,
          membershipCount: account.memberships.length,
          inPayingHousehold: account.inPayingHousehold,
        }),
      }))
      .filter((account) => account.reasons.length > 0),
  };
}
