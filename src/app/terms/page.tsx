import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { SupportEmail } from "@/components/brand/support-email";
import { SupportPhone } from "@/components/brand/support-phone";
import { PageShell } from "@/components/layout/page-shell";
import { brand } from "@/lib/copy";

export const metadata: Metadata = { title: "Terms" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-2xl font-semibold text-navy">{title}</h2>
      <div className="mt-2 grid gap-3">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <PageShell>
      <p className="text-xs font-bold tracking-[0.16em] text-navy/60">
        KINDCARE · {brand.owner.toUpperCase()}
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-navy">Terms of use</h1>
      <p className="mt-3 text-sm text-navy/60">Last updated December 28, 2026</p>
      <div className="mt-6 grid gap-7 leading-7 text-ink/80">
        <p>
          {brand.ownerLine} These terms govern your use of KindCare. By creating an
          account or using KindCare, you agree to them. If you do not agree, do not
          use KindCare.
        </p>
        <p>{brand.safety}</p>

        <Section title="What KindCare is">
          <p>
            KindCare is intended for supportive companionship and household care
            coordination among people who know and trust one another. It provides a
            private household space for sharing moments, voice and text notes,
            reminders, a shared calendar, caregiver-entered medication plans,
            requests, handoffs, help alerts, and an AI companion for everyday
            conversation. It is not a clinical record, a surveillance product, or an
            emergency-response service.
          </p>
        </Section>

        <Section title="Not medical or emergency services">
          <p>
            KindCare does not provide medical advice, diagnosis, treatment,
            medication recommendations, medical monitoring, or emergency dispatch.
            The KindCare Companion is an AI; it is not a person, clinician,
            therapist, or emergency service. It may read back the schedule and
            medication plan your family entered, and nothing it says should be
            relied on as medical guidance. For an immediate emergency, call 911 or
            your local emergency number, or contact a trusted person.
          </p>
          <p>
            Medication plans are caregiver-entered records. You are responsible for
            entering them accurately from the prescription label or a
            clinician-approved list. “Taken” means a person marked a dose as taken.
            It is not proof that medicine was administered. If you are unsure about
            a medication, contact your caregiver, pharmacist, or clinician.
          </p>
          <p>
            Help alerts and in-app notifications are messages inside KindCare. They
            are not monitored around the clock and are not guaranteed to be seen by
            any particular person at any particular time. Do not rely on KindCare
            as your only way to reach someone in an urgent situation.
          </p>
        </Section>

        <Section title="Accounts and households">
          <p>
            You must provide accurate account information and keep your sign-in
            credentials private. You are responsible for activity under your
            account. The household organizer manages the household, its members and
            roles, and its subscription. Invite only people you know and trust, and
            only enter information about another person — such as a parent you
            support, their contacts, or their medication plan — when you have a
            proper basis to do so and, where the person can decide for themselves,
            their agreement.
          </p>
          <p>
            Invitation and setup links are private, single-use, and expire. Do not
            share them publicly or send them to people they were not intended for.
          </p>
        </Section>

        <Section title="Acceptable use">
          <p>
            Do not use KindCare to access another household&apos;s information, to
            impersonate another person, to harass or mislead anyone, to upload
            unlawful content, or to interfere with the service&apos;s operation or
            security. We may suspend or close accounts or households that break
            these terms or put other people&apos;s information at risk.
          </p>
        </Section>

        <Section title="Your content">
          <p>
            Your family keeps ownership of the notes, recordings, photos, and other
            content you create in KindCare. You give SkillBinder LLC the limited
            permission needed to store, process, and display that content to the
            people your household permits, and to operate the features you use —
            including sending Companion messages to OpenAI to generate replies when
            a member uses the Companion. You are responsible for the content you
            add and for having the right to share it with your household.
          </p>
        </Section>

        <Section title="Plans, trials, and billing">
          <p>
            KindCare is offered in the plans and at the prices shown on our website
            and at checkout. New households begin with a 7-day free trial; a payment
            method is collected by Stripe at checkout and is not charged until the
            trial ends, after which the chosen plan renews monthly or annually
            until cancelled. The household organizer can cancel or change the plan
            through the Stripe customer portal; cancellation takes effect at the
            end of the current billing period. Payments are processed by Stripe,
            and card details never enter KindCare. Except where required by law,
            fees already charged are not refundable. We may change plans or prices
            for a future billing period; changes will not apply to a period you
            have already paid for.
          </p>
        </Section>

        <Section title="Text messaging">
          <p>
            If you opt in to text alerts, you join the KindCare Text Alerts
            program, operated by KindCare (a SkillBinder LLC product). KindCare
            may send text messages about your household — voice-note
            and help alerts and account messages — to the mobile number you
            provide, from KindCare&apos;s number, <SupportPhone showLabel={false} />.
            Message frequency varies. Message and data rates may apply. Reply
            STOP to opt out and HELP for help, or switch text alerts off in
            Settings. Consent is not a condition of purchase. Text alerts are
            being rolled out and, like in-app notifications, are not monitored
            around the clock and are not a substitute for emergency services —
            call 911 in an emergency.
          </p>
        </Section>

        <Section title="Availability and changes">
          <p>
            We work to keep KindCare available and reliable, but we do not guarantee
            uninterrupted service, and scheduled messages, reminders, and alerts
            may occasionally be delayed. We may improve, change, or discontinue
            features; if we discontinue KindCare, we will give subscribed households
            reasonable notice through the service or by email.
          </p>
        </Section>

        <Section title="Liability">
          <p>
            To the fullest extent permitted by law, KindCare is provided “as is,”
            and SkillBinder LLC is not liable for indirect, incidental, or
            consequential damages arising from your use of KindCare, or for
            decisions made in reliance on caregiver-entered information. Nothing in
            these terms limits liability that cannot be limited by law. These terms
            are governed by the laws of the State of Florida, United States.
          </p>
        </Section>

        <Section title="Changes to these terms">
          <p>
            If we change these terms in a way that matters, we will update this page
            and revise the date above. Continuing to use KindCare after a change
            takes effect means you accept the updated terms.
          </p>
        </Section>

        <Section title="Contact us">
          <p>
            For product questions or account help, call KindCare customer support at{" "}
            <SupportPhone showLabel={false} /> or write to <SupportEmail />. Support
            cannot provide medical advice or send emergency services. Billing
            questions can go to <SupportEmail address={brand.billingEmail} />.
          </p>
        </Section>

        <p>
          <Link className="font-semibold text-navy underline-offset-4 hover:underline" href="/">
            Return to KindCare
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
