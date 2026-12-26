"use server";

import { revalidatePath } from "next/cache";

import { friendlyDatabaseError } from "@/lib/auth/errors";
import { requireHousehold } from "@/lib/auth/session";
import { firstIssue, smsOptInSchema } from "@/lib/schemas";
import { normalizeUsPhone, SMS_CONSENT_TEXT } from "@/lib/sms";
import { createClient } from "@/lib/supabase/server";

export type SmsFormState = {
  error?: string;
  message?: string;
};

/**
 * Records an SMS opt-in for the signed-in household member. The consent
 * record is append-only evidence: the phone number, the exact consent
 * wording shown, and the timestamp are stored together. KindCare does not
 * send text messages yet; this records consent so text alerts can reach the
 * member as they roll out.
 */
export async function optInToSms(
  _: SmsFormState,
  formData: FormData,
): Promise<SmsFormState> {
  const parsed = smsOptInSchema.safeParse({
    phone: String(formData.get("smsPhone") ?? ""),
    consent: formData.get("smsConsent") === "on",
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const phoneNumber = normalizeUsPhone(parsed.data.phone);
  if (!phoneNumber) {
    return {
      error:
        "Enter a US mobile number we can text, such as (239) 555-0123.",
    };
  }

  const context = await requireHousehold();
  const supabase = await createClient();
  const { error } = await supabase.from("sms_consents").insert({
    profile_id: context.userId,
    household_id: context.membership.household.id,
    phone_number: phoneNumber,
    status: "opted_in",
    consent_text: SMS_CONSENT_TEXT,
    source: "settings",
  });

  if (error) {
    return { error: friendlyDatabaseError(error.message) };
  }

  revalidatePath("/settings");
  return {
    message:
      "You're on the list for text alerts. KindCare does not send text messages yet — this saves your number and your consent so alerts can reach you as texting rolls out.",
  };
}

/** Records an SMS opt-out for the signed-in household member. */
export async function optOutOfSms() {
  const context = await requireHousehold();
  const supabase = await createClient();

  const { data: latest } = await supabase
    .from("sms_consents")
    .select("phone_number")
    .eq("profile_id", context.userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latest) {
    throw new Error("No text alert opt-in was found for this account.");
  }

  const { error } = await supabase.from("sms_consents").insert({
    profile_id: context.userId,
    household_id: context.membership.household.id,
    phone_number: latest.phone_number,
    status: "opted_out",
    consent_text: SMS_CONSENT_TEXT,
    source: "settings",
  });

  if (error) {
    throw new Error(friendlyDatabaseError(error.message));
  }

  revalidatePath("/settings");
}
