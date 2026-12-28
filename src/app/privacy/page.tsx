import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { SupportEmail } from "@/components/brand/support-email";
import { SupportPhone } from "@/components/brand/support-phone";
import { PageShell } from "@/components/layout/page-shell";
import { brand } from "@/lib/copy";

export const metadata: Metadata = { title: "Privacy notice" };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-serif text-2xl font-semibold text-navy">{title}</h2>
      <div className="mt-2 grid gap-3">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <PageShell>
      <p className="text-xs font-bold tracking-[0.16em] text-navy/60">
        KINDCARE · {brand.owner.toUpperCase()}
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-navy">Privacy notice</h1>
      <p className="mt-3 text-sm text-navy/60">Last updated December 28, 2026</p>
      <div className="mt-6 grid gap-7 leading-7 text-ink/80">
        <p>
          {brand.ownerLine} This notice explains what information KindCare collects,
          how it is used, who can see it, and the choices you have. KindCare is a
          private family coordination and connection space. Household information is
          shown only to people who are invited and permitted to see it.
        </p>
        <p>{brand.safety}</p>

        <Section title="Information we collect">
          <p>
            <strong className="text-navy">Account information.</strong> When you create
            an account we collect your name, email address, and password (stored in
            hashed form by our authentication provider). If you opt in to text
            alerts, we also collect your mobile number and a record of your consent
            — the wording shown, the number given, and the date and time. If you choose Google
            sign-in, we receive your name and email address from Google. If you add
            a passkey or an authenticator app, we store the public credential
            information needed to verify you — never your fingerprint, face scan, or
            device PIN.
          </p>
          <p>
            <strong className="text-navy">Household information.</strong> The name of
            your household, its timezone, the people invited to it and their roles
            (organizer, caregiver, helper, or member), the people you support, and
            trusted contacts — including contact names, relationships, and phone
            numbers that caregivers enter.
          </p>
          <p>
            <strong className="text-navy">Content your family creates.</strong> Text
            and voice notes (including voice recordings and any written summary or
            transcript provided with them), scheduled deliveries of those notes,
            family moments and photos, calendar events, routines and reminders,
            wellbeing check-ins, requests, handoffs, and help alerts.
          </p>
          <p>
            <strong className="text-navy">Care-plan information.</strong> Medication
            plans that a caregiver enters from a prescription label or a
            clinician-approved list — medicine name, strength, amount, timing,
            reminder text, and active dates — together with a record of each planned
            dose being marked taken, skipped, or needing follow-up, and who marked
            it. This information is entered by your family; KindCare does not
            collect it from pharmacies, clinicians, or health records.
          </p>
          <p>
            <strong className="text-navy">Companion conversations.</strong> If a
            member uses the KindCare Companion, we store the messages exchanged, any
            voice recording or transcript of a voice conversation, a short factual
            summary the Companion prepares for caregivers, and a flag when the
            member asks for help or asks that a caregiver be contacted.
          </p>
          <p>
            <strong className="text-navy">Billing information.</strong> If you
            subscribe, we store your plan, subscription status, and Stripe customer
            and subscription identifiers. Payment card details are collected and
            stored by Stripe; they never enter KindCare.
          </p>
          <p>
            <strong className="text-navy">Technical and security information.</strong>{" "}
            We keep audit records of security-sensitive actions (such as invitations,
            role changes, and help alerts), invitation and setup tokens in hashed
            form, and server logs needed to operate and secure the service. We do
            not use advertising trackers, and we do not build advertising profiles.
          </p>
        </Section>

        <Section title="How we use information">
          <p>
            We use the information above only to run KindCare: to sign you in, show
            your household its own content, deliver scheduled notes inside the app,
            show caregivers the day&apos;s plan, check-ins, requests, and alerts,
            let the Companion read back the schedule and medication plan your
            family entered, process subscriptions, keep the service secure, and
            answer support requests. We do not sell personal information, and we do
            not share household content for advertising.
          </p>
        </Section>

        <Section title="Text messaging (SMS)">
          <p>
            KindCare is a SkillBinder LLC product. If you opt in — in Settings, by
            saving your mobile number and ticking the consent box — KindCare may
            text that number from KindCare&apos;s phone number,{" "}
            <SupportPhone showLabel={false} />, about your own household:
            voice-note and help alerts and account messages, such as a new voice
            note from the person you support, a help alert, or a message about
            your account or subscription.
          </p>
          <p>
            Message frequency varies with your household&apos;s activity. Message
            and data rates may apply, depending on your mobile plan. Reply{" "}
            <strong className="text-navy">STOP</strong> to any text to opt out, and{" "}
            <strong className="text-navy">HELP</strong> for help; you can also switch
            text alerts off in Settings at any time. Consent to receive text
            messages is not a condition of purchase — KindCare works without it,
            and every alert also appears inside the app.
          </p>
          <p>
            We never sell your phone number, and we never share it with third
            parties for their marketing. We share it only with the messaging
            providers who deliver the texts and as described in this notice. Text
            alerts are being rolled out: opting in records your consent now, and
            messages begin when the feature launches for your household. Text
            messages are not an emergency service — for an immediate emergency,
            call 911.
          </p>
          <p>
            No mobile information will be shared with third parties or
            affiliates for marketing or promotional purposes. All categories of
            information described in this notice exclude text messaging
            originator opt-in data and consent; this information will not be
            shared with any third parties.
          </p>
        </Section>

        <Section title="Who can see household information">
          <p>
            Only people your household invites, in the role they are given. Access is
            enforced on our servers and in the database itself, not just by hiding
            things on screen. Caregiver-only material — such as household
            administration, audit records, and alerts — is not available to member
            accounts. Invitation and setup links are single-use, expire, and are
            stored only as hashes.
          </p>
        </Section>

        <Section title="Service providers">
          <p>
            We use a small number of providers to run KindCare, and they receive
            only what they need to do their part:
          </p>
          <p>
            <strong className="text-navy">Supabase</strong> provides authentication,
            the database, and private storage for voice notes and photos.{" "}
            <strong className="text-navy">Stripe</strong> processes payments and
            manages subscriptions. <strong className="text-navy">OpenAI</strong>{" "}
            powers the KindCare Companion: when a member talks or types with the
            Companion, the message — together with the caregiver-entered schedule
            and medication plan it reads back — is sent to OpenAI to generate the
            reply, transcript, and caregiver summary.{" "}
            <strong className="text-navy">Vercel</strong> hosts the KindCare website.
            If you sign in with Google, <strong className="text-navy">Google</strong>{" "}
            verifies your identity.
          </p>
        </Section>

        <Section title="How long we keep information">
          <p>
            We keep household information while the household&apos;s account is
            active, so your family&apos;s history, plans, and recordings remain
            available to the people permitted to see them. Billing records are kept
            as required for accounting and tax purposes. Text-message consent
            records are kept while your account is active and afterwards as needed
            to evidence consent and to honour opt-outs. If you ask us to delete
            your account or household, we will delete or de-identify its content,
            except where we must retain records for legal, accounting, or security
            reasons. To make a request, contact us using the details below.
          </p>
        </Section>

        <Section title="Your choices">
          <p>
            You can review and update your profile, household members and roles,
            contacts, plans, and notification preferences inside KindCare at any
            time. If you opted in to text alerts, you can opt out by replying STOP
            to any text or by switching text alerts off in Settings. Organizers can revoke invitations and remove members. You may
            contact us to ask what information we hold about you, to correct it, or
            to ask for your account to be deleted. We respond to privacy requests
            from the account holder or household organizer, and we may need to
            verify identity before acting.
          </p>
        </Section>

        <Section title="Children">
          <p>
            KindCare accounts are for adults organizing support for their family.
            KindCare is not directed at children, and we do not knowingly collect
            information from children under 13.
          </p>
        </Section>

        <Section title="Emergencies and safety">
          <p>
            For an immediate emergency, call 911 or your local emergency number, or
            contact a trusted person. KindCare does not dispatch emergency services.
          </p>
        </Section>

        <Section title="Changes to this notice">
          <p>
            If we change this notice in a way that matters, we will update this page
            and revise the date above before the change takes effect for existing
            households.
          </p>
        </Section>

        <Section title="Contact us">
          <p>
            For product questions or account help, call KindCare customer support at{" "}
            <SupportPhone showLabel={false} /> or write to <SupportEmail />. Support
            cannot provide medical advice or send emergency services. Billing
            questions can go to <SupportEmail address={brand.billingEmail} />, and
            general questions to <SupportEmail address={brand.infoEmail} />.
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
