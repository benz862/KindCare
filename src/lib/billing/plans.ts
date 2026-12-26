export type KindCarePlanKey = "companion" | "family" | "family_plus";

export type KindCarePlan = {
  key: KindCarePlanKey;
  name: string;
  summary: string;
  productId: string;
  monthlyPriceId: string;
  annualPriceId: string;
  monthlyCents: number;
  annualCents: number;
};

/**
 * Official SkillBinder live catalog. Do not invent KindCare prices.
 * Prices raised Dec 26, 2026 (Glenn's decision): Companion $14.99/$149,
 * Family $25.99/$259, Family Plus $39.99/$399. The previous Stripe prices
 * ($9.99/$99, $14.99/$149, $24.99/$249) were left active in Stripe but are no
 * longer referenced here; the live account had no subscriptions on them.
 */
export const KINDCARE_TRIAL_DAYS = 7;

/**
 * Dashboard SKU for a $0 charge every 7 days. KindCare does not sell this at
 * Checkout. New households get a 7-day trial on Companion, Family, or Family
 * Plus (`trial_period_days`) so the card is on file and the chosen plan starts
 * when the trial ends.
 */
export const kindCareFreeTrial = {
  key: "free_trial",
  name: "KindCare Free Trial",
  productId: "prod_VHZLhMtG6FV68M",
  priceId: "price_1UH0DCDzwkYa5R1FcuPmBtdP",
} as const;

export const kindCarePlans: KindCarePlan[] = [
  {
    key: "companion",
    name: "KindCare Companion",
    summary: "One household, one person you support, and the caregiver who organizes care.",
    productId: "prod_VHZLxConhu5NGl",
    monthlyPriceId: "price_1Ur0evDzwkYa5R1F3pUO856B",
    annualPriceId: "price_1Ur0eyDzwkYa5R1FTzyc6DJw",
    monthlyCents: 1499,
    annualCents: 14900,
  },
  {
    key: "family",
    name: "KindCare Family",
    summary: "A larger household: up to two people you support and up to four caregivers.",
    productId: "prod_VHZLBYqQP5Frtx",
    monthlyPriceId: "price_1Ur0f1DzwkYa5R1FcwSDe82Q",
    annualPriceId: "price_1Ur0f3DzwkYa5R1FyvEl4zC1",
    monthlyCents: 2599,
    annualCents: 25900,
  },
  {
    key: "family_plus",
    name: "KindCare Family Plus",
    summary: "Up to four people you support and up to eight caregivers, each with a private care circle.",
    productId: "prod_VHZLiKqVSOUaBF",
    monthlyPriceId: "price_1Ur0f6DzwkYa5R1FVZYj16k5",
    annualPriceId: "price_1Ur0fADzwkYa5R1FI01kyHku",
    monthlyCents: 3999,
    annualCents: 39900,
  },
];

export { formatUsd } from "./money.ts";

export function planForPriceId(priceId: string | null | undefined) {
  if (!priceId) return null;
  if (priceId === kindCareFreeTrial.priceId) {
    return { name: kindCareFreeTrial.name };
  }
  return (
    kindCarePlans.find(
      (plan) => plan.monthlyPriceId === priceId || plan.annualPriceId === priceId,
    ) ?? null
  );
}

export function isKnownPriceId(priceId: string) {
  return kindCarePlans.some(
    (plan) => plan.monthlyPriceId === priceId || plan.annualPriceId === priceId,
  );
}

export function allowedPriceIds() {
  return kindCarePlans.flatMap((plan) => [plan.monthlyPriceId, plan.annualPriceId]);
}
