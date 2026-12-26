import type { Metadata } from "next";
import Link from "next/link";

import { BrandMark } from "@/components/brand/brand-mark";
import { SignInForm } from "@/components/auth/auth-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KINDCARE_TRIAL_DAYS, formatUsd, kindCarePlans } from "@/lib/billing/plans";
import { brand } from "@/lib/copy";

export const metadata: Metadata = {
  title: {
    absolute: "KindCare — the private family space for helping a parent, every day",
  },
  description:
    "KindCare gives families a private, invite-only space to share moments, voice notes, reminders, medication plans, and everyday support for a parent. Start a 7-day free trial.",
};

const features = [
  {
    title: "Family moments",
    body: "Photos and short notes on one calm household board — a birthday message, a picture from today, a simple hello. No public feed, no strangers.",
    bg: "bg-mist",
    icon: "M12 21s-7.5-4.6-9.8-9C.7 7.9 2.6 4.5 6.1 4.5c2 0 3.4 1.1 4.4 2.6.9-1.5 2.4-2.6 4.4-2.6 3.5 0 5.4 3.4 3.9 6.7C19.5 16.4 12 21 12 21Z",
  },
  {
    title: "Voice notes she can just play",
    body: "Record a short message in your own voice. Send it now, or schedule it for the morning — once or on a repeating cadence. Your parent taps one big play button.",
    bg: "bg-[#fff1ec]",
    icon: "M12 3a3 3 0 0 1 3 3v5a3 3 0 1 1-6 0V6a3 3 0 0 1 3-3Zm7 8a7 7 0 0 1-14 0M12 18v3",
  },
  {
    title: "Reminders & medication plans",
    body: "Routines, check-ins, appointments, and a caregiver-entered medication plan with simple Taken, Skip, or I need help marking for each planned dose.",
    bg: "bg-mist",
    icon: "M12 8v4l2.5 2.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  },
  {
    title: "One shared calendar",
    body: "Appointments, visits, events, reminders, and scheduled voice notes in one place. Your parent sees a simple Today, Tomorrow, and Coming up agenda.",
    bg: "bg-[#fff1ec]",
    icon: "M7 3v3m10-3v3M4 9h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  },
  {
    title: "Help alerts & one-tap requests",
    body: "A prominent I need help action creates an in-app alert for the household, and big request buttons — Please call me, I need groceries, I need a ride — ask without a phone tree.",
    bg: "bg-mist",
    icon: "M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8ZM10 21a2 2 0 0 0 4 0",
  },
  {
    title: "A kind voice companion",
    body: "Your parent can talk or type with the KindCare Companion for everyday conversation and encouragement. It reads back only the schedule and medication plan your family entered — and it never gives medical advice.",
    bg: "bg-[#fff1ec]",
    icon: "M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12ZM8.5 11h.01M12.5 11h.01M16.5 11h.01",
  },
];

const steps = [
  {
    n: "1",
    title: "You create the household",
    body: "Sign up, name your private household, and choose a plan. Your 7-day free trial starts at checkout — Stripe collects a payment method and does not charge until the trial ends.",
  },
  {
    n: "2",
    title: "You send your parent one setup link",
    body: "KindCare creates a private, one-time setup link for your parent's phone. It expires in 7 days and works once — no password for her to remember, and nothing to find in an App Store.",
  },
  {
    n: "3",
    title: "She taps Continue — that's it",
    body: "KindCare opens to a calm, large-type home screen. Add it to her home screen like an app, and she can listen to today's message, see what's next, and reach a trusted person in one tap.",
  },
];

const faqs = [
  {
    q: "Does my parent need a smartphone or the App Store?",
    a: "She needs a phone or tablet with a web browser. KindCare is set up from a private link you send her — no App Store, no password to create or remember — and it can be added to her home screen so it opens like an app.",
  },
  {
    q: "My mom is not technical. Can she really use this?",
    a: "Her side is deliberately not a dashboard: a warm greeting, today's voice message with one big play button, the next reminder, today's doses and tasks, a Talk to someone button, and a prominent I need help button. You and your siblings handle the organizing on your side.",
  },
  {
    q: "What happens in an emergency?",
    a: "Call 911 or your local emergency number, or contact a trusted person. KindCare does not dispatch emergency services, and it is not medical advice, medical monitoring, or emergency dispatch. The I need help action alerts people inside your household in the app and offers direct calling to trusted contacts — it is a way to reach family, not a replacement for emergency services.",
  },
  {
    q: "Who can see our family's information?",
    a: "Only people your household invites, in the role you give them — organizer, caregiver, helper, or member. Household boundaries are enforced in the database, voice notes and photos are stored privately, and KindCare does not run a public feed, show ads, or sell household information.",
  },
  {
    q: "Can my siblings and I share one household?",
    a: "Yes — that is what the Family and Family Plus plans are for. Family covers up to two people you support and up to four caregivers; Family Plus covers up to four people you support and up to eight caregivers, each supported person with a private care circle.",
  },
  {
    q: "Does KindCare give medical advice or check medications?",
    a: "No. Medication plans are caregiver-entered records, copied from the prescription label or a clinician-approved list. “Taken” means a person marked a dose as taken; it is not proof that medicine was administered. KindCare does not prescribe, calculate doses, check interactions, or tell anyone what to do about a missed dose — it guides your parent to you, her pharmacist, or her clinician.",
  },
  {
    q: "How does the free trial and billing work?",
    a: "Every plan starts with a 7-day free trial. Stripe collects a payment method at checkout and does not charge until the trial ends. Billing runs through Stripe Checkout and the Stripe customer portal — card details never enter KindCare — and the household organizer manages the subscription there.",
  },
  {
    q: "Will KindCare text or email my parent reminders?",
    a: "Today, reminders, scheduled voice notes, and help alerts appear inside KindCare, and invitations and setup links are links you share with your family yourself. KindCare does not currently send SMS or push notifications, so it works best on a device your parent opens each day — for example, added to her home screen.",
  },
];

function FeatureIcon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
    >
      <path d={d} />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col bg-cloud">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-navy/8 bg-cloud/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" aria-label="KindCare home">
            <BrandMark />
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-navy md:flex">
            <a className="hover:underline underline-offset-4" href="#features">What it does</a>
            <a className="hover:underline underline-offset-4" href="#setup">Setting up Mom</a>
            <a className="hover:underline underline-offset-4" href="#pricing">Pricing</a>
            <a className="hover:underline underline-offset-4" href="#faq">Questions</a>
          </nav>
          <div className="flex items-center gap-2">
            <ButtonLink href="/sign-in" variant="ghost" size="compact">
              Sign in
            </ButtonLink>
            <ButtonLink href="/sign-up" size="compact">
              Start free trial
            </ButtonLink>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-[linear-gradient(160deg,#e8f7f4_0%,#f8fbfa_48%,#fff4ef_100%)]">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-navy/70">
              A SKILLBINDER LLC PRODUCT · PRIVATE &amp; INVITE-ONLY
            </p>
            <h1 className="mt-5 font-sans text-5xl font-extrabold leading-[1.02] tracking-tight text-navy sm:text-6xl">
              KindCare keeps your family close to Mom — every single day.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-ink/80">
              One private space where you and your siblings share moments, leave voice
              notes in your own voice, keep reminders and medication plans straight,
              and know what today looks like for the parent you love.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/sign-up" size="member" variant="spark">
                Start your {KINDCARE_TRIAL_DAYS}-day free trial
              </ButtonLink>
              <ButtonLink href="#pricing" size="member" variant="secondary">
                See pricing
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm leading-6 text-navy/70">
              No charge until the trial ends. Your parent needs no password and
              nothing from an App Store.
            </p>
          </div>

          {/* App preview, built from the real member + caregiver screens */}
          <div className="relative mx-auto w-full max-w-md" aria-hidden="true">
            <div className="rounded-[32px] border border-navy/10 bg-white p-6 shadow-[0_30px_70px_rgba(11,74,134,0.16)]">
              <p className="text-sm font-semibold text-navy/60">Tuesday morning</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-navy">Hello, Margaret</p>
              <div className="mt-5 flex items-center gap-4 rounded-3xl bg-mist p-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy text-cloud">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-6 w-6"><path d="M8 5v14l11-7z" /></svg>
                </span>
                <span>
                  <span className="block font-semibold text-navy">Play today&apos;s message</span>
                  <span className="block text-sm text-ink/70">A morning hello from Anne · voice note</span>
                </span>
              </div>
              <div className="mt-4 rounded-3xl border border-navy/8 p-4">
                <p className="text-sm font-semibold text-navy/60">Next reminder</p>
                <p className="mt-1 font-semibold text-navy">Medication plan · 9:00 AM</p>
                <p className="text-sm leading-6 text-ink/70">{brand.medication}</p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-full bg-teal px-4 py-2 text-sm font-semibold text-ink">Taken</span>
                  <span className="rounded-full bg-cloud px-4 py-2 text-sm font-semibold text-navy">Skip</span>
                  <span className="rounded-full bg-cloud px-4 py-2 text-sm font-semibold text-navy">I need help</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <span className="rounded-3xl bg-navy px-4 py-4 text-center font-semibold text-cloud">Talk to someone</span>
                <span className="rounded-3xl bg-spark px-4 py-4 text-center font-semibold text-white">I need help</span>
              </div>
            </div>
            <div className="absolute -bottom-8 -left-4 hidden w-56 rounded-[24px] border border-navy/10 bg-white p-4 shadow-[0_20px_50px_rgba(11,74,134,0.18)] sm:block">
              <p className="text-xs font-bold tracking-[0.14em] text-navy/60">YOUR TODAY VIEW</p>
              <p className="mt-2 text-sm leading-6 text-ink/80">
                Voice note listened to at 9:12 AM · Pharmacy visit Thursday · No open requests
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto w-full max-w-6xl px-6 py-16">
        <p className="text-xs font-bold tracking-[0.18em] text-teal">WHAT KINDCARE DOES</p>
        <h2 className="mt-3 max-w-2xl font-sans text-4xl font-extrabold tracking-tight text-navy">
          Everything a caring family does by group text — in one calm place.
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className={`${f.bg} border-none p-6 shadow-none`}>
              <span className="inline-flex rounded-2xl bg-white p-3 text-navy">
                <FeatureIcon d={f.icon} />
              </span>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-navy">{f.title}</h3>
              <p className="mt-2 leading-7 text-ink/80">{f.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Setup */}
      <section id="setup" className="bg-navy text-cloud">
        <div className="mx-auto w-full max-w-6xl px-6 py-16">
          <p className="text-xs font-bold tracking-[0.18em] text-teal">SETTING UP YOUR PARENT</p>
          <h2 className="mt-3 max-w-2xl font-sans text-4xl font-extrabold tracking-tight">
            No password for Mom. No App Store. One link, one tap.
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-[28px] bg-white/10 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-spark font-serif text-xl font-semibold text-white">
                  {s.n}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-7 text-cloud/85">{s.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl leading-7 text-cloud/85">
            Inside, you get the organizer&apos;s view — Today, Messages, Calendar, Plan,
            and People — while your parent gets only the few big, friendly actions she
            needs today. Helpers you invite see only what their role allows.
          </p>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-teal">PRIVATE BY DESIGN</p>
            <h2 className="mt-3 font-sans text-4xl font-extrabold tracking-tight text-navy">
              Built to be trusted with a family.
            </h2>
            <p className="mt-5 leading-8 text-ink/80">
              KindCare is a private family coordination and connection space — not a
              public social network, not a surveillance product, and not a clinical
              record. Household information is shown only to people who are invited
              and permitted to see it, and those boundaries are enforced in the
              database itself, not just hidden on screen.
            </p>
            <p className="mt-4 leading-8 text-ink/80">
              KindCare does not collect fingerprints, face scans, or device PINs. If
              your parent adds a passkey, she unlocks KindCare with her own
              device&apos;s Face ID, Touch ID, or similar method — KindCare never
              receives biometric data.
            </p>
          </div>
          <Card className="bg-mist border-none shadow-none">
            <h3 className="font-serif text-2xl font-semibold text-navy">What KindCare is not</h3>
            <p className="mt-3 leading-7 text-ink/80">{brand.safety}</p>
            <p className="mt-3 leading-7 text-ink/80">
              For an immediate emergency, call 911 or your local emergency number, or
              contact a trusted person. KindCare does not dispatch emergency services.
            </p>
            <p className="mt-3 leading-7 text-ink/80">{brand.medication}</p>
            <p className="mt-5 text-sm font-semibold text-navy">
              Questions? Call us at {brand.supportPhone} or write to {brand.supportEmail}.
            </p>
          </Card>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-[linear-gradient(180deg,#e8f7f4_0%,#f8fbfa_100%)]">
        <div className="mx-auto w-full max-w-6xl px-6 py-16">
          <p className="text-xs font-bold tracking-[0.18em] text-teal">PRICING</p>
          <h2 className="mt-3 font-sans text-4xl font-extrabold tracking-tight text-navy">
            One household, one simple price.
          </h2>
          <p className="mt-4 max-w-2xl leading-8 text-ink/80">
            Every plan starts with a {KINDCARE_TRIAL_DAYS}-day free trial. Stripe
            collects a payment method at checkout and does not charge until the
            trial ends.
          </p>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {kindCarePlans.map((plan) => (
              <Card key={plan.key} className="flex flex-col">
                <h3 className="font-serif text-2xl font-semibold text-navy">{plan.name}</h3>
                <p className="mt-2 leading-7 text-ink/75">{plan.summary}</p>
                <p className="mt-6">
                  <span className="font-sans text-5xl font-extrabold tracking-tight text-navy">
                    {formatUsd(plan.monthlyCents)}
                  </span>
                  <span className="font-semibold text-navy/70"> / month</span>
                </p>
                <p className="mt-1 text-sm text-navy/70">
                  or {formatUsd(plan.annualCents)} / year
                </p>
                <div className="mt-auto pt-7">
                  <ButtonLink href="/sign-up" className="w-full" variant={plan.key === "family" ? "spark" : "primary"}>
                    Start free trial
                  </ButtonLink>
                </div>
              </Card>
            ))}
          </div>
          <p className="mt-6 text-sm leading-6 text-navy/70">
            The household organizer is the billing owner and manages the subscription
            through the Stripe customer portal. Card details never enter KindCare.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto w-full max-w-4xl px-6 py-16">
        <p className="text-xs font-bold tracking-[0.18em] text-teal">QUESTIONS FAMILIES ASK</p>
        <h2 className="mt-3 font-sans text-4xl font-extrabold tracking-tight text-navy">
          Straight answers, before you sign up.
        </h2>
        <div className="mt-8 grid gap-3">
          {faqs.map((item) => (
            <details key={item.q} className="group rounded-[20px] border border-navy/10 bg-white px-6 py-4">
              <summary className="cursor-pointer list-none font-serif text-xl font-semibold text-navy">
                {item.q}
              </summary>
              <p className="mt-3 leading-7 text-ink/80">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Sign-in for existing members */}
      <section className="mx-auto w-full max-w-6xl px-6 pb-16">
        <div className="grid items-center gap-10 rounded-[32px] bg-mist px-8 py-10 lg:grid-cols-2">
          <div>
            <h2 className="font-sans text-3xl font-extrabold tracking-tight text-navy">
              Already a KindCare family?
            </h2>
            <p className="mt-3 max-w-md leading-7 text-ink/80">
              Sign in to your private KindCare space and stay close to the people who
              matter most.
            </p>
            <p className="mt-4 text-sm leading-6 text-navy/70">{brand.safety}</p>
          </div>
          <Card className="mx-auto w-full max-w-md p-8">
            <h3 className="font-serif text-3xl font-semibold text-navy">Welcome back.</h3>
            <div className="mt-6">
              <SignInForm compact />
            </div>
            <p className="mt-4 flex flex-wrap justify-between gap-3 text-sm">
              <Link className="font-semibold text-navy underline-offset-4 hover:underline" href="/reset-password">
                Forgot password?
              </Link>
              <span>
                New to KindCare?{" "}
                <Link className="font-semibold text-navy underline-offset-4 hover:underline" href="/sign-up">
                  Create an account
                </Link>
              </span>
            </p>
          </Card>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
