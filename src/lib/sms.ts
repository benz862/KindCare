/**
 * Shared copy and helpers for the KindCare text-message (SMS) opt-in.
 *
 * The consent text below is shown verbatim next to the unticked consent
 * checkbox in Settings and is stored with every opt-in record, so the consent
 * a household member agreed to is preserved exactly. The privacy notice and
 * terms pages describe the same program; keep all three in step when this
 * wording changes.
 */
export const SMS_CONSENT_TEXT =
  "Yes, text me at this number about my KindCare household — voice-note and help alerts and account messages. Message frequency varies; message and data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.";

/**
 * Normalizes a US mobile number to E.164 (+1XXXXXXXXXX), or returns null when
 * the input cannot be read as one. Accepts common typed forms such as
 * (239) 555-0123, 239-555-0123, 1-239-555-0123, and +1 239 555 0123.
 */
export function normalizeUsPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return null;
}

/** Formats an E.164 US number for display, e.g. +12395550123 -> (239) 555-0123. */
export function formatUsPhone(e164: string): string {
  const match = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  if (!match) return e164;
  return `(${match[1]}) ${match[2]}-${match[3]}`;
}
