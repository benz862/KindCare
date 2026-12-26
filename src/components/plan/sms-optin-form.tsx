"use client";

import { useActionState } from "react";

import { optInToSms, optOutOfSms, type SmsFormState } from "@/app/sms-actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { brand } from "@/lib/copy";
import { SMS_CONSENT_TEXT } from "@/lib/sms";

const initial: SmsFormState = {};

export function SmsOptInForm({
  optedInPhone,
  optedInLabel,
}: {
  /** Formatted phone number of the current opt-in, or null when not opted in. */
  optedInPhone: string | null;
  /** Human-readable opt-in date, shown with the current opt-in. */
  optedInLabel: string | null;
}) {
  const [state, action, pending] = useActionState(optInToSms, initial);

  if (optedInPhone) {
    return (
      <div className="grid gap-4">
        <p className="leading-7 text-ink/75">
          Text alerts are switched on for <strong className="text-navy">{optedInPhone}</strong>
          {optedInLabel ? ` since ${optedInLabel}` : ""}. Texts come from KindCare at{" "}
          {brand.supportPhone}. Message frequency varies; message and data rates may
          apply. Reply STOP to any text to opt out, or switch text alerts off here.
        </p>
        {state.message ? (
          <p className="rounded-xl bg-mist px-3 py-2 text-sm text-navy" role="status">
            {state.message}
          </p>
        ) : null}
        <form action={optOutOfSms}>
          <Button type="submit" variant="secondary">
            Switch off text alerts
          </Button>
        </form>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <p className="leading-7 text-ink/75">
        KindCare is adding text alerts for the moments that matter — a new voice note
        from the person you support, a help alert, and account messages. KindCare does
        not send text messages yet. If you save your mobile number and tick the consent
        box now, your consent is recorded with the date and time, and text alerts can
        reach you as soon as they roll out.
      </p>
      <Field label="Mobile number">
        <Input
          autoComplete="tel"
          inputMode="tel"
          name="smsPhone"
          placeholder="(239) 555-0123"
          type="tel"
        />
      </Field>
      <label className="flex items-start gap-3 text-sm font-normal leading-6 text-ink">
        <input className="mt-1" name="smsConsent" type="checkbox" />
        <span>{SMS_CONSENT_TEXT}</span>
      </label>
      {state.error ? (
        <p className="rounded-xl bg-mist px-3 py-2 text-sm text-navy" role="status">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="rounded-xl bg-mist px-3 py-2 text-sm text-navy" role="status">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save my number for text alerts"}
      </Button>
    </form>
  );
}
